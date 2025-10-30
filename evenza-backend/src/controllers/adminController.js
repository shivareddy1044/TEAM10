const Event = require('../models/Event');
const User = require('../models/User');
const Announcement = require('../models/Announcement');
const { verifyQRCode } = require('../utils/qrCode');
const { validationResult } = require('express-validator');

// Create a new event
const createEvent = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const eventData = {
      ...req.body,
      createdBy: req.user._id
    };

    const event = new Event(eventData);
    await event.save();

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Failed to create event', error: error.message });
  }
};

// Update an event
const updateEvent = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the creator or admin
    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    // Update event
    Object.assign(event, req.body);
    await event.save();

    res.json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Failed to update event', error: error.message });
  }
};

// Delete an event
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the creator or admin
    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await Event.findByIdAndDelete(id);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Failed to delete event', error: error.message });
  }
};

// Get all events for admin (including drafts)
const getAllEventsForAdmin = async (req, res) => {
  try {
    const { status, department, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (department && department !== 'ALL') {
      filter.department = department;
    }

    const events = await Event.find(filter)
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Event.countDocuments(filter);

    res.json({
      message: 'Events retrieved successfully',
      events,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalEvents: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get admin events error:', error);
    res.status(500).json({ message: 'Failed to retrieve events', error: error.message });
  }
};

// Toggle registration status
const toggleRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    event.registrationOpen = !event.registrationOpen;
    await event.save();

    res.json({
      message: `Registration ${event.registrationOpen ? 'opened' : 'closed'} successfully`,
      event: {
        id: event._id,
        title: event.title,
        registrationOpen: event.registrationOpen
      }
    });
  } catch (error) {
    console.error('Toggle registration error:', error);
    res.status(500).json({ message: 'Failed to toggle registration', error: error.message });
  }
};

// Create announcement
const createAnnouncement = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const announcementData = {
      ...req.body,
      createdBy: req.user._id
    };

    const announcement = new Announcement(announcementData);
    await announcement.save();

    res.status(201).json({
      message: 'Announcement created successfully',
      announcement
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ message: 'Failed to create announcement', error: error.message });
  }
};

// Get all announcements
const getAllAnnouncements = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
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
};

// Scan QR code for verification
const scanQRCode = async (req, res) => {
  try {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({ message: 'QR code data is required' });
    }

    const verification = verifyQRCode(qrData);

    if (!verification.valid) {
      return res.status(400).json({ 
        message: 'Invalid QR code',
        error: verification.error 
      });
    }

    const { data } = verification;

    // Find user and event
    const user = await User.findById(data.userId)
      .populate('registeredEvents.eventId', 'title eventDate venue');
    
    const event = await Event.findById(data.eventId);

    if (!user || !event) {
      return res.status(404).json({ message: 'User or event not found' });
    }

    // Check if user is registered for this event
    const registration = user.registeredEvents.find(
      reg => reg.eventId._id.toString() === data.eventId
    );

    if (!registration) {
      return res.status(400).json({ message: 'User is not registered for this event' });
    }

    // Update registration status to confirmed
    registration.status = 'confirmed';
    await user.save();

    res.json({
      message: 'QR code verified successfully',
      user: {
        fullName: user.fullName,
        email: user.email,
        year: user.year,
        branch: user.branch,
        section: user.section
      },
      event: {
        title: event.title,
        eventDate: event.eventDate,
        venue: event.venue
      },
      registration: {
        status: registration.status,
        registrationDate: registration.registrationDate
      }
    });
  } catch (error) {
    console.error('Scan QR code error:', error);
    res.status(500).json({ message: 'Failed to verify QR code', error: error.message });
  }
};

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const publishedEvents = await Event.countDocuments({ status: 'published' });
    const draftEvents = await Event.countDocuments({ status: 'draft' });
    const totalUsers = await User.countDocuments({ role: 'student' });
    const totalRegistrations = await User.aggregate([
      { $unwind: '$registeredEvents' },
      { $count: 'total' }
    ]);

    const upcomingEvents = await Event.countDocuments({
      status: 'published',
      eventDate: { $gte: new Date() }
    });

    const activeAnnouncements = await Announcement.countDocuments({ isActive: true });

    res.json({
      message: 'Dashboard statistics retrieved successfully',
      stats: {
        totalEvents,
        publishedEvents,
        draftEvents,
        totalUsers,
        totalRegistrations: totalRegistrations[0]?.total || 0,
        upcomingEvents,
        activeAnnouncements
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to retrieve dashboard statistics', error: error.message });
  }
};

// Get single event by ID (admin)
const getEventById = async (req, res) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId).populate('createdBy', 'fullName email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event retrieved successfully', event });
  } catch (error) {
    console.error('Get event by id error:', error);
    res.status(500).json({ message: 'Failed to retrieve event', error: error.message });
  }
};

// List registrations for a specific event (admin)
const getEventRegistrations = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Aggregate users who registered for the event
    const users = await User.find({ 'registeredEvents.eventId': id })
      .select('fullName email year branch section registeredEvents')
      .lean();

    const registrations = [];
    users.forEach(user => {
      (user.registeredEvents || []).forEach(reg => {
        const regId = (reg.eventId && reg.eventId._id) ? reg.eventId._id.toString() : reg.eventId?.toString();
        if (regId === id) {
          registrations.push({
            user: {
              fullName: user.fullName,
              email: user.email,
              year: user.year,
              branch: user.branch,
              section: user.section
            },
            registrationDate: reg.registrationDate,
            status: reg.status,
            transactionId: reg.transactionId || null,
            proofImage: reg.proofImage || null
          });
        }
      });
    });

    res.json({
      message: 'Registrations retrieved successfully',
      event: { id: event._id, title: event.title },
      registrations
    });
  } catch (error) {
    console.error('Get event registrations error:', error);
    res.status(500).json({ message: 'Failed to retrieve registrations', error: error.message });
  }
};

module.exports = {
  createEvent,
  updateEvent,
  deleteEvent,
  getAllEventsForAdmin,
  toggleRegistration,
  createAnnouncement,
  getAllAnnouncements,
  scanQRCode,
  getDashboardStats,
  getEventById,
  getEventRegistrations
};
// Export getEventById as well
