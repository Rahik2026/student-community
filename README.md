# SAKLINEHub — Study Hub

A production-ready student productivity & community SPA built with **React + Vite + Firebase**, deployed on **Vercel**.

> Personal workspace (homework, notes, exams) + Community feed + Groups system.

---

## ✨ Features

### Personal (private, per-user)
- Homework tracker with statuses, due dates, filters
- Notes system with subjects + search
- Exam tracker with countdowns and reminders
- Dashboard overview with today/upcoming tasks

### Community (public)
- Community feed with text + image posts
- Comments on every post
- Real-time updates (Firestore listeners)

### Groups
- Create, join, leave groups
- Group description, optional subject tag
- Members-only posting & commenting
- Admin can manage members and delete the group

### Architecture
- **True SPA** — `history.pushState` + `popstate`, zero page reloads
- Lazy-loaded views (route-level code splitting)
- Vendor chunk splitting (`firebase`, `react`)
- Firestore listeners cleaned up on unmount (no memory leaks)
- Auth-aware routing with auto redirects
- Mobile-first responsive with slide-out sidebar
- Dark glass UI, smooth fade/pop animations
- Secure Firestore + Storage rules enforced server-side

---

## 🚀 Deployment Guide (Step by Step)

### Step 1 — Create a Firebase project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com) and click **Add project**.
2. Name it (e.g. `saklinehub-prod`) and finish the wizard. Google Analytics is optional.

### Step 2 — Enable Authentication

1. In the Firebase console, open **Build → Authentication → Get started**.
2. Under **Sign-in method**, enable:
   - **Email/Password**
   - **Google** (set a project support email)
3. Under **Settings → Authorized domains**, add your Vercel domain once you have it (e.g. `saklinehub.vercel.app`). `localhost` is already there for local dev.

### Step 3 — Create Firestore Database

1. **Build → Firestore Database → Create database**.
2. Start in **production mode**, pick a region close to your users.
3. Open the **Rules** tab, paste the contents of `firestore.rules` (from this repo), and **Publish**.

### Step 4 — Enable Storage

1. **Build → Storage → Get started**.
2. Start in **production mode**, pick the same region.
3. Open the **Rules** tab, paste the contents of `storage.rules`, and **Publish**.

### Step 5 — Register a Web App

1. In Project Settings (gear icon) → **General → Your apps → Add app → Web (`</>`)**.
2. Register the app (no need to set up Hosting — we use Vercel).
3. Copy the `firebaseConfig` values shown.

### Step 6 — Configure environment variables locally

```bash
cp .env.example .env.local
```

Fill `.env.local` with the values from Step 5:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### Step 7 — Install & run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`. Create an account, log in with Google, and verify everything works.

### Step 8 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: SAKLINEHub"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/saklinehub.git
git push -u origin main
```

### Step 9 — Deploy to Vercel

1. Go to [https://vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Import the `saklinehub` repository.
3. Vercel will auto-detect **Vite**. Build settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Under **Environment Variables**, add **all six** `VITE_FIREBASE_*` variables from Step 6.
5. Click **Deploy**.

### Step 10 — Whitelist the Vercel domain in Firebase

1. Once Vercel finishes, copy your deployment URL (e.g. `saklinehub.vercel.app`).
2. Back in Firebase: **Authentication → Settings → Authorized domains → Add domain**.
3. Paste your Vercel domain (and any custom domain you add later).

You're live ✅

---

## 🗂 Project Structure

```
saklinehub/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/        # Sidebar, Topbar, Footer, Modal, Toast, PostCard, ...
│   ├── context/           # AuthContext
│   ├── hooks/             # useRouter (SPA router)
│   ├── services/          # firebase.js, authService.js, dataService.js
│   ├── styles/            # global.css
│   ├── utils/             # format.js
│   ├── views/             # Login, Dashboard, Homework, Notes, Exams, Community, Groups, GroupPage, Settings
│   ├── App.jsx
│   └── main.jsx
├── firestore.rules
├── storage.rules
├── vercel.json            # SPA rewrite + asset caching
├── vite.config.js
├── package.json
└── README.md
```

---

## 🔐 Data model

| Collection    | Fields                                                                |
|---------------|-----------------------------------------------------------------------|
| `users`       | id, name, email, photoURL, createdAt                                  |
| `homework`    | id, userId, title, subject, dueDate, status                           |
| `notes`       | id, userId, title, content, subject, createdAt, updatedAt             |
| `exams`       | id, userId, title, date, reminder                                     |
| `posts`       | id, userId, userName, content, imageUrl, timestamp                    |
| `comments`    | id, postId, userId, userName, text, timestamp                         |
| `groups`      | id, name, description, subject, createdBy, createdByName, members[]   |
| `groupPosts`  | id, groupId, userId, userName, content, imageUrl, timestamp           |

All private collections are guarded by Firestore rules: a user can read/write **only** their own documents.

---

## 🛡 SPA navigation rules

- All navigation uses the `useRouter` hook (`history.pushState` + `popstate`).
- Back/forward browser buttons work seamlessly — no broken state, no full page reloads.
- `vercel.json` rewrites every path to `index.html` so refreshing a deep link (e.g. `/group/abc123`) works in production.

---

## 📞 Support

For support, feedback, or feature ideas: **rahik.islam2000@gmail.com**

© SAKLINEHub. All rights reserved.
