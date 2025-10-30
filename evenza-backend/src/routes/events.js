const express = require('express');
const { body, param } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const {
  getAllEvents,
  getUpcomingEvents,
  getEventById,
  registerForEvent,
  getUserRegisteredEvents,
  cancelRegistration
} = require('../controllers/eventController');

const router = express.Router();

// Validation rules
const registerEventValidation = [
  param('eventId').isMongoId().withMessage('Invalid event ID'),
  body('transactionId')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Transaction ID must be between 1 and 100 characters')
];

// Public routes (no authentication required)
router.get('/', getAllEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/:id', getEventById);

// Protected routes (authentication required)
router.post('/:eventId/register', 
  authenticateToken, 
  upload.single('proofImage'), 
  handleUploadError,
  registerEventValidation, 
  registerForEvent
);

router.get('/user/registered', authenticateToken, getUserRegisteredEvents);
router.delete('/:eventId/cancel', authenticateToken, cancelRegistration);

module.exports = router;
