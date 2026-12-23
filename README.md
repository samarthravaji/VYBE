# VYBE COEP — MongoDB & Express Backend

Full-stack Node.js + Express + MongoDB (Mongoose) backend powering both the public **VYBE '26 COEP** website (`vybe-coep/`) and the **VYBE Member Portal** (`vybe-member-login/`).

## Features

- **MongoDB Persistence (Mongoose)**: Stores registered student members, seeded Core Team accounts, announcements, tracks, events (with RSVPs), projects, gallery frames, portfolios, and FAQs.
- **Secure Authentication**: Passcodes/passwords hashed with `bcryptjs` and stateless JWT sessions (`jsonwebtoken`).
- **Unified Static + API Server**: Serves `vybe-coep` at `/`, `vybe-member-login` at `/portal/`, and REST endpoints under `/api/*`.
- **Idempotent Seeding**: `npm run seed` populates all 11 Core Team members (`sayan` through `gaurav`), tracks, announcements, portfolios, and FAQs.

## Setup

1. **Install dependencies** (already installed if `node_modules/` exists):
   ```bash
   npm install
   ```

2. **Configure MongoDB in `.env`**:
   Copy `.env.example` to `.env` and set `MONGODB_URI` to either:
   - Local MongoDB: `mongodb://127.0.0.1:27017/vybe_coep`
   - MongoDB Atlas: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/vybe_coep?retryWrites=true&w=majority`

   Also set a strong `JWT_SECRET` for production.

3. **Seed initial data (optional — also runs automatically on server boot)**:
   ```bash
   npm run seed
   ```

4. **Start the server**:
   ```bash
   npm start
   ```
   - Public Club Website: `http://localhost:5005/`
   - Member Login Portal: `http://localhost:5005/portal/`
   - Health Check: `http://localhost:5005/api/health`

## API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new COEP member (`name`, `mis`, `year`, `track`, `passcode`, `reason`)
- `POST /api/auth/login` — Login using `identifier`/`userId` (name, MIS, or userId) and `passcode`/`password`
- `GET /api/auth/me` — Get current authenticated member profile *(Bearer JWT required)*
- `PATCH /api/auth/me` — Update member `track`, `reason`, or `year` *(Bearer JWT required)*

### Club Data (`/api/club`)
- `GET /api/club/bootstrap` — Hydrate stats (live member/project/event counts), announcements, tracks, events, projects, gallery, team portfolios, and FAQs
- `GET /api/club/events` / `POST /api/club/events` *(Core Team only)*
- `POST /api/club/events/:id/rsvp` — Toggle event RSVP *(Bearer JWT required)*
- `GET /api/club/projects` / `POST /api/club/projects` *(Core Team only)*
- `POST /api/club/announcements` *(Core Team only)*

### Members (`/api/members`)
- `GET /api/members/directory` — Public non-sensitive Core Team directory
- `GET /api/members` — List registered members *(Core Team only)*
- `GET /api/members/verify/:memberId` — Verify a member QR pass ID *(Core Team only)*

## Tests

```bash
npm test
```
