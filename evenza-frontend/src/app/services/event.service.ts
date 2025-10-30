import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Event, Announcement, ApiResponse, PaginationResponse, RegistrationData } from '../models';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private readonly API_URL = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  private getFormDataHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Get all events with pagination and filters
  getAllEvents(params?: {
    department?: string;
    eventType?: string;
    page?: number;
    limit?: number;
  }): Observable<PaginationResponse<Event>> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params]) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }

    return this.http.get<PaginationResponse<Event>>(`${this.API_URL}/events`, { params: httpParams });
  }

  // Get upcoming events for home page
  getUpcomingEvents(): Observable<{ message: string; events: Event[] }> {
    return this.http.get<{ message: string; events: Event[] }>(`${this.API_URL}/events/upcoming`);
  }

  // Get single event by ID
  getEventById(id: string): Observable<{ message: string; event: Event }> {
    return this.http.get<{ message: string; event: Event }>(`${this.API_URL}/events/${id}`);
  }

  // Register for an event
  registerForEvent(eventId: string, registrationData: RegistrationData): Observable<ApiResponse<any>> {
    const formData = new FormData();
    
    if (registrationData.transactionId && registrationData.transactionId.trim().length > 0) {
      formData.append('transactionId', registrationData.transactionId.trim());
    }
    
    if (registrationData.proofImage) {
      formData.append('proofImage', registrationData.proofImage);
    }

    return this.http.post<ApiResponse<any>>(
      `${this.API_URL}/events/${eventId}/register`,
      formData,
      { headers: this.getFormDataHeaders() }
    );
  }

  // Get user's registered events
  getUserRegisteredEvents(): Observable<{ message: string; registeredEvents: any[] }> {
    return this.http.get<{ message: string; registeredEvents: any[] }>(`${this.API_URL}/events/user/registered`, {
      headers: this.getHeaders()
    });
  }

  // Cancel event registration
  cancelRegistration(eventId: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API_URL}/events/${eventId}/cancel`, {
      headers: this.getHeaders()
    });
  }

  // Get all announcements
  getAnnouncements(params?: {
    page?: number;
    limit?: number;
  }): Observable<{ message: string; announcements: Announcement[]; pagination: any }> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params]) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }

    return this.http.get<{ message: string; announcements: Announcement[]; pagination: any }>(`${this.API_URL}/users/announcements`, { 
      params: httpParams 
    });
  }

  // Check if user is eligible for an event
  checkEligibility(user: any, event: Event): { eligible: boolean; message?: string } {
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
  }

  // Format event date for display
  formatEventDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // Format event time for display
  formatEventTime(timeString: string): string {
    return timeString;
  }

  // Check if event registration is open
  isRegistrationOpen(event: Event): boolean {
    const now = new Date();
    const startDate = new Date(event.registrationStartDate);
    const endDate = new Date(event.registrationEndDate);
    
    return event.registrationOpen && 
           now >= startDate && 
           now <= endDate &&
           event.currentParticipants < event.maxParticipants;
  }

  // Check if event is upcoming
  isUpcoming(event: Event): boolean {
    return new Date(event.eventDate) > new Date();
  }

  // Get registration status text
  getRegistrationStatusText(event: Event): string {
    if (!event.registrationOpen) {
      return 'Registration Closed';
    }
    
    if (event.currentParticipants >= event.maxParticipants) {
      return 'Event Full';
    }
    
    const now = new Date();
    const endDate = new Date(event.registrationEndDate);
    
    if (now > endDate) {
      return 'Registration Expired';
    }
    
    return 'Registration Open';
  }
}
