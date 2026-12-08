# MediSlot – Clinic Appointment Booking System

ITUE301 Advanced Web Development Frameworks (AWDF) – Practical Examination (Set B).

## Technology Stack

- **Frontend:** React 19, Vite 6, React Router DOM 7, Context API (`AuthContext`), CSS, Fetch API
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter`, `dotenv`, `cors`

## Project Structure

```text
MediSlot/
  frontend/
    src/
      components/     # AppointmentCard, NavBar, ProtectedRoute
      pages/          # LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel
      context/        # AuthContext
      services/       # API fetch helper
      App.jsx
      main.jsx
    .env.example
    package.json
  backend/
    config/           # db.js, cache.js
    controllers/      # authController.js, doctorController.js, appointmentController.js
    events/           # appointmentEvents.js
    listeners/        # reminderListener.js
    middleware/       # requestLogger.js, authGuard.js, authorize.js, validateAppointment.js, errorHandler.js
    models/           # User.js, Doctor.js, Appointment.js
    routes/           # authRoutes.js, doctorRoutes.js, appointmentRoutes.js
    seed.js
    server.js
    .env.example
    package.json
  evidence/
  .gitignore
  README.md
```

## MongoDB Setup

1. Configure `MONGO_URI` in `backend/.env` using your MongoDB Atlas connection string (or local `mongodb://127.0.0.1:27017/medislot`).
2. Collections are explicitly configured as `User`, `Doctor`, and `Appointment`.

## Environment Configuration

Copy the example environment files before running:

- **Backend (`backend/.env`):**
  ```env
  MONGO_URI=mongodb://127.0.0.1:27017/medislot
  JWT_SECRET=your_jwt_secret_key_here
  PORT=5000
  ```
- **Frontend (`frontend/.env`):**
  ```env
  VITE_API_URL=http://localhost:5000/api/v1
  ```

## Backend Installation & Execution

```bash
cd backend
npm install
npm run seed    # Seeds 3 doctors (1 unavailable) + demo patient & doctor accounts
npm start       # Starts Express server on http://localhost:5000 (or: node server.js)
```

### Demo Accounts (from `seed.js`)
- **Patient:** `patient@medislot.demo` / `Patient@123`
- **Doctor:** `doctor@medislot.demo` / `Doctor@123`

## Frontend Installation & Execution

```bash
cd frontend
npm install
npm run dev     # Starts Vite dev server on http://localhost:5173
npm run build   # Builds production bundle into frontend/dist
npm run preview # Previews production build locally
```

## API Endpoint Overview (`/api/v1`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a new patient (ignores client-supplied role, hashes password) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT (`id`, `role`) |
| `GET` | `/api/v1/doctors` | Public | List all doctors (cached for 60s via `node-cache`, `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Update doctor details/availability and invalidate doctors cache |
| `POST` | `/api/v1/appointments` | Patient | Book appointment (server-side fee calculation, conflict check, async reminder) |
| `GET` | `/api/v1/appointments/my` | Patient | List authenticated patient's appointments sorted by date descending |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel a `booked` appointment so its slot becomes available again |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status strictly along `booked → checked-in → in-consultation → completed` |

## Richardson Maturity Model Level

**Level 2 (Resources + HTTP Verbs + Status Codes)**
The API exposes distinct resource URIs (`/doctors`, `/appointments`, `/auth`), applies appropriate HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), and omits HATEOAS hypermedia controls required for Level 3.

## Frontend Bundle Size (Before vs. After `React.lazy`)

Measured from actual `npm run build` (`vite build`) outputs in `frontend/`:

| Build Version | Main JS Bundle Size | DoctorPanel Chunk Size |
| --- | --- | --- |
| Before `React.lazy` (eager import) | 280.21 kB (gzip: 87.92 kB) | 0.00 kB (bundled in main JS) |
| After `React.lazy` & `Suspense` | 278.63 kB (gzip: 87.91 kB) | 3.08 kB (gzip: 1.18 kB) |

## Cache Response-Time Measurements (`GET /api/v1/doctors`)

Measured against the running backend connected to MongoDB Atlas (`node-cache` TTL = 60s, invalidated via `PATCH /api/v1/doctors/:id` before each MISS):

| Request # | Cache MISS (ms) | Cache HIT (ms) |
| --- | --- | --- |
| 1 | 32.48 | 2.83 |
| 2 | 19.82 | 1.91 |
| 3 | 25.90 | 2.86 |
| **Average** | **26.07** | **2.53** |

**Interpretation:** Serving `GET /api/v1/doctors` from in-memory `node-cache` reduced average response time from `26.07 ms` on cache misses (MongoDB Atlas query) to `2.53 ms` on cache hits (~10.3x faster), eliminating repeated database round-trips during the 60-second TTL window.

## Scaling Analysis

Running independent `node-cache` instances across three backend servers causes stale reads because invalidating a doctor update on one server leaves cached data untouched on the other two until the 60-second TTL expires. Similarly, an in-process `EventEmitter` is isolated to a single Node.js instance and drops pending SMS reminders if that process crashes or restarts. Under concurrent load, simultaneous booking requests hitting different servers can both pass application-level slot checks before either writes to MongoDB, causing double bookings. To scale horizontally while keeping backend services stateless behind a load balancer, replace `node-cache` with a shared Redis cache, move reminders to a durable message queue (such as BullMQ or RabbitMQ), and enforce slot uniqueness atomically in MongoDB using a partial unique index on `{ doctorId: 1, date: 1, timeSlot: 1 }` for non-cancelled appointments.
