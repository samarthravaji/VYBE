# ⚡ VYBE COEP — Backend System

### Powering the VYBE '26 COEP Website & Member Portal

A full-stack backend built with **Node.js, Express.js, MongoDB, and Mongoose**, designed to power both the public VYBE COEP website and its dedicated Member Portal.

The system provides secure authentication, centralized data management, member registration, event management, and dynamic content delivery through RESTful APIs.

---

## 🚀 Key Features

| Feature | Description |
|---|---|
| 🗄️ MongoDB Persistence | Stores members, events, projects, announcements, portfolios, FAQs, and more. |
| 🔐 Secure Authentication | Password hashing with `bcryptjs` and JWT-based authentication. |
| 🌐 Unified Server | Serves both websites and REST APIs through one Express server. |
| 👥 Member Management | Registration, login, profiles, and member verification. |
| 📅 Event Management | Create events and manage member RSVPs. |
| 📢 Dynamic Content | Manage announcements, tracks, projects, and gallery frames. |
| 🌱 Automatic Seeding | Initializes 11 Core Team accounts and default website content. |

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| bcryptjs | Password hashing |
| JSON Web Token (JWT) | Authentication |
| REST API | Frontend-backend communication |

---

## 📂 Project Structure

```text
VYBE-COEP/
│
├── vybe-coep/              # Public Club Website
│
├── vybe-member-login/      # Member Portal
│
├── models/                 # Mongoose Database Models
│
├── routes/                 # API Routes
│
├── middleware/             # Authentication & Authorization
│
├── scripts/                # Database Seeding
│
├── .env                    # Environment Variables
├── .env.example            # Environment Template
├── package.json            # Dependencies & Scripts
│
└── server.js               # Express Server Entry Point
```

*Note: Adjust the folder names above if your actual repository structure differs.*

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd VYBE-COEP
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

Add your MongoDB connection string:

**Option A — Local MongoDB**

```env
MONGODB_URI=mongodb://127.0.0.1:27017/vybe_coep
JWT_SECRET=your_strong_secret_key
PORT=5005
```

**Option B — MongoDB Atlas**

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/vybe_coep?retryWrites=true&w=majority
JWT_SECRET=your_strong_secret_key
PORT=5005
```

Replace the placeholders with your actual credentials. Never upload `.env` to GitHub.

### 4. Seed Initial Data

```bash
npm run seed
```

This initializes the default database content, including:

- 11 Core Team accounts
- Tracks
- Announcements
- Portfolios
- FAQs

Seeding is optional if automatic seeding is enabled during server startup.

### 5. Start the Backend

```bash
npm start
```

---

## 🌐 Access the Application

Once the server is running:

| Application | Local URL |
|---|---|
| ⚡ Public Website | http://localhost:5005/ |
| 👤 Member Portal | http://localhost:5005/portal/ |
| ❤️ API Health Check | http://localhost:5005/api/health |

---

## 🔌 API Documentation

### 1. Authentication — `/api/auth`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/register` | Register a new member | Public |
| POST | `/login` | Member login | Public |
| GET | `/me` | Get authenticated profile | JWT |
| PATCH | `/me` | Update member profile | JWT |

**Registration fields:**

`name`, `mis`, `year`, `track`, `passcode`, `reason`

**Login fields:**

`identifier` / `userId` and `passcode` / `password`.

### 2. Club Management — `/api/club`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/bootstrap` | Fetch complete website data |
| GET | `/events` | Fetch events |
| POST | `/events` | Create an event |
| POST | `/events/:id/rsvp` | Toggle event RSVP |
| GET | `/projects` | Fetch projects |
| POST | `/projects` | Create a project |
| POST | `/announcements` | Publish announcements |

