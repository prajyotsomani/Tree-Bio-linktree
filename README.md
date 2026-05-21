# Tree‑Bio‑Linktree

![Admin Settings Toggle](file:///C:/Users/prajyot/.gemini/antigravity-ide/brain/5bb841de-9b75-4a06-af2f-2388a3ab63ce/admin_settings_toggle_1779364339494.png)

A premium **link‑tree** style web app that lets users create a personalized bio page with a collection of links, QR‑code tools, analytics, and **granular privacy controls**. Built with **Next.js 14**, **Tailwind‑free vanilla CSS**, and a modern glassmorphic UI.

---

## ✨ Features

- **Public Profile Toggle** – Admins can instantly make a user’s profile public or private via a sleek toggle switch.
- **Real‑time Privacy Enforcement** – Visitors see a lock‑screen if the profile is private; owners get a banner with edit options.
- **Optimistic UI** – State updates instantly with SWR mutation, providing a buttery smooth experience.
- **Zero‑Cache API** – `/api/user` disables caching (`Cache‑Control: no‑store`) so privacy changes propagate instantly.
- **QR‑Code Generator** – Create scannable QR codes for any profile link.
- **Link Analytics** – View click‑through stats and recent activity.
- **Dark‑mode Glassmorphism** – Premium visual design with vibrant gradients, smooth micro‑animations, and responsive layouts.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (app router, Turbopack)
- **Language**: TypeScript, React, JSX/TSX
- **Styling**: Vanilla CSS with CSS variables for theming
- **Database**: Prisma + PostgreSQL
- **Auth**: Clerk
- **File Uploads**: Uploadthing
- **Analytics**: Custom server‑side aggregation

---

## 🚀 Quick Start

```bash
# Clone the repository (already done)
# Install dependencies
npm install

# Set up environment variables – copy the example file
cp .env.example .env
# Edit .env with your DB URL, Clerk keys, etc.

# Run the development server
npm run dev
```

Open <http://localhost:3000> in your browser. The admin dashboard is available at <http://localhost:3000/admin>.

---

## 🔐 Privacy Toggle Workflow

1. **Navigate to Admin → Settings** – the page displays a glass‑styled card with a toggle labeled **Public Profile** (see image above).
2. **Flip the switch** – an optimistic SWR mutation updates the `public` flag in the DB and instantly reflects the change.
3. **Server‑side check** – the `[username]` page reads the flag; if `false` and the visitor isn’t the owner, a lock‑screen is rendered.
4. **Cache‑bypass** – the `/api/user` endpoint sends `Cache‑Control: no‑store` so the UI never serves stale privacy data.

---

## 📦 Deployment

The app can be deployed to **Vercel**, **Netlify**, or any Node.js host.

```bash
# Build for production
npm run build
# Start the production server
npm start
```

Make sure the environment variables are set in your hosting platform.

---

## 🤝 Contributing

1. Fork the repo.
2. Create a feature branch (`git checkout -b feat/awesome-feature`).
3. Ensure code follows the existing style and run `npm run lint`.
4. Open a PR – we’ll review it promptly!

---

## 📄 License

MIT © 2026 Prajyot Somani
