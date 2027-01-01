import { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { api, labels } from './api.js';

const blank = { name: '', salt: '', qty: '', mrp: '', exp: '', rx: false };
const blankTest = { name: '', description: '', price: '', fasting: false };
const fields = [
  ['name', 'Medicine name'],
  ['salt', 'Salt / composition'],
  ['qty', 'Quantity', 'number'],
  ['mrp', 'MRP (₹)', 'number'],
  ['exp', 'Expiry month', 'month'],
];

const inputClass =
  'mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20';

export default function Admin() {
  const [signed, setSigned] = useState(!!sessionStorage.getItem('token'));
  const [login, setLogin] = useState({ email: '', password: '' });
  const [meds, setMeds] = useState([]);
  const [med, setMed] = useState(blank);
  const [medQ, setMedQ] = useState('');
  const [tests, setTests] = useState([]);
  const [test, setTest] = useState(blankTest);
  const [testQ, setTestQ] = useState('');
  const [store, setStore] = useState(null);
  const [toast, setToast] = useState({ text: '', type: 'success' });
  const [tab, setTab] = useState('medicines');
  const [confirmDelete, setConfirmDelete] = useState('');

  const medFormRef = useRef(null);
  const testFormRef = useRef(null);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    if (text) {
      setTimeout(() => setToast(prev => (prev.text === text ? { text: '', type } : prev)), 3000);
    }
  };

  const signOut = () => {
    sessionStorage.clear();
    setSigned(false);
  };

  const run = async (fn, done = '') => {
    try {
      await fn();
      if (done) showToast(done, 'success');
    } catch (e) {
      showToast(e.message, 'error');
      if (e.status === 401) signOut();
    }
  };

  const load = async () => setMeds(await api('/medicines'));
  const loadTests = async () => setTests(await api('/blood-tests'));

  useEffect(() => {
    if (signed) {
      run(async () => {
        await Promise.all([load(), loadTests()]);
        setStore((await api('/public')).store);
      });
    }
  }, [signed]);

  if (!signed) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white font-bold">
              ✚
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Owner sign in</h1>
              <p className="text-xs text-slate-500">Manage medicines, tests &amp; store</p>
            </div>
          </div>

          <form
            className="space-y-4"
            onSubmit={e => {
              e.preventDefault();
              run(async () => {
                sessionStorage.setItem(
                  'token',
                  (await api('/login', 'POST', login)).token
                );
                setSigned(true);
              });
            }}
          >
            {['email', 'password'].map(k => (
              <label key={k} className="block text-sm font-medium text-slate-700">
                {k === 'email' ? 'Email' : 'Password'}
                <input
                  type={k}
                  required
                  value={login[k]}
                  onChange={e => setLogin({ ...login, [k]: e.target.value })}
                  className={inputClass}
                />
              </label>
            ))}
            <button className="w-full rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 cursor-pointer">
              Sign in
            </button>
          </form>

          {toast.text && (
            <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {toast.text}
            </p>
          )}
        </div>
      </div>
    );
  }

  const saveMed = e => {
    e.preventDefault();
    run(async () => {
      await api(
        '/medicines' + (med._id ? '/' + med._id : ''),
        med._id ? 'PUT' : 'POST',
        med
      );
      setMed(blank);
      await load();
    }, 'Medicine saved');
  };

  const saveTest = e => {
    e.preventDefault();
    run(async () => {
      await api(
        '/blood-tests' + (test._id ? '/' + test._id : ''),
        test._id ? 'PUT' : 'POST',
        { ...test, price: test.price === '' ? undefined : Number(test.price) }
      );
      setTest(blankTest);
      await loadTests();
    }, 'Blood test saved');
  };

  const lowOrOut = meds.filter(m => Number(m.qty) < 10).length;
  const filteredMeds = meds.filter(m =>
    `${m.name} ${m.salt || ''}`.toLowerCase().includes(medQ.toLowerCase())
  );
  const filteredTests = tests.filter(t =>
    `${t.name} ${t.description || ''}`.toLowerCase().includes(testQ.toLowerCase())
  );

  const tabClass = active =>
    `flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
      active
        ? 'bg-emerald-700 text-white'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-emerald-700 text-white border-b border-emerald-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-800 text-white font-bold shrink-0">
              ✚
            </span>
            <div className="min-w-0">
              <h1 className="text-lg font-bold">Store Admin</h1>
              <p className="text-xs text-emerald-100 truncate">
                {store?.name || 'Shree Shyam Medical Store'}
              </p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="rounded-md bg-emerald-800 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-emerald-900 cursor-pointer shrink-0"
          >
            Sign out
          </button>
        </div>
      </header>

      {toast.text && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 rounded-lg border px-4 py-2.5 text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-700 border-emerald-800 text-white'
          }`}
        >
          {toast.text}
        </div>
      )}

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg p-3.5">
            <p className="text-xs font-medium text-slate-500">Medicines</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{meds.length}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-3.5">
            <p className="text-xs font-medium text-slate-500">Low / Out</p>
            <p className="mt-1 text-xl font-bold text-amber-600">{lowOrOut}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-3.5">
            <p className="text-xs font-medium text-slate-500">Blood Tests</p>
            <p className="mt-1 text-xl font-bold text-emerald-700">{tests.length}</p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Admin sections"
          className="inline-flex w-full sm:w-auto overflow-x-auto rounded-lg bg-white border border-slate-200 p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'medicines'}
            onClick={() => setTab('medicines')}
            className={tabClass(tab === 'medicines')}
          >
            Medicines ({meds.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'blood-tests'}
            onClick={() => setTab('blood-tests')}
            className={tabClass(tab === 'blood-tests')}
          >
            Blood Tests ({tests.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'owner'}
            onClick={() => setTab('owner')}
            className={tabClass(tab === 'owner')}
          >
            Owner Details
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'qr'}
            onClick={() => setTab('qr')}
            className={tabClass(tab === 'qr')}
          >
            QR Code
          </button>
        </div>

        {tab === 'medicines' && (
          <section className="space-y-6">
            <div
              ref={medFormRef}
              className="bg-white border border-slate-200 rounded-lg p-5"
            >
              <h2 className="text-base font-semibold text-slate-900 mb-4">
                {med._id ? 'Edit medicine' : 'Add medicine'}
              </h2>
              <form onSubmit={saveMed} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {fields.map(([k, label, type]) => (
                    <label key={k} className="block text-sm font-medium text-slate-700">
                      {label}
                      <input
                        type={type || 'text'}
                        min="0"
                        step="any"
                        required={k === 'name' || k === 'qty'}
                        value={med[k] ?? ''}
                        onChange={e => setMed({ ...med, [k]: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                  ))}
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!med.rx}
                    onChange={e => setMed({ ...med, rx: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                  />
                  Prescription needed (℞)
                </label>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 cursor-pointer">
                    {med._id ? 'Update medicine' : 'Save medicine'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMed(blank)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="p-3 border-b border-slate-200 bg-slate-50">
                <input
                  type="search"
                  placeholder="Search inventory…"
                  value={medQ}
                  onChange={e => setMedQ(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <th className="px-4 py-3">Medicine</th>
                      <th className="px-4 py-3">Qty</th>
                      <th className="px-4 py-3">Expiry</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredMeds.map(m => (
                      <tr key={m._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{m.name}</div>
                          {m.salt && (
                            <p className="text-xs text-slate-500">{m.salt}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{m.qty}</td>
                        <td className="px-4 py-3 text-slate-600">{m.exp || '—'}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            onClick={() => {
                              setMed(m);
                              medFormRef.current?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            Edit
                          </button>
                          {confirmDelete === `med:${m._id}` ? (
                            <>
                              <button
                                onClick={() =>
                                  run(async () => {
                                    await api('/medicines/' + m._id, 'DELETE');
                                    setConfirmDelete('');
                                    await load();
                                  }, 'Removed')
                                }
                                className="rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDelete('')}
                                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setConfirmDelete(`med:${m._id}`)}
                              className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!filteredMeds.length && (
                <div className="px-4 py-8 text-center text-sm text-slate-500">
                  No medicines found.
                </div>
              )}
            </div>
          </section>
        )}

        {tab === 'blood-tests' && (
          <section className="space-y-6">
            <div
              ref={testFormRef}
              className="bg-white border border-slate-200 rounded-lg p-5"
            >
              <h2 className="text-base font-semibold text-slate-900 mb-4">
                {test._id ? 'Edit blood test' : 'Add blood test'}
              </h2>
              <form onSubmit={saveTest} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm font-medium text-slate-700">
                    Test name
                    <input
                      type="text"
                      required
                      value={test.name ?? ''}
                      onChange={e => setTest({ ...test, name: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">
                    Price (₹)
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={test.price ?? ''}
                      onChange={e => setTest({ ...test, price: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                    Description
                    <textarea
                      rows={2}
                      value={test.description ?? ''}
                      onChange={e =>
                        setTest({ ...test, description: e.target.value })
                      }
                      className={inputClass}
                    />
                  </label>
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!test.fasting}
                    onChange={e => setTest({ ...test, fasting: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                  />
                  Fasting required
                </label>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 cursor-pointer">
                    {test._id ? 'Update test' : 'Save test'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTest(blankTest)}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="p-3 border-b border-slate-200 bg-slate-50">
                <input
                  type="search"
                  placeholder="Search blood tests…"
                  value={testQ}
                  onChange={e => setTestQ(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <th className="px-4 py-3">Test</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredTests.map(t => (
                      <tr key={t._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{t.name}</div>
                          {t.description && (
                            <p className="text-xs text-slate-500 mt-0.5">
                              {t.description}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">
                          {t.price != null ? `₹${t.price}` : 'Ask'}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            onClick={() => {
                              setTest({ ...t, price: t.price ?? '' });
                              testFormRef.current?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            Edit
                          </button>
                          {confirmDelete === `test:${t._id}` ? (
                            <>
                              <button
                                onClick={() =>
                                  run(async () => {
                                    await api('/blood-tests/' + t._id, 'DELETE');
                                    setConfirmDelete('');
                                    await loadTests();
                                  }, 'Removed')
                                }
                                className="rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDelete('')}
                                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setConfirmDelete(`test:${t._id}`)}
                              className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!filteredTests.length && (
                <div className="px-4 py-8 text-center text-sm text-slate-500">
                  No blood tests found.
                </div>
              )}
            </div>
          </section>
        )}

        {tab === 'owner' && store && (
          <section className="bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="text-base font-semibold text-slate-900 mb-4">
              Store &amp; owner details
            </h2>
            <form
              className="space-y-4"
              onSubmit={e => {
                e.preventDefault();
                run(() => api('/store', 'PUT', store), 'Details saved');
              }}
            >
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-200">
                <div className="h-20 w-20 rounded-lg border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                  {store.photo ? (
                    <img
                      src={store.photo}
                      alt="Owner"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">No photo</span>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Owner photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 1.5 * 1024 * 1024) {
                          showToast('Image must be under 1.5 MB', 'error');
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () =>
                          setStore(prev => ({ ...prev, photo: reader.result }));
                        reader.readAsDataURL(file);
                      }}
                      className="mt-1 block text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-50 cursor-pointer"
                    />
                  </label>
                  {store.photo && (
                    <button
                      type="button"
                      onClick={() => setStore({ ...store, photo: '' })}
                      className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(labels).map(([k, label]) => {
                  const isLong = k === 'about' || k === 'contact';
                  const Tag = isLong ? 'textarea' : 'input';
                  return (
                    <label
                      key={k}
                      className={`block text-sm font-medium text-slate-700 ${
                        isLong ? 'sm:col-span-2' : ''
                      }`}
                    >
                      {label}
                      <Tag
                        rows={isLong ? 3 : undefined}
                        value={store[k] || ''}
                        onChange={e => setStore({ ...store, [k]: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                  );
                })}
              </div>
              <button className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 cursor-pointer">
                Save details
              </button>
            </form>
          </section>
        )}

        {tab === 'qr' && (
          <section className="bg-white border border-slate-200 rounded-lg p-6 text-center">
            <h2 className="text-base font-semibold text-slate-900 mb-4">
              Customer QR code
            </h2>
            <div
              id="qr"
              className="inline-block rounded-lg border border-slate-200 bg-white p-5 text-slate-900"
            >
              <QRCodeCanvas value="https://medical-store-oie3.onrender.com" size={220} marginSize={4} />
              <p className="mt-3 text-sm font-medium text-slate-700">
                Scan to see our medicine stock
              </p>
              <p className="mt-1 text-xs text-slate-500">
                https://medical-store-oie3.onrender.com
              </p>
            </div>
            <div className="mt-5">
              <button
                onClick={() => print()}
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 cursor-pointer"
              >
                Print QR code
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
