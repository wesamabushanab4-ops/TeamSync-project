# Wesam's Project: Development-Team Meetings

Full-stack meeting manager for the development groups of a high-tech company.

| Folder | Contents |
|---|---|
| `Backend/` | Node.js + Express REST API (TypeScript, Mongoose), plus `Meetings-API.postman_collection.json` |
| `Frontend/` | React + TypeScript (Vite, React Router, Axios, Tailwind CSS, shadcn/ui-style components) |

## Run locally

Requirements: Node.js, npm, and MongoDB running locally.

### 1. Start the backend

```bash
cd Backend
npm install
cp .env.example .env
npm run seed
npm start
```

The API runs at `http://localhost:4000`. The seed command creates sample groups and meetings with dates relative to today.

### 2. Start the frontend in a second terminal

```bash
cd Frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## API

| Method | Route | Description |
|---|---|---|
| GET | `/api/groups` | All development groups |
| GET | `/api/groups/:groupId/meetings` | All meetings of one group |
| GET | `/api/meetings/:id` | One meeting |
| POST | `/api/meetings` | Add a meeting (start must be in the future and before end) |
| PUT | `/api/meetings/:id` | Update a meeting (start must be before end; past allowed) |
| DELETE | `/api/meetings/:id` | Delete a meeting |
| GET | `/api/stats` | Dashboard summary: totals, per-team counts and booked minutes, next meeting |

A room can't be booked by two meetings at overlapping times: the API answers `409` with code `ROOM_TAKEN`. Each booking holds a short per-room lock while it checks and saves, so simultaneous requests cannot double-book a room. If the lock stays busy for 5 seconds, the API answers `503` with code `ROOM_BUSY`.

Run the automated tests (20 tests, using a separate `meetings_db_test` database):

```bash
cd Backend
npm test
```

Import `Backend/Meetings-API.postman_collection.json` into Postman and click **Run collection**. Its tests pass the IDs from one request to the next.

## Extra features

- **Dashboard:** totals, hours booked, the next meeting, and a meetings-per-team chart (hover for details, click a team to open it, or view it as a table).
- **Search and filters:** on the Meetings page, search by description or room, and filter by room, status (upcoming or past) and date range.
- **Cards or table:** switch the meetings view; the choice is remembered.
- **Room clash check:** the server refuses a booking that overlaps another meeting in the same room, and the form says who has the room and when.
- **Automated tests:** 20 backend API tests (`npm test`).
