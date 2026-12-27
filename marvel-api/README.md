# Marvel Web Service
REST API bertema Marvel: Express, PostgreSQL, Sequelize, JWT, Swagger, dan chatbot OpenRouter.

## Fitur
- Register, login, access token (15 menit), refresh token (7 hari, rotasi), logout
- Role `admin` (kelola data) dan `user` (lihat, cari, chat)
- CRUD + Search: characters, teams, movies, comics, powers
- Chatbot Marvel dengan riwayat percakapan

## Menjalankan
1. Buat database `marvel_db`, lalu salin `.env.example` menjadi `.env` dan isi nilainya.
2. `npm install`
3. `npm run seed`
4. `npm start`, buka http://localhost:3000/api-docs
5. Frontend: http://localhost:3000 (login atau register)
6. Swagger: login, salin `accessToken`, klik **Authorize**.

## Deploy (Supabase + Vercel)
1. Buat project Supabase, ambil connection string **Transaction pooler**.
2. Di `.env` lokal isi `DATABASE_URL` tersebut dan `DB_SSL=true`, lalu `npm run seed`.
3. Push ke GitHub, import di Vercel, isi semua environment variable (kecuali PORT).

## Diagram
`docs/erd.png` dan `docs/usecase.png`

## Progress Mingguan
| Minggu | Progress |
|---|---|
| 1 | |
