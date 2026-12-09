# Employee Management System

A React-based Employee Management System that helps administrators manage employees and their assigned tasks through an interactive dashboard.

## Features

### Admin Dashboard

- Dashboard overview with task statistics.
- View and search employees.
- Add new employees.
- Edit employee details.
- Delete employees.
- Create and assign tasks to employees.
- View and search all tasks.
- Edit task details and status.
- Delete tasks.
- Track New, Active, Completed, and Failed task counts.

### Employee Dashboard

- View assigned tasks.
- View task descriptions, categories, and due dates.
- Track assigned task information.

### Data Persistence

- Employee and task data are stored in browser LocalStorage.
- Data remains available after page refresh.
- Demo data is initialized when LocalStorage has no existing data.

## Tech Stack

- React
- JavaScript
- Vite
- Tailwind CSS
- HTML
- CSS
- Browser LocalStorage

## Project Structure

```text
Employee-Management-System/
├── public/
├── src/
│   ├── assets/
│   ├── Context/
│   │   ├── AuthContext.jsx
│   │   └── AuthProvider.jsx
│   ├── Utils/
│   │   └── LocalStorage.jsx
│   ├── components/
│   │   ├── Auth/
│   │   ├── Dashboard/
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── EmployeeDashboard.jsx
│   │   ├── TaskList/
│   │   └── other/
│   ├── App.jsx
│   ├── App.css
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Karuna8456/Employee-Management-System.git
```

### 2. Navigate to the project directory

```bash
cd Employee-Management-System
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Available Scripts

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Start development server |
| `npm run build`   | Create production build  |
| `npm run preview` | Preview production build |
| `npm run lint`    | Run ESLint checks        |

## Demo Admin Login

The project includes demo Admin credentials:

- **Email:** `admin@example.com`
- **Password:** `123`

Change the demo credentials before sharing a public demonstration.

## Data and Security Notes

This is a frontend demonstration project using browser LocalStorage.

- Data is stored locally in the browser.
- Clearing browser storage may remove application data.
- Passwords are not securely hashed in this demo.
- Do not use real employee credentials or confidential information.
- A production application should use backend authentication, password hashing, and a database.

## Future Improvements

- Manage multiple Admin accounts.
- Backend and database integration.
- Secure authentication and role-based authorization.
- Employee task completion and failure actions.
- Improved validation and automated testing.

## Author

**Karuna Rajput**

GitHub: [Karuna8456](https://github.com/Karuna8456)

## License

This project is available for educational and learning purposes.
