# Evenza Event Management System

A full-stack MEAN (MongoDB, Express.js, Angular, Node.js) application for managing events and user registrations.

## Features

- **User Authentication**: Registration and login with JWT tokens
- **Event Management**: Create, edit, and manage events
- **User Registration**: Students can register for events
- **Admin Panel**: Admin interface for managing events and users
- **QR Code Generation**: Generate QR codes for event registrations
- **File Upload**: Support for event images and proof documents
- **Responsive Design**: Modern UI with Angular Material

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- Angular CLI (v15 or higher)

## Quick Setup

1. **Run the setup script**:
   ```bash
   ./setup.sh
   ```

2. **Start MongoDB**:
   ```bash
   mongod
   ```

3. **Start the backend**:
   ```bash
   cd evenza-backend
   npm run dev
   ```

4. **Start the frontend** (in a new terminal):
   ```bash
   cd evenza-frontend
   npm start
   ```

## Manual Setup

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd evenza-backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with the following content:
   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/evenza
   JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production_2024
   JWT_EXPIRE=7d
   MAX_FILE_SIZE=5242880
   ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg
   FRONTEND_URL=http://localhost:4200
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd evenza-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create new event (Admin)
- `PUT /api/events/:id` - Update event (Admin)
- `DELETE /api/events/:id` - Delete event (Admin)

### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user (Admin)

## Default Admin Account

To create an admin account, you can either:

1. **Use MongoDB directly**:
   ```javascript
   use evenza
   db.users.insertOne({
     fullName: "Admin User",
     email: "admin@evenza.com",
     password: "$2a$12$...", // bcrypt hash of "admin123"
     year: "4th Year",
     branch: "CSE",
     section: "A",
     role: "admin",
     isActive: true,
     registeredEvents: [],
     createdAt: new Date(),
     updatedAt: new Date()
   })
   ```

2. **Register normally and update role**:
   - Register with any email
   - Update the user's role to "admin" in MongoDB

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running: `mongod`
   - Check the connection string in `.env`

2. **Port Already in Use**:
   - Backend: Change `PORT` in `.env`
   - Frontend: Use `ng serve --port 4201`

3. **CORS Issues**:
   - Ensure `FRONTEND_URL` in `.env` matches your frontend URL

4. **Authentication Issues**:
   - Check JWT_SECRET is set in `.env`
   - Verify token is being sent in Authorization header

### Database Issues

If you encounter database connection issues:

1. **Check MongoDB status**:
   ```bash
   sudo systemctl status mongod
   ```

2. **Restart MongoDB**:
   ```bash
   sudo systemctl restart mongod
   ```

3. **Check MongoDB logs**:
   ```bash
   tail -f /var/log/mongodb/mongod.log
   ```

## Project Structure

```
evenza/
├── evenza-backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── evenza-frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── guards/
│   │   │   ├── models/
│   │   │   └── services/
│   │   └── main.ts
│   └── package.json
└── README.md
```

## Technologies Used

- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs
- **Frontend**: Angular 20, TypeScript, Angular Material
- **Database**: MongoDB
- **Authentication**: JWT tokens
- **File Upload**: Multer
- **QR Code**: qrcode library

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the ISC License.