# Medical store (MERN)
Needs Node 20+ and MongoDB (local, or a free MongoDB Atlas cluster).

1. `npm install`
2. Copy `.env.example` to `.env` and change every value.
3. `npm run build` then `npm start`, and open http://localhost:5000
4. Admin panel: http://localhost:5000/desk-7q4x9k (your VITE_ADMIN_PATH; rebuild after changing it)

Development: run `npm run dev:api` and `npm run dev:web` in two terminals.

Going live: deploy to a Node host with build command `npm install --include=dev && npm run build`,
start command `npm start`, and the .env values set as environment variables. Use HTTPS.
Print the QR code from the live site, as it points to the address you open.
