#!/bin/bash

echo "Testing Evenza Event Management System Setup..."

# Check if MongoDB is running
echo "Checking MongoDB connection..."
if pgrep -x "mongod" > /dev/null; then
    echo "✅ MongoDB is running"
else
    echo "❌ MongoDB is not running. Please start it with: mongod"
    exit 1
fi

# Check if .env file exists
echo "Checking .env file..."
if [ -f "evenza-backend/.env" ]; then
    echo "✅ .env file exists"
else
    echo "❌ .env file not found. Creating it..."
    ./setup.sh
fi

# Check if node_modules exist
echo "Checking dependencies..."
if [ -d "evenza-backend/node_modules" ]; then
    echo "✅ Backend dependencies installed"
else
    echo "❌ Backend dependencies not installed. Installing..."
    cd evenza-backend && npm install && cd ..
fi

if [ -d "evenza-frontend/node_modules" ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "❌ Frontend dependencies not installed. Installing..."
    cd evenza-frontend && npm install && cd ..
fi

# Test backend connection
echo "Testing backend connection..."
cd evenza-backend
timeout 10s npm start > /dev/null 2>&1 &
BACKEND_PID=$!
sleep 3

if curl -s http://localhost:3000/api/health > /dev/null; then
    echo "✅ Backend is responding"
    kill $BACKEND_PID 2>/dev/null
else
    echo "❌ Backend is not responding"
    kill $BACKEND_PID 2>/dev/null
fi
cd ..

echo ""
echo "Setup verification complete!"
echo ""
echo "To start the application:"
echo "1. Backend: cd evenza-backend && npm run dev"
echo "2. Frontend: cd evenza-frontend && npm start"
echo ""
echo "Then visit: http://localhost:4200"
