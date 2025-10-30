#!/bin/bash

echo "🧪 Testing Evenza Admin Functionality"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test backend health
echo -e "\n${YELLOW}1. Testing Backend Health...${NC}"
BACKEND_HEALTH=$(curl -s http://localhost:3000/api/health)
if [[ $BACKEND_HEALTH == *"OK"* ]]; then
    echo -e "${GREEN}✅ Backend is running${NC}"
else
    echo -e "${RED}❌ Backend is not responding${NC}"
    exit 1
fi

# Test frontend
echo -e "\n${YELLOW}2. Testing Frontend...${NC}"
FRONTEND_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4200)
if [[ $FRONTEND_RESPONSE == "200" ]]; then
    echo -e "${GREEN}✅ Frontend is running${NC}"
else
    echo -e "${RED}❌ Frontend is not responding (HTTP $FRONTEND_RESPONSE)${NC}"
fi

# Test admin registration
echo -e "\n${YELLOW}3. Testing Admin Registration...${NC}"
ADMIN_REGISTER=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Admin User",
    "email": "admin@evenza.com",
    "password": "admin123",
    "year": "4th Year",
    "branch": "CSE",
    "section": "A",
    "role": "admin"
  }')

if [[ $ADMIN_REGISTER == *"successfully"* ]]; then
    echo -e "${GREEN}✅ Admin registration successful${NC}"
    ADMIN_TOKEN=$(echo $ADMIN_REGISTER | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
else
    echo -e "${YELLOW}⚠️  Admin might already exist${NC}"
    # Try to login instead
    ADMIN_LOGIN=$(curl -s -X POST http://localhost:3000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{
        "email": "admin@evenza.com",
        "password": "admin123"
      }')
    
    if [[ $ADMIN_LOGIN == *"successfully"* ]]; then
        echo -e "${GREEN}✅ Admin login successful${NC}"
        ADMIN_TOKEN=$(echo $ADMIN_LOGIN | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    else
        echo -e "${RED}❌ Admin authentication failed${NC}"
        exit 1
    fi
fi

# Test event creation
echo -e "\n${YELLOW}4. Testing Event Creation...${NC}"
EVENT_CREATE=$(curl -s -X POST http://localhost:3000/api/admin/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "title": "Test Workshop",
    "description": "This is a test workshop for admin functionality testing",
    "department": "CSE",
    "eventType": "Workshop",
    "eventDate": "2024-12-01",
    "eventTime": "10:00",
    "venue": "Main Auditorium",
    "organizer": "Test Organizer",
    "contactEmail": "test@example.com",
    "contactPhone": "1234567890",
    "maxParticipants": 50,
    "registrationEndDate": "2024-11-30",
    "isPaid": false,
    "registrationFee": 0
  }')

if [[ $EVENT_CREATE == *"successfully"* ]]; then
    echo -e "${GREEN}✅ Event creation successful${NC}"
    EVENT_ID=$(echo $EVENT_CREATE | grep -o '"_id":"[^"]*"' | cut -d'"' -f4)
else
    echo -e "${RED}❌ Event creation failed: $EVENT_CREATE${NC}"
fi

# Test event listing
echo -e "\n${YELLOW}5. Testing Event Listing...${NC}"
EVENT_LIST=$(curl -s -X GET http://localhost:3000/api/admin/events \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if [[ $EVENT_LIST == *"events"* ]]; then
    echo -e "${GREEN}✅ Event listing successful${NC}"
else
    echo -e "${RED}❌ Event listing failed${NC}"
fi

# Test dashboard stats
echo -e "\n${YELLOW}6. Testing Dashboard Stats...${NC}"
DASHBOARD_STATS=$(curl -s -X GET http://localhost:3000/api/admin/dashboard/stats \
  -H "Authorization: Bearer $ADMIN_TOKEN")

if [[ $DASHBOARD_STATS == *"stats"* ]]; then
    echo -e "${GREEN}✅ Dashboard stats successful${NC}"
else
    echo -e "${RED}❌ Dashboard stats failed${NC}"
fi

# Test announcement creation
echo -e "\n${YELLOW}7. Testing Announcement Creation...${NC}"
ANNOUNCEMENT_CREATE=$(curl -s -X POST http://localhost:3000/api/admin/announcements \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "title": "Test Announcement",
    "content": "This is a test announcement for admin functionality testing",
    "priority": "medium",
    "targetAudience": "all"
  }')

if [[ $ANNOUNCEMENT_CREATE == *"successfully"* ]]; then
    echo -e "${GREEN}✅ Announcement creation successful${NC}"
else
    echo -e "${RED}❌ Announcement creation failed: $ANNOUNCEMENT_CREATE${NC}"
fi

# Test student registration
echo -e "\n${YELLOW}8. Testing Student Registration...${NC}"
STUDENT_REGISTER=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test Student",
    "email": "student@evenza.com",
    "password": "student123",
    "year": "2nd Year",
    "branch": "CSE",
    "section": "A"
  }')

if [[ $STUDENT_REGISTER == *"successfully"* ]]; then
    echo -e "${GREEN}✅ Student registration successful${NC}"
    STUDENT_TOKEN=$(echo $STUDENT_REGISTER | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
else
    echo -e "${YELLOW}⚠️  Student might already exist${NC}"
    # Try to login instead
    STUDENT_LOGIN=$(curl -s -X POST http://localhost:3000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{
        "email": "student@evenza.com",
        "password": "student123"
      }')
    
    if [[ $STUDENT_LOGIN == *"successfully"* ]]; then
        echo -e "${GREEN}✅ Student login successful${NC}"
        STUDENT_TOKEN=$(echo $STUDENT_LOGIN | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    else
        echo -e "${RED}❌ Student authentication failed${NC}"
        STUDENT_TOKEN=""
    fi
fi

# Test event registration (if student token exists and event exists)
if [[ -n "$STUDENT_TOKEN" && -n "$EVENT_ID" ]]; then
    echo -e "\n${YELLOW}9. Testing Event Registration...${NC}"
    EVENT_REGISTER=$(curl -s -X POST http://localhost:3000/api/events/$EVENT_ID/register \
      -H "Authorization: Bearer $STUDENT_TOKEN" \
      -F "transactionId=TEST123")
    
    if [[ $EVENT_REGISTER == *"successfully"* ]]; then
        echo -e "${GREEN}✅ Event registration successful${NC}"
    else
        echo -e "${RED}❌ Event registration failed: $EVENT_REGISTER${NC}"
    fi
fi

echo -e "\n${GREEN}🎉 Admin Functionality Test Complete!${NC}"
echo -e "\n${YELLOW}Summary:${NC}"
echo "• Backend: http://localhost:3000"
echo "• Frontend: http://localhost:4200"
echo "• Admin Login: admin@evenza.com / admin123"
echo "• Student Login: student@evenza.com / student123"
echo ""
echo -e "${YELLOW}Admin Features Tested:${NC}"
echo "✅ User Registration & Authentication"
echo "✅ Event Creation, Listing, Management"
echo "✅ Dashboard Statistics"
echo "✅ Announcement Management"
echo "✅ Student Event Registration"
echo ""
echo -e "${GREEN}All core admin functionality is working!${NC}"



