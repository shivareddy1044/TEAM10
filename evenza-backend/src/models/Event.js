const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [200, 'Event title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    trim: true,
    maxlength: [2000, 'Event description cannot exceed 2000 characters']
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIML', 'DS', 'ALL']
  },
  eventType: {
    type: String,
    required: [true, 'Event type is required'],
    enum: ['Workshop', 'Seminar', 'Conference', 'Competition', 'Cultural', 'Sports', 'Technical', 'Other']
  },
  eventDate: {
    type: Date,
    required: [true, 'Event date is required']
  },
  eventTime: {
    type: String,
    required: [true, 'Event time is required']
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    trim: true
  },
  organizer: {
    type: String,
    required: [true, 'Organizer is required'],
    trim: true
  },
  contactEmail: {
    type: String,
    required: [true, 'Contact email is required'],
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  contactPhone: {
    type: String,
    required: [true, 'Contact phone is required'],
    trim: true
  },
  isPaid: {
    type: Boolean,
    default: false
  },
  registrationFee: {
    type: Number,
    default: 0,
    min: [0, 'Registration fee cannot be negative']
  },
  paymentUPI: {
    type: String,
    trim: true,
    default: ''
  },
  paymentQRImage: {
    type: String,
    default: ''
  },
  maxParticipants: {
    type: Number,
    required: [true, 'Maximum participants is required'],
    min: [1, 'Maximum participants must be at least 1']
  },
  currentParticipants: {
    type: Number,
    default: 0,
    min: [0, 'Current participants cannot be negative']
  },
  registrationOpen: {
    type: Boolean,
    default: true
  },
  registrationStartDate: {
    type: Date,
    default: Date.now
  },
  registrationEndDate: {
    type: Date,
    required: [true, 'Registration end date is required']
  },
  eligibility: {
    years: [{
      type: String,
      enum: ['1st Year', '2nd Year', '3rd Year', '4th Year']
    }],
    branches: [{
      type: String,
      enum: ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIML', 'DS']
    }],
    minCGPA: {
      type: Number,
      min: 0,
      max: 10
    },
    otherRequirements: String
  },
  eventImage: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed'],
    default: 'draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt field before saving
eventSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for checking if registration is open
eventSchema.virtual('isRegistrationOpen').get(function() {
  const now = new Date();
  return this.registrationOpen && 
         now >= this.registrationStartDate && 
         now <= this.registrationEndDate &&
         this.currentParticipants < this.maxParticipants;
});

// Virtual for checking if event is upcoming
eventSchema.virtual('isUpcoming').get(function() {
  return this.eventDate > new Date();
});

// Ensure virtual fields are serialized
eventSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
