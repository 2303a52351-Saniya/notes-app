# NoteVault — Notes Sharing Web App

A full-stack Notes Sharing Web App built with **Express.js**, **MongoDB**, **EJS**, and **Multer**. Features session-based authentication, a polished dark-themed dashboard UI, full CRUD for notes with PDF/file uploads, and profile management.

---

## 🗂 Project Structure

```
notes-app/
├── app.js                    # Entry point
├── .env                      # Environment variables
├── package.json
├── config/
│   ├── db.js                 # MongoDB connection
│   └── multer.js             # File upload config
├── controllers/
│   ├── authController.js     # Register, Login, Logout
│   ├── dashboardController.js
│   ├── noteController.js     # Full CRUD
│   └── profileController.js  # View/Edit profile, change password
├── middleware/
│   └── authMiddleware.js     # isAuthenticated, isGuest
├── models/
│   ├── User.js               # User schema (bcrypt hashed passwords)
│   └── Note.js               # Note schema with file metadata
├── routes/
│   ├── authRoutes.js
│   ├── dashboardRoutes.js
│   ├── noteRoutes.js
│   └── profileRoutes.js
├── views/
│   ├── partials/
│   │   ├── header.ejs        # Navbar + flash messages
│   │   └── footer.ejs
│   ├── auth/
│   │   ├── login.ejs
│   │   └── register.ejs
│   ├── dashboard/
│   │   └── index.ejs
│   ├── notes/
│   │   ├── index.ejs         # Browse + search notes
│   │   ├── new.ejs           # Upload form
│   │   ├── show.ejs          # Note detail + PDF viewer
│   │   └── edit.ejs
│   ├── profile/
│   │   ├── index.ejs
│   │   ├── edit.ejs          # Edit info + change password
│   │   └── public.ejs        # Public profile page
│   ├── 404.ejs
│   └── 500.ejs
└── public/
    ├── css/style.css         # Full design system (dark theme)
    ├── js/main.js            # UI interactions
    └── uploads/              # Uploaded files (auto-created)
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ — [Download](https://nodejs.org)
- **MongoDB** v6+ running locally — [Download](https://www.mongodb.com/try/download/community)
  - OR use a MongoDB Atlas free cluster

---

## 🚀 Setup & Run

### 1. Install dependencies
```bash
cd notes-app
npm install
```

### 2. Configure environment
Edit `.env` (already created):
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/notesdb
SESSION_SECRET=your_super_secret_session_key_change_this_in_production
NODE_ENV=development
```

To use **MongoDB Atlas** instead:
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/notesdb?retryWrites=true&w=majority
```

### 3. Start MongoDB locally
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows
net start MongoDB
```

### 4. Run the app
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Open **http://localhost:3000** in your browser.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Auth** | Register, Login, Logout with session-based auth + bcrypt passwords |
| **Dashboard** | Stats (total/public/private notes), recent notes, community feed |
| **Notes CRUD** | Create, Read, Update, Delete notes with file attachments |
| **File Uploads** | PDF, DOC, DOCX, TXT, PNG, JPG via Multer (10MB limit) |
| **PDF Viewer** | Inline `<iframe>` PDF viewer on note detail page |
| **Search & Filter** | Search by title/description/tags, filter by subject, toggle My/Public/All |
| **Visibility** | Toggle notes between Public (visible to all) and Private (only you) |
| **Profile** | View stats, edit name/bio/avatar, change password |
| **Public Profiles** | View any user's public notes page |
| **Flash Messages** | Auto-dismissing success/error toasts |
| **MVC Structure** | Clean separation: Models / Views (EJS) / Controllers / Routes |

---

## 🔒 Security Notes

- Passwords are hashed with **bcrypt** (12 salt rounds)
- Sessions stored in MongoDB via **connect-mongo**
- Route protection via `isAuthenticated` middleware
- File type validation in Multer (whitelist approach)
- File size limited to 10MB
- Users can only edit/delete their own notes
- **Change `SESSION_SECRET` in production!**

---

## 🛣 API Routes

### Auth
| Method | Route | Description |
|---|---|---|
| GET | `/login` | Login page |
| POST | `/login` | Authenticate user |
| GET | `/register` | Register page |
| POST | `/register` | Create account |
| POST | `/logout` | Destroy session |

### Dashboard
| Method | Route | Description |
|---|---|---|
| GET | `/dashboard` | Main dashboard |

### Notes
| Method | Route | Description |
|---|---|---|
| GET | `/notes` | Browse all notes (search/filter) |
| GET | `/notes/new` | Upload form |
| POST | `/notes` | Create note (with file) |
| GET | `/notes/:id` | Note detail + file viewer |
| GET | `/notes/:id/edit` | Edit form |
| PUT | `/notes/:id` | Update note |
| DELETE | `/notes/:id` | Delete note + file |

### Profile
| Method | Route | Description |
|---|---|---|
| GET | `/profile` | My profile |
| GET | `/profile/edit` | Edit form |
| PUT | `/profile` | Update name/bio/avatar |
| PUT | `/profile/password` | Change password |
| GET | `/profile/:id` | Public profile view |

---

## 🐛 Troubleshooting

**MongoDB connection error**: Ensure MongoDB is running. Check `MONGODB_URI` in `.env`.

**Port already in use**: Change `PORT` in `.env` or kill the process using the port.

**File upload errors**: Ensure `public/uploads/` directory exists (created automatically on startup).

**Session not persisting**: Ensure `SESSION_SECRET` is set and MongoDB is connected.
