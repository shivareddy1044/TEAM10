const express = require('express');
const { body, param } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const {
  createEvent,
  updateEvent,
  deleteEvent,
  getAllEventsForAdmin,
  getEventById,
  toggleRegistration,
  createAnnouncement,
  getAllAnnouncements,
  scanQRCode,
  getDashboardStats,
  getEventRegistrations
} = require('../controllers/adminController');

const router = express.Router();

// Apply authentication and admin middleware to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// Validation rules for event creation/update
const eventValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Event title must be between 5 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Event description must be between 10 and 2000 characters'),
  body('department')
    .isIn(['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIML', 'DS', 'ALL'])
    .withMessage('Please select a valid department'),
  body('eventType')
    .isIn(['Workshop', 'Seminar', 'Conference', 'Competition', 'Cultural', 'Sports', 'Technical', 'Other'])
    .withMessage('Please select a valid event type'),
  body('eventDate')
    .isISO8601()
    .withMessage('Please provide a valid event date'),
  body('eventTime')
    .trim()
    .notEmpty()
    .withMessage('Event time is required'),
  body('venue')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Venue must be between 3 and 200 characters'),
  body('organizer')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Organizer must be between 3 and 100 characters'),
  body('contactEmail')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid contact email'),
  body('contactPhone')
    .trim()
    .isLength({ min: 10, max: 15 })
    .withMessage('Contact phone must be between 10 and 15 characters'),
  body('maxParticipants')
    .isInt({ min: 1 })
    .withMessage('Maximum participants must be at least 1'),
  body('registrationEndDate')
    .isISO8601()
    .withMessage('Please provide a valid registration end date'),
  body('registrationFee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Registration fee cannot be negative')
];

// Validation rules for announcement creation
const announcementValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Announcement title must be between 5 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Announcement content must be between 10 and 2000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Please select a valid priority level'),
  body('targetAudience')
    .optional()
    .isIn(['all', 'students', 'specific_year', 'specific_branch'])
    .withMessage('Please select a valid target audience')
];

// Event management routes
router.post('/events', eventValidation, createEvent);
router.get('/events', getAllEventsForAdmin);
// Get single event details for admin
router.get('/events/:eventId', getEventById);
router.put('/events/:id', eventValidation, updateEvent);
router.delete('/events/:id', deleteEvent);
router.patch('/events/:id/toggle-registration', toggleRegistration);
router.get('/events/:id/registrations', getEventRegistrations);

// Announcement management routes
router.post('/announcements', announcementValidation, createAnnouncement);
router.get('/announcements', getAllAnnouncements);

// QR code scanning
router.post('/scan-qr', scanQRCode);

// Dashboard statistics
router.get('/dashboard/stats', getDashboardStats);

module.exports = router;
