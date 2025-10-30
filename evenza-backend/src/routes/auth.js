const express = require('express');
const { body } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/authController');

const router = express.Router();

// Validation rules
const registerValidation = [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('year')
    .isIn(['1st Year', '2nd Year', '3rd Year', '4th Year'])
    .withMessage('Please select a valid year'),
  body('branch')
    .isIn(['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIML', 'DS'])
    .withMessage('Please select a valid branch'),
  body('section')
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Section must be between 1 and 10 characters')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const updateProfileValidation = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('year')
    .optional()
    .isIn(['1st Year', '2nd Year', '3rd Year', '4th Year'])
    .withMessage('Please select a valid year'),
  body('branch')
    .optional()
    .isIn(['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIML', 'DS'])
    .withMessage('Please select a valid branch'),
  body('section')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Section must be between 1 and 10 characters')
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
];

// Routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfileValidation, updateProfile);
router.put('/change-password', authenticateToken, changePasswordValidation, changePassword);

module.exports = router;
