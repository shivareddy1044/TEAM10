#!/bin/bash

echo "Setting up Evenza Event Management System..."

# Create .env file for backend
echo "Creating .env file for backend..."
cat > evenza-backend/.env << EOF
# Environment Variables for Evenza Backend
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/evenza

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production_2024
JWT_EXPIRE=7d

# File Upload Configuration
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg

# CORS Configuration
FRONTEND_URL=http://localhost:4200
EOF

echo "✅ .env file created successfully!"

# Install backend dependencies
echo "Installing backend dependencies..."
cd evenza-backend
npm install
cd ..

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd evenza-frontend
npm install
cd ..

echo "✅ All dependencies installed!"
echo ""
echo "To start the application:"
echo "1. Start MongoDB: mongod"
echo "2. Start backend: cd evenza-backend && npm run dev"
echo "3. Start frontend: cd evenza-frontend && npm start"
echo ""
echo "Backend will run on: http://localhost:3000"
echo "Frontend will run on: http://localhost:4200"