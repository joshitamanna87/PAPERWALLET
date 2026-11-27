# 📄 PaperWallet

**PaperWallet** is a full-stack web application for managing and sharing previous-year question papers. Admins upload and organise papers as PDFs, and students register, browse, search and download them. The platform also tracks student activity and download history.

Built with the **MERN stack** (MongoDB, Express, React, Node.js).

---

## ✨ Features

### 👨‍🎓 Student
- Self-registration with an auto-generated student ID (`PW1001`, `PW1002`, …)
- Login with email and password (JWT authentication)
- Browse and view question papers
- Download papers (downloads are recorded)
- **My Downloads** history
- View and edit profile (college, course, year, semester, mobile, DOB)
- Forgot / reset password flow with CAPTCHA verification

### 🛠️ Admin
- Dashboard with statistics (total / active students, total papers, total activities)
- Upload, edit and delete papers (PDF only, max 10 MB)
- Manage students: view, activate / deactivate, delete
- Student activity log (login, registration, profile updates, password resets, etc.)

### 📑 Paper Metadata
Each paper is categorised by:
- **Semester:** 1 – 6
- **Academic year:** 2020-2021 to 2025-2026
- **Type:** Internal, External or Practical
- Title, subject and optional description

---

## 🧰 Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, React Router 7, Axios, Create React App |
| Backend  | Node.js, Express 4, Mongoose 8 |
| Database | MongoDB |
| Auth     | JSON Web Tokens (JWT), bcryptjs |
| Uploads  | Multer (local disk storage) |

---

## 📁 Project Structure

```
paperwallet/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/              # Request handlers
│   │   ├── activityController.js
│   │   ├── authController.js
│   │   ├── paperController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── authMiddleware.js     # protect (JWT) + adminOnly
│   ├── models/                   # Mongoose schemas
│   │   ├── Activity.js
│   │   ├── Download.js
│   │   ├── Paper.js
│   │   └── User.js
│   ├── routes/
│   │   ├── activityRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── paperRoutes.js
│   │   └── userRoutes.js
│   ├── uploads/                  # Uploaded PDFs (created automatically)
│   ├── server.js                 # App entry point
│   └── package.json
└── frontend/
    ├── public/
    └── src/
        ├── components/           # Navbar, headers, footer, PaperCard, ProtectedRoute
        ├── pages/                # Login, Register, dashboards, papers, profile, etc.
        ├── services/api.js       # Axios instance with JWT interceptor
        ├── App.js                # Routes
        └── index.js
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or later
- [MongoDB](https://www.mongodb.com/) (local installation or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- npm

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/paperwallet.git
cd paperwallet
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder (use `.env.example` as a template):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/paperwallet
JWT_SECRET=replace_with_a_long_random_string
```

Start the server:

```bash
npm run dev     # development (nodemon)
# or
npm start       # production
```

The API runs at **http://localhost:5000**.

### 3. Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

The app opens at **http://localhost:3000**.

> The frontend expects the API at `http://localhost:5000/api` (see `frontend/src/services/api.js`), and the backend allows CORS from `http://localhost:3000` (see `backend/server.js`). Update both if you deploy or change ports.

---

## 🔑 Authentication & Roles

| Role    | Access |
|---------|--------|
| Student | Browse / download papers, own downloads, own profile |
| Admin   | Everything above plus upload / edit / delete papers, manage students, view activity log |

- Passwords are hashed with **bcrypt**.
- Sessions use **JWT** (1-day expiry) sent as `Authorization: Bearer <token>`.
- Frontend routes are guarded by a `ProtectedRoute` component; backend routes by the `protect` and `adminOnly` middleware.

---

## 📡 API Overview

Base URL: `http://localhost:5000/api`

### Auth — `/api/auth`
| Method | Endpoint                  | Description |
|--------|---------------------------|-------------|
| GET    | `/captcha`                | Generate a CAPTCHA |
| POST   | `/register`               | Register a student |
| POST   | `/login`                  | Login (student / admin) |
| GET    | `/profile`                | Get own profile |
| PUT    | `/profile`                | Update own profile |
| POST   | `/forgot-password`        | Verify CAPTCHA and get a reset token |
| POST   | `/reset-password/:token`  | Set a new password |

