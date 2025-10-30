#!/bin/bash

echo "🔧 Evenza Service Manager"
echo "========================"

# Function to kill processes on specific ports
kill_port() {
    local port=$1
    local pids=$(lsof -ti:$port)
    if [ ! -z "$pids" ]; then
        echo "Killing processes on port $port: $pids"
        kill $pids
        sleep 2
    else
        echo "No processes found on port $port"
    fi
}

# Function to start backend
start_backend() {
    echo "🚀 Starting Backend..."
    kill_port 3000
    cd evenza-backend
    npm run dev &
    echo "Backend starting on port 3000..."
}

# Function to start frontend
start_frontend() {
    echo "🚀 Starting Frontend..."
    kill_port 4200
    cd evenza-frontend
    npm start &
    echo "Frontend starting on port 4200..."
}

# Function to stop all services
stop_all() {
    echo "🛑 Stopping all services..."
    kill_port 3000
    kill_port 4200
    echo "All services stopped."
}

# Function to check status
check_status() {
    echo "📊 Service Status:"
    echo "=================="
    
    if curl -s http://localhost:3000/api/health > /dev/null 2>&1; then
        echo "✅ Backend: Running on port 3000"
    else
        echo "❌ Backend: Not running"
    fi
    
    if curl -s http://localhost:4200 > /dev/null 2>&1; then
        echo "✅ Frontend: Running on port 4200"
    else
        echo "❌ Frontend: Not running"
    fi
}

# Main menu
case "$1" in
    "start")
        start_backend
        sleep 3
        start_frontend
        ;;
    "backend")
        start_backend
        ;;
    "frontend")
        start_frontend
        ;;
    "stop")
        stop_all
        ;;
    "status")
        check_status
        ;;
    "restart")
        stop_all
        sleep 2
        start_backend
        sleep 3
        start_frontend
        ;;
    *)
        echo "Usage: $0 {start|backend|frontend|stop|status|restart}"
        echo ""
        echo "Commands:"
        echo "  start    - Start both backend and frontend"
        echo "  backend  - Start only backend"
        echo "  frontend - Start only frontend"
        echo "  stop     - Stop all services"
        echo "  status   - Check service status"
        echo "  restart  - Restart all services"
        ;;
esac



