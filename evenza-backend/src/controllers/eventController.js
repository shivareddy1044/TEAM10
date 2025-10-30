const Event = require('../models/Event');
const User = require('../models/User');
const { generateQRCode } = require('../utils/qrCode');
const { validationResult } = require('express-validator');

// Get all events (public)
const getAllEvents = async (req, res) => {
  try {
    const { department, eventType, page = 1, limit = 50 } = req.query;
    
    // Build filter object - show both published and draft events
    const filter = { 
      status: { $in: ['published', 'draft'] } 
    };
    
    if (department && department !== 'ALL') {
      filter.$or = [
        { department: department },
        { department: 'ALL' }
      ];
    }
    
    if (eventType) {
      filter.eventType = eventType;
    }

    const events = await Event.find(filter)
      .populate('createdBy', 'fullName email')
      .sort({ eventDate: 1 })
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
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Failed to retrieve events', error: error.message });
  }
};

// Get upcoming events for home page
const getUpcomingEvents = async (req, res) => {
  try {
    const events = await Event.find({
      status: { $in: ['published', 'draft'] },
      eventDate: { $gte: new Date() }
    })
    .populate('createdBy', 'fullName email')
    .sort({ eventDate: 1 })
    .limit(10)
    .lean();

    res.json({
      message: 'Upcoming events retrieved successfully',
      events
    });
  } catch (error) {
    console.error('Get upcoming events error:', error);
    res.status(500).json({ message: 'Failed to retrieve upcoming events', error: error.message });
  }
};

// Get single event by ID
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const event = await Event.findById(id)
      .populate('createdBy', 'fullName email contactEmail contactPhone');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      message: 'Event retrieved successfully',
      event
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Failed to retrieve event', error: error.message });
  }
};

// Register for an event
const registerForEvent = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { eventId } = req.params;
    const userId = req.user._id;
    const { transactionId } = req.body;

    // Find event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if registration is open
    if (!event.isRegistrationOpen) {
      return res.status(400).json({ message: 'Registration is closed for this event' });
    }

    // Check if user is already registered
    const user = await User.findById(userId);
    const alreadyRegistered = user.registeredEvents.some(
      reg => reg.eventId.toString() === eventId
    );

    if (alreadyRegistered) {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    // Check eligibility
    const eligibilityCheck = checkEligibility(user, event);
    if (!eligibilityCheck.eligible) {
      return res.status(400).json({ message: eligibilityCheck.message });
    }

    // Check if event is full
    if (event.currentParticipants >= event.maxParticipants) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Generate QR code
    const qrData = await generateQRCode({
      userId: user._id,
      eventId: event._id,
      fullName: user.fullName,
      email: user.email,
      eventTitle: event.title,
      eventDate: event.eventDate
    });

    // Add registration to user
    const registrationData = {
      eventId: event._id,
      qrCode: qrData.qrCodeDataURL,
      transactionId: transactionId || null,
      proofImage: req.file ? req.file.filename : null,
      status: 'pending'
    };

    user.registeredEvents.push(registrationData);
    await user.save();

    // Update event participant count
    event.currentParticipants += 1;
    await event.save();

    res.status(201).json({
      message: 'Successfully registered for the event',
      registration: {
        eventId: event._id,
        eventTitle: event.title,
        qrCode: qrData.qrCodeDataURL,
        registrationId: qrData.registrationId,
        status: 'pending'
      }
    });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

// Check user eligibility for an event
const checkEligibility = (user, event) => {
  const { eligibility } = event;

  // Check year eligibility
  if (eligibility.years && eligibility.years.length > 0) {
    if (!eligibility.years.includes(user.year)) {
      return {
        eligible: false,
        message: `This event is only for ${eligibility.years.join(', ')} students`
      };
    }
  }

  // Check branch eligibility
  if (eligibility.branches && eligibility.branches.length > 0) {
    if (!eligibility.branches.includes(user.branch)) {
      return {
        eligible: false,
        message: `This event is only for ${eligibility.branches.join(', ')} students`
      };
    }
  }

  // Check CGPA eligibility (if user has CGPA field)
  if (eligibility.minCGPA && user.cgpa) {
    if (user.cgpa < eligibility.minCGPA) {
      return {
        eligible: false,
        message: `Minimum CGPA required: ${eligibility.minCGPA}`
      };
    }
  }

  return { eligible: true };
};

// Get user's registered events
const getUserRegisteredEvents = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const user = await User.findById(userId)
      .populate('registeredEvents.eventId', 'title eventDate venue eventType department')
      .select('registeredEvents');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Registered events retrieved successfully',
      registeredEvents: user.registeredEvents
    });
  } catch (error) {
    console.error('Get registered events error:', error);
    res.status(500).json({ message: 'Failed to retrieve registered events', error: error.message });
  }
};

// Cancel event registration
const cancelRegistration = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Find and remove registration
    const registrationIndex = user.registeredEvents.findIndex(
      reg => reg.eventId.toString() === eventId
    );

    if (registrationIndex === -1) {
      return res.status(400).json({ message: 'You are not registered for this event' });
    }

    // Remove registration
    user.registeredEvents.splice(registrationIndex, 1);
    await user.save();

    // Update event participant count
    event.currentParticipants = Math.max(0, event.currentParticipants - 1);
    await event.save();

    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    console.error('Cancel registration error:', error);
    res.status(500).json({ message: 'Failed to cancel registration', error: error.message });
  }
};

module.exports = {
  getAllEvents,
  getUpcomingEvents,
  getEventById,
  registerForEvent,
  getUserRegisteredEvents,
  cancelRegistration
};
