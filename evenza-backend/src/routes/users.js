const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { getAllAnnouncements } = require('../controllers/adminController');
const Announcement = require('../models/Announcement');

const router = express.Router();

// Get announcements (public route - no authentication required)
router.get('/announcements', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const announcements = await Announcement.find({ isActive: true })
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Announcement.countDocuments({ isActive: true });

    res.json({
      message: 'Announcements retrieved successfully',
      announcements,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalAnnouncements: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({ message: 'Failed to retrieve announcements', error: error.message });
  }
});

module.exports = router;
