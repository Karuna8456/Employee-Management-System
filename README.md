# Employee Management System

A full-stack **MERN Employee Management System** that enables administrators to manage employees, assign tasks, and monitor task progress through an interactive dashboard. Employees can securely log in, view assigned tasks, and update their task status.

## Features

### Admin Dashboard

- Secure Admin authentication.
- Dashboard overview with task statistics.
- Create, view, edit, and delete employees.
- Create and assign tasks to employees.
- View, search, edit, and delete tasks.
- Monitor New, Active, Completed, and Failed tasks.
- Track employee and task information.

### Employee Dashboard

- Secure Employee authentication.
- View assigned tasks.
- View task descriptions, categories, priorities, and due dates.
- Accept assigned tasks.
- Update task status to Active, Completed, or Failed.
- View task progress and dashboard statistics.

### Authentication and Security

- JWT-based authentication.
- HTTP-only cookie-based authentication.
- Password hashing using bcrypt.
- Role-based authorization for Admin and Employee.
- Protected API routes.
- Helmet security middleware.
- CORS configuration.
- Request validation and centralized error handling.

### Backend and Database

- RESTful APIs using Node.js and Express.js.
- MongoDB database integration using Mongoose.
- Employee and task management APIs.
- Dashboard statistics APIs.
- Employee deletion with assigned-task cleanup.

## Technology Stack

### Frontend

- React.js
- JavaScript
- Vite
- Tailwind CSS
- HTML5
- CSS3

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### Development and Security Tools

- ESLint
- Helmet
- CORS
- Cookie Parser
- dotenv
- Git and GitHub

## Project Structure

```text
Employee-Management-System/
│
├── public/
│
├── src/
│   ├── assets/
│   ├── Context/
│   ├── Utils/
│   │   └── api.js
│   ├── components/
│   │   ├── Auth/
│   │   ├── Dashboard/
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── EmployeeDashboard.jsx
│   │   ├── TaskList/
│   │   └── other/
│   ├── App.jsx
│   └── main.jsx
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── package.json
│   └── server.js
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
└── README.md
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

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Install backend dependencies

```bash
cd server
npm install
```

### 5. Configure environment variables

Create a `.env` file inside the `server` directory.

Configure the required variables:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own configuration. Never commit your `.env` file or expose database credentials and JWT secrets.

### 6. Seed the Admin account

From the `server` directory, run:

```bash
npm run seed:admin
```

Follow the seed script's configuration for the initial Admin account.

### 7. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5001
```

### 8. Start the frontend

Open another terminal, navigate to the project root, and run:

```bash
npm run dev
```

The frontend runs at the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Available Scripts

### Frontend

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start frontend development server |
| `npm run build`   | Create production build           |
| `npm run preview` | Preview production build          |
| `npm run lint`    | Run ESLint checks                 |

### Backend

| Command              | Description                 |
| -------------------- | --------------------------- |
| `npm run dev`        | Start backend using Nodemon |
| `npm start`          | Start backend               |
| `npm run seed:admin` | Seed Admin account          |
| `npm run lint`       | Run backend ESLint checks   |

## API Overview

The backend provides RESTful APIs for:

- Authentication and user sessions.
- Employee management.
- Task management.
- Dashboard statistics.

Protected routes use authentication and role-based authorization.

## Testing and Validation

The project has been checked for:

- Admin and Employee login.
- Employee CRUD operations.
- Task CRUD operations.
- Employee task status updates.
- Dashboard functionality.
- Frontend production build.
- Frontend and backend ESLint checks.
- Dependency vulnerability audit.

## Future Improvements

- Automated backend and frontend tests.
- Deployment with production environment configuration.
- Enhanced reporting and analytics.
- Additional dashboard features.

## Author

**Karuna Rajput**

GitHub: [Karuna8456](https://github.com/Karuna8456)

Project Repository: [Employee Management System](https://github.com/Karuna8456/Employee-Management-System)

## License

This project is developed for educational and learning purposes.
