# Personal Calendar Management System

A beginner-friendly starter project with a minimal backend (Express + MySQL) and a simple frontend.

## Structure

personal-calendar-management-system/
- backend/
  - server.js
  - db.js
  - package.json
- frontend/
  - index.html
  - tasks.html
  - style.css
  - script.js
- README.md

Files created in this workspace:
- [backend/server.js](personal-calendar-management-system/backend/server.js)
- [backend/db.js](personal-calendar-management-system/backend/db.js)
- [backend/package.json](personal-calendar-management-system/backend/package.json)
- [frontend/index.html](personal-calendar-management-system/frontend/index.html)
- [frontend/tasks.html](personal-calendar-management-system/frontend/tasks.html)
- [frontend/style.css](personal-calendar-management-system/frontend/style.css)
- [frontend/script.js](personal-calendar-management-system/frontend/script.js)

---

## Quick terminal commands (run from workspace root)

Create the project folder (if you haven't already):

```bash
mkdir personal-calendar-management-system
cd personal-calendar-management-system
mkdir backend frontend
```

Initialize Node.js in the backend and install packages:

```bash
cd personal-calendar-management-system/backend
npm init -y
npm install express mysql2 cors
npm install --save-dev nodemon
```

Run the server (development):

```bash
npm run dev
```

Open the frontend: open `frontend/index.html` in your browser (static files).

## How to create folders/files in VS Code (beginner-friendly)

- Open VS Code and the workspace folder.
- In the Explorer (left sidebar), click the "New Folder" icon to create a folder, or right-click an existing folder and choose "New File".
- To create a file inside a folder: right-click the folder → "New File" → type the filename (e.g., `server.js`).
- Alternatively, use the integrated terminal in VS Code (View → Terminal) and run commands like `mkdir` and `code -r .`.

## Next steps (suggested)

- Create a MySQL database named `personal_calendar` and a `tasks` table:

```sql
CREATE DATABASE personal_calendar;
USE personal_calendar;
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  completed TINYINT(1) DEFAULT 0
);
```

- Set environment variables for DB connection (optional): `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.

- Improve the frontend with better UI and add edit/delete features.

If you want, I can run `npm init` and install the packages for you now. Just tell me to proceed.
