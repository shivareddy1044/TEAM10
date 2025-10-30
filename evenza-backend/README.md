# Evenza Backend

Backend API for Evenza Event Management App built with Node.js, Express.js, and MongoDB.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **Event Management**: CRUD operations for events with eligibility filtering
- **QR Code Generation**: Automatic QR code generation for event registrations
- **File Upload**: Support for proof image uploads for paid events
- **Admin Panel**: Complete admin functionality for event and announcement management
- **QR Code Scanning**: Admin can scan QR codes for event verification
- **Security**: Helmet, CORS, rate limiting, and input validation

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

1. Clone the repository and navigate to the backend directory:
```bash
cd evenza-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `env.example`:
```bash
cp env.example .env
```

4. Update the `.env` file with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/evenza
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
JWT_EXPIRE=7d
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg
FRONTEND_URL=http://localhost:4200
```

5. Start MongoDB service

6. Run the application:
```bash
# Development mode
npm run dev

# Production mode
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
- `GET /api/events` - Get all published events
- `GET /api/events/upcoming` - Get upcoming events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events/:eventId/register` - Register for an event
- `GET /api/events/user/registered` - Get user's registered events
- `DELETE /api/events/:eventId/cancel` - Cancel event registration

### Admin
- `POST /api/admin/events` - Create new event
- `GET /api/admin/events` - Get all events (including drafts)
- `PUT /api/admin/events/:id` - Update event
- `DELETE /api/admin/events/:id` - Delete event
- `PATCH /api/admin/events/:id/toggle-registration` - Toggle registration status
- `POST /api/admin/announcements` - Create announcement
- `GET /api/admin/announcements` - Get all announcements
- `POST /api/admin/scan-qr` - Scan QR code for verification
- `GET /api/admin/dashboard/stats` - Get dashboard statistics

### Users
- `GET /api/users/announcements` - Get all announcements

## Database Models

### User
- Personal information (name, email, year, branch, section)
- Authentication (password, role)
- Registered events with QR codes
- Account status

### Event
- Event details (title, description, date, venue)
- Registration settings (fee, max participants, eligibility)
- Department and type categorization
- Status management

### Announcement
- Announcement content and priority
- Target audience settings
- Expiration and active status

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation with express-validator
- File upload restrictions
- Rate limiting
- CORS configuration
- Helmet security headers

## File Upload

The application supports file uploads for proof images during event registration. Files are stored in the `uploads/proofs/` directory with unique filenames.

## QR Code Generation

QR codes are automatically generated for each event registration and contain:
- Registration ID
- User and event information
- Timestamp
- Verification data

## Error Handling

The application includes comprehensive error handling with appropriate HTTP status codes and user-friendly error messages.

## Development

To run in development mode with auto-restart:
```bash
npm run dev
```

## Production Deployment

1. Set `NODE_ENV=production` in your environment
2. Use a strong JWT secret
3. Configure MongoDB connection string
4. Set up proper CORS origins
5. Use a process manager like PM2

## License

ISC
