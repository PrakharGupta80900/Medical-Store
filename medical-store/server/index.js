import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import crypto from 'node:crypto';
import path from 'node:path';

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD || !JWT_SECRET) throw new Error('Fill in the .env file first');

const Medicine = mongoose.model('Medicine', new mongoose.Schema({
  name: { type: String, required: true, trim: true }, salt: String,
  qty: { type: Number, required: true, min: 0 }, mrp: { type: Number, min: 0 },
  exp: String, rx: Boolean
}));
const BloodTest = mongoose.model('BloodTest', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  price: { type: Number, min: 0 },
  fasting: Boolean
}));
const storeKeys = ['name', 'owner', 'photo', 'about', 'dl', 'valid', 'gst', 'pharm', 'reg', 'contact'];
const Store = mongoose.model('Store', new mongoose.Schema(Object.fromEntries(storeKeys.map(k => [k, String]))));

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

const same = (a, b) => crypto.timingSafeEqual(...[a, b].map(v => crypto.createHash('sha256').update(String(v)).digest()));
const auth = (req, res, next) => {
  try { jwt.verify((req.headers.authorization || '').slice(7), JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Please sign in again' }); }
};
const wrap = fn => (req, res, next) => fn(req, res).catch(next);
const month = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7);

app.get('/api/public', wrap(async (req, res) => {
  const [meds, bloodTests] = await Promise.all([
    Medicine.find().sort('name').lean(),
    BloodTest.find().sort('name').lean()
  ]);
  res.json({
    store: await Store.findOne().lean() || {},
    medicines: meds.map(m => ({ _id: m._id, name: m.name, salt: m.salt, mrp: m.mrp, rx: m.rx,
      status: m.qty === 0 || (m.exp && m.exp < month()) ? 'Not available' : m.qty < 10 ? 'Few left' : 'In stock' })),
    bloodTests
  });
}));
app.post('/api/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }), (req, res) => {
  const { email = '', password = '' } = req.body || {};
  if (!(same(email, ADMIN_EMAIL) & same(password, ADMIN_PASSWORD))) return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: jwt.sign({ admin: true }, JWT_SECRET, { expiresIn: '8h' }) });
});
const clean = (body = {}) => {
  const { _id, __v, ...rest } = body;
  if (rest.mrp === '') rest.mrp = undefined;
  if (rest.price === '') rest.price = undefined;
  return rest;
};

app.get('/api/medicines', auth, wrap(async (req, res) => res.json(await Medicine.find().sort('name'))));
app.post('/api/medicines', auth, wrap(async (req, res) => res.json(await Medicine.create(clean(req.body)))));
app.put('/api/medicines/:id', auth, wrap(async (req, res) =>
  res.json(await Medicine.findByIdAndUpdate(req.params.id, clean(req.body), { new: true, runValidators: true }))));
app.delete('/api/medicines/:id', auth, wrap(async (req, res) => { await Medicine.findByIdAndDelete(req.params.id); res.json({}); }));
app.get('/api/blood-tests', auth, wrap(async (req, res) => res.json(await BloodTest.find().sort('name'))));
app.post('/api/blood-tests', auth, wrap(async (req, res) => res.json(await BloodTest.create(clean(req.body)))));
app.put('/api/blood-tests/:id', auth, wrap(async (req, res) =>
  res.json(await BloodTest.findByIdAndUpdate(req.params.id, clean(req.body), { new: true, runValidators: true }))));
app.delete('/api/blood-tests/:id', auth, wrap(async (req, res) => { await BloodTest.findByIdAndDelete(req.params.id); res.json({}); }));
app.put('/api/store', auth, wrap(async (req, res) =>
  res.json(await Store.findOneAndUpdate({}, clean(req.body), { upsert: true, new: true }))));

const dist = path.resolve('client/dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ error: 'Could not save or load. Check the details and try again.' });
});

await mongoose.connect(MONGODB_URI);
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