### Papers — `/api/papers` (login required)
| Method | Endpoint          | Access | Description |
|--------|-------------------|--------|-------------|
| GET    | `/`               | Any    | List papers |
| GET    | `/:id`            | Any    | Get one paper |
| GET    | `/:id/file`       | Any    | Download the PDF (blob) |
| GET    | `/:id/download`   | Any    | Download the PDF as an attachment |
| POST   | `/:id/download`   | Any    | Record a download |
| GET    | `/my-downloads`   | Any    | Current user's download history |
| POST   | `/` or `/upload`  | Admin  | Upload a paper (multipart/form-data, PDF) |
| PUT    | `/:id`            | Admin  | Update a paper |
| DELETE | `/:id`            | Admin  | Delete a paper |

### Users — `/api/users`
| Method | Endpoint                | Access  | Description |
|--------|-------------------------|---------|-------------|
| GET    | `/students`             | Admin   | List students |
| PUT    | `/students/:id/status`  | Admin   | Activate / deactivate a student |
| DELETE | `/students/:id`         | Admin   | Delete a student |
| PUT    | `/profile`              | Any     | Update profile |

### Admin — `/api/admin` (Admin only)
| Method | Endpoint             | Description |
|--------|----------------------|-------------|
| GET    | `/stats`             | Dashboard statistics |
| GET    | `/activities`        | Latest 200 activities |
| GET    | `/recent-activities` | Latest 10 activities |

---

## 🗄️ Data Models

- **User** — `userId`, `username`, `name`, `email`, `countryCode`, `mobile`, `dob`, `password`, `role` (`admin` / `student`), `college`, `course`, `year`, `semester`, `status` (`active` / `inactive`)
- **Paper** — `title`, `subject`, `semester`, `year`, `category` (`Internal` / `External` / `Practical`), `description`, `pdf`, `uploadedBy`
- **Download** — `studentId`, `paperId`
- **Activity** — `user`, `action`, `description`

All models include `createdAt` / `updatedAt` timestamps.

---

## 🔒 Security Notes (Read Before Deploying)

This project is suitable for learning and local use. Before putting it on the internet, please address the following:

1. **Never commit `.env`.** It holds your database URI and JWT secret. Use `.env.example` instead, and rotate any secret that was ever committed.
2. **Hard-coded admin credentials.** `backend/routes/authRoutes.js` contains a built-in admin login (`admin@paperwallet.com` / `admin123`). Replace this with an admin account stored in the database (the `ADMIN_*` values in `.env` are a good starting point) and use a strong password.
3. **JWT secret fallback.** The code falls back to a default secret if `JWT_SECRET` is missing. Remove the fallback so the server refuses to start without a real secret.
4. **CAPTCHA and password reset.** The CAPTCHA text is returned in the API response, and the reset token is returned directly instead of being emailed. For production, use an image CAPTCHA (or a service like reCAPTCHA) and send the reset link by email.
5. **Restrict CORS and use HTTPS** with your real frontend domain.
6. **Add rate limiting** (e.g. `express-rate-limit`) on login and password-reset routes.
7. **Remove debug logging** such as the `console.log("Authenticated User:", decoded)` line in the auth middleware.
8. **Uploaded files** are stored on local disk. For cloud hosting, consider S3 or Cloudinary, since many platforms have ephemeral filesystems.

---

## 🛣️ Possible Improvements

- Search and filter papers by semester, year, subject and type
- Email-based password reset
- Pagination for papers, students and activities
- Cloud storage for PDFs
- Unit and integration tests
- Docker setup and deployment guide
- Environment-based API URL for the frontend (`REACT_APP_API_URL`)

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📜 License

No license has been specified yet. Add a `LICENSE` file (for example, [MIT](https://choosealicense.com/licenses/mit/)) to let others know how they may use this project.

---

## 👤 Author

Created by **<your-name>** — [GitHub](https://github.com/<your-username>)
