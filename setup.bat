@echo off
echo 🚀 Setting up Evenza Event Management App
echo ========================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v14 or higher.
    pause
    exit /b 1
)

REM Check if MongoDB is installed
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ MongoDB is not installed. Please install MongoDB v4.4 or higher.
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed

REM Setup Backend
echo 📦 Setting up backend...
cd evenza-backend

REM Install backend dependencies
echo Installing backend dependencies...
npm install

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating .env file...
    copy env.example .env
    echo ⚠️  Please update the .env file with your configuration
)

REM Create uploads directory
if not exist uploads\proofs mkdir uploads\proofs

echo ✅ Backend setup complete

REM Setup Frontend
echo 📦 Setting up frontend...
cd ..\evenza-frontend

REM Install frontend dependencies
echo Installing frontend dependencies...
npm install

echo ✅ Frontend setup complete

echo.
echo 🎉 Setup complete!
echo.
echo To start the application:
echo 1. Start the backend:
echo    cd evenza-backend ^&^& npm run dev
echo.
echo 2. Start the frontend (in a new terminal):
echo    cd evenza-frontend ^&^& ng serve
echo.
echo 3. Open your browser and go to:
echo    http://localhost:4200
echo.
echo 📚 For detailed instructions, see the README.md file
pause
