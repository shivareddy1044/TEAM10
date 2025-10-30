export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  year: string;
  branch: string;
  section: string;
  role: 'student' | 'admin';
  isActive: boolean;
  registeredEvents: RegisteredEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface RegisteredEvent {
  eventId: Event;
  registrationDate: string;
  qrCode: string;
  transactionId?: string;
  proofImage?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface Event {
  _id: string;
  title: string;
  description: string;
  department: string;
  eventType: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  organizer: string;
  contactEmail: string;
  contactPhone: string;
  isPaid: boolean;
  registrationFee: number;
  paymentUPI?: string;
  paymentQRImage?: string;
  maxParticipants: number;
  currentParticipants: number;
  registrationOpen: boolean;
  registrationStartDate: string;
  registrationEndDate: string;
  eligibility: Eligibility;
  eventImage?: string;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  createdBy: User;
  createdAt: string;
  updatedAt: string;
  isRegistrationOpen?: boolean;
  isUpcoming?: boolean;
  date?: string; // Add this for backward compatibility
}

export interface Eligibility {
  years: string[];
  branches: string[];
  minCGPA?: number;
  otherRequirements?: string;
}

export interface Announcement {
  _id: string;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  targetAudience: 'all' | 'students' | 'specific_year' | 'specific_branch';
  targetYears?: string[];
  targetBranches?: string[];
  isActive: boolean;
  expiresAt: string;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
  isValid?: boolean;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  message: string;
  data?: T;
  error?: string;
}

export interface PaginationResponse<T> {
  message: string;
  events?: T[];
  announcements?: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalEvents?: number;
    totalAnnouncements?: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface RegistrationData {
  eventId: string;
  transactionId?: string;
  proofImage?: File;
}

export interface QRCodeData {
  registrationId: string;
  userId: string;
  eventId: string;
  fullName: string;
  email: string;
  eventTitle: string;
  eventDate: string;
  timestamp: string;
}
