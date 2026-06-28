# MyCloud — Personal Cloud Drive

> A production-grade cloud drive platform with **two deployment architectures**: a frictionless self-contained Standalone application, and a highly scalable Docker/PostgreSQL stack.

## Features

- 🔐 **Secure Authentication** — JWT + bcrypt, route protection
- 📁 **Virtual Drive** — nested folders, clean UX (no raw paths exposed)
- 📤 **Drag & Drop Uploads** — multi-file, progress tracking
- 💾 **Real Disk Analytics** — actual drive stats (total/free/used)
- 🗂️ **File Management** — upload, download, rename, move, delete
- ⚡ **Realtime** — Socket.IO upload progress
- 🎨 **Modern Dark UI** — glassmorphism, Tailwind CSS, animations

---

## Architecture Choices

You can run this application in one of two modes, depending on your needs.

### Option 1: Standalone Application (Recommended for Remote Devices / NAS)
This mode compiles the React frontend and Express backend into a single running Node.js process using a local SQLite database. It requires **zero external services** and acts as a completely self-contained application.

**How to run it from source (Node.js required):**
```bash
# 1. Install all dependencies across the project
npm run install:all

# 2. Build the monolithic application
npm run build

# 3. Start the application
npm start
```

**How to create a portable Executable (No Node.js required):**
If you want to move this application to a remote NAS or storage device without installing Node.js, you can compile it into a `.exe`:
```bash
cd backend
npm run build:exe
```
This will generate an entire portable folder at `backend/dist-exe/`. You can copy this folder to any Windows machine. Simply double-click `mycloud-server.exe` to run the cloud drive!

The server will run locally on **http://localhost:3001**.
Additionally, the `.exe` automatically creates a secure internet tunnel so you can access your drive from anywhere! The console will print a public link (e.g., `https://mycloud-demo.loca.lt`) when you start it.

### Option 2: Docker & PostgreSQL (Recommended for Scale)
If you want to run this in a larger production environment or cloud service (like AWS, Render, Railway), you can use the multi-container Docker setup which includes a robust PostgreSQL database and an Nginx reverse proxy.

**How to run it:**
```bash
# Set a strong JWT secret
set JWT_SECRET=your_64_char_random_secret_here

# Build and start all services
docker-compose up --build -d
```
The application will be exposed via the Nginx container on **http://localhost** (port 80).

*(Note: To switch the Prisma database back to PostgreSQL for this mode, simply update `provider = "postgresql"` in `backend/prisma/schema.prisma` and use a postgres connection string in your `.env`)*

---

## Project Structure

```
mycloud/
├── package.json       # Root orchestrator for Standalone building/running
├── docker-compose.yml # Docker configuration for scalable mode
├── backend/           # Node.js + Express + TypeScript API
│   ├── src/           # API logic, Auth, File streaming
│   └── prisma/        # Database schema (SQLite by default, swap to PostgreSQL easily)
│
├── frontend/          # React + Vite + Tailwind UI
│   └── src/           # Components, Contexts, Hooks
│
└── nginx/             # Nginx reverse proxy config for Docker mode
```
