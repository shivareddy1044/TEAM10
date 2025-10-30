import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Event, Announcement, ApiResponse, PaginationResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly API_URL = 'http://localhost:3001/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Event Management
  createEvent(eventData: Partial<Event>): Observable<ApiResponse<Event>> {
    return this.http.post<ApiResponse<Event>>(`${this.API_URL}/admin/events`, eventData, {
      headers: this.getHeaders()
    });
  }

  getAllEventsForAdmin(params?: {
    status?: string;
    department?: string;
    page?: number;
    limit?: number;
  }): Observable<{ message: string; events: Event[]; pagination: any }> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params]) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }

    return this.http.get<{ message: string; events: Event[]; pagination: any }>(`${this.API_URL}/admin/events`, { 
      params: httpParams,
      headers: this.getHeaders()
    });
  }

  updateEvent(id: string, eventData: Partial<Event>): Observable<ApiResponse<Event>> {
    return this.http.put<ApiResponse<Event>>(`${this.API_URL}/admin/events/${id}`, eventData, {
      headers: this.getHeaders()
    });
  }

  getEventById(eventId: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/admin/events/${eventId}`, {
      headers: this.getHeaders()
    });
  }

  getEventRegistrations(eventId: string): Observable<{ message: string; event: any; registrations: any[] }> {
    return this.http.get<{ message: string; event: any; registrations: any[] }>(`${this.API_URL}/admin/events/${eventId}/registrations`, {
      headers: this.getHeaders()
    });
  }

  deleteEvent(eventId: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/admin/events/${eventId}`, {
      headers: this.getHeaders()
    });
  }

  toggleRegistration(id: string): Observable<ApiResponse<Event>> {
    return this.http.patch<ApiResponse<Event>>(`${this.API_URL}/admin/events/${id}/toggle-registration`, {}, {
      headers: this.getHeaders()
    });
  }

  // Announcement Management
  createAnnouncement(announcementData: Partial<Announcement>): Observable<ApiResponse<Announcement>> {
    return this.http.post<ApiResponse<Announcement>>(`${this.API_URL}/admin/announcements`, announcementData, {
      headers: this.getHeaders()
    });
  }

  getAllAnnouncements(params?: {
    page?: number;
    limit?: number;
  }): Observable<PaginationResponse<Announcement>> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params]) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }

    return this.http.get<PaginationResponse<Announcement>>(`${this.API_URL}/admin/announcements`, { 
      params: httpParams,
      headers: this.getHeaders()
    });
  }

  // QR Code Scanning
  scanQRCode(qrData: string): Observable<{ message: string; user: any; event: any; registration: any }> {
    return this.http.post<{ message: string; user: any; event: any; registration: any }>(`${this.API_URL}/admin/scan-qr`, { qrData }, {
      headers: this.getHeaders()
    });
  }

  // Dashboard Statistics
  getDashboardStats(): Observable<{ message: string; stats: any }> {
    return this.http.get<{ message: string; stats: any }>(`${this.API_URL}/admin/dashboard/stats`, {
      headers: this.getHeaders()
    });
  }

  // Utility methods
  getEventStatusOptions(): string[] {
    return ['draft', 'published', 'cancelled', 'completed'];
  }

  getEventTypeOptions(): string[] {
    return ['Workshop', 'Seminar', 'Conference', 'Competition', 'Cultural', 'Sports', 'Technical', 'Other'];
  }

  getDepartmentOptions(): string[] {
    return ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIML', 'DS', 'ALL'];
  }

  getYearOptions(): string[] {
    return ['1st Year', '2nd Year', '3rd Year', '4th Year'];
  }

  getBranchOptions(): string[] {
    return ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIML', 'DS'];
  }

  getPriorityOptions(): string[] {
    return ['low', 'medium', 'high', 'urgent'];
  }

  getTargetAudienceOptions(): string[] {
    return ['all', 'students', 'specific_year', 'specific_branch'];
  }

  // Format dates for forms
  formatDateForInput(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  }

  formatDateTimeForInput(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  }

  // Validate event data
  validateEventData(eventData: Partial<Event>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!eventData.title || eventData.title.trim().length < 5) {
      errors.push('Title must be at least 5 characters long');
    }

    if (!eventData.description || eventData.description.trim().length < 10) {
      errors.push('Description must be at least 10 characters long');
    }

    if (!eventData.department) {
      errors.push('Department is required');
    }

    if (!eventData.eventType) {
      errors.push('Event type is required');
    }

    if (!eventData.eventDate) {
      errors.push('Event date is required');
    }

    if (!eventData.eventTime) {
      errors.push('Event time is required');
    }

    if (!eventData.venue || eventData.venue.trim().length < 3) {
      errors.push('Venue must be at least 3 characters long');
    }

    if (!eventData.organizer || eventData.organizer.trim().length < 3) {
      errors.push('Organizer must be at least 3 characters long');
    }

    if (!eventData.contactEmail || !this.isValidEmail(eventData.contactEmail)) {
      errors.push('Valid contact email is required');
    }

    if (!eventData.contactPhone || eventData.contactPhone.trim().length < 10) {
      errors.push('Contact phone must be at least 10 characters long');
    }

    if (!eventData.maxParticipants || eventData.maxParticipants < 1) {
      errors.push('Maximum participants must be at least 1');
    }

    if (!eventData.registrationEndDate) {
      errors.push('Registration end date is required');
    }

    if (eventData.isPaid && (!eventData.registrationFee || eventData.registrationFee < 0)) {
      errors.push('Registration fee must be 0 or greater for paid events');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}