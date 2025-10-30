import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../services/event.service';
import { AuthService } from '../../services/auth.service';
import { Event, User } from '../../models';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="events-container">
      <!-- Navigation Header -->
      <nav class="navbar">
        <div class="nav-brand">
          <h2>Evenza</h2>
        </div>
        <div class="nav-menu">
          <a routerLink="/home" class="nav-link">Home</a>
          <a routerLink="/events" class="nav-link active">Events</a>
          <a routerLink="/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/profile" class="nav-link">Profile</a>
          <a *ngIf="currentUser?.role === 'admin'" routerLink="/admin" class="nav-link">Admin</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Events Header -->
      <div class="events-header">
        <div class="header-content">
          <h1>All Events</h1>
          <p>Discover and register for exciting events happening around campus</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-section">
        <div class="filters">
          <div class="filter-group">
            <label for="department">Department:</label>
            <select id="department" [(ngModel)]="selectedDepartment" (change)="applyFilters()">
              <option value="">All Departments</option>
              <option value="CSE">Computer Science & Engineering</option>
              <option value="ECE">Electronics & Communication Engineering</option>
              <option value="EEE">Electrical & Electronics Engineering</option>
              <option value="ME">Mechanical Engineering</option>
              <option value="CE">Civil Engineering</option>
              <option value="IT">Information Technology</option>
              <option value="AIML">Artificial Intelligence & Machine Learning</option>
              <option value="DS">Data Science</option>
              <option value="ALL">All Departments</option>
            </select>
          </div>

          <div class="filter-group">
            <label for="eventType">Event Type:</label>
            <select id="eventType" [(ngModel)]="selectedEventType" (change)="applyFilters()">
              <option value="">All Types</option>
              <option value="Workshop">Workshop</option>
              <option value="Seminar">Seminar</option>
              <option value="Conference">Conference</option>
              <option value="Competition">Competition</option>
              <option value="Cultural">Cultural</option>
              <option value="Sports">Sports</option>
              <option value="Technical">Technical</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Events List -->
      <div class="events-content">
        <div *ngIf="isLoading" class="loading">
          <div class="spinner"></div>
          <p>Loading events...</p>
        </div>

        <div *ngIf="!isLoading && events.length === 0" class="no-events">
          <h3>No events found</h3>
          <p>Try adjusting your filters or check back later for new events.</p>
        </div>

        <div *ngIf="!isLoading && events.length > 0" class="events-list">
          <div *ngFor="let event of events" class="event-card">
            <div class="event-image">
              <div class="placeholder-image">
                <span>{{ event.eventType.charAt(0) }}</span>
              </div>
            </div>
            
            <div class="event-content">
              <div class="event-header">
                <h3>{{ event.title }}</h3>
                <div class="event-badges">
                  <span class="event-type">{{ event.eventType }}</span>
                  <span class="department">{{ event.department }}</span>
                </div>
              </div>

              <p class="event-description">{{ event.description }}</p>

              <div class="event-details">
                <div class="detail-item">
                  <i class="icon">📅</i>
                  <span>{{ formatEventDate(event.eventDate) }} at {{ event.eventTime }}</span>
                </div>
                <div class="detail-item">
                  <i class="icon">📍</i>
                  <span>{{ event.venue }}</span>
                </div>
                <div class="detail-item">
                  <i class="icon">👥</i>
                  <span>{{ event.currentParticipants }}/{{ event.maxParticipants }} participants</span>
                </div>
                <div class="detail-item" *ngIf="event.isPaid">
                  <i class="icon">💰</i>
                  <span>₹{{ event.registrationFee }}</span>
                </div>
              </div>

              <div class="event-footer">
                <div class="registration-status" [class]="getRegistrationStatusClass(event)">
                  {{ getRegistrationStatusText(event) }}
                </div>
                <a [routerLink]="['/events', event._id]" class="view-btn">View Details</a>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div *ngIf="!isLoading && events.length > 0 && pagination" class="pagination">
          <button 
            (click)="loadPage(pagination.currentPage - 1)" 
            [disabled]="!pagination.hasPrev"
            class="page-btn"
          >
            Previous
          </button>
          
          <span class="page-info">
            Page {{ pagination.currentPage }} of {{ pagination.totalPages }}
          </span>
          
          <button 
            (click)="loadPage(pagination.currentPage + 1)" 
            [disabled]="!pagination.hasNext"
            class="page-btn"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .events-container {
      min-height: 100vh;
      background-color: #f8f9fa;
    }

    .navbar {
      background: white;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .nav-brand h2 {
      margin: 0;
      color: #667eea;
      font-weight: 700;
    }

    .nav-menu {
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .nav-link {
      text-decoration: none;
      color: #666;
      font-weight: 500;
      transition: color 0.3s ease;
    }

    .nav-link:hover,
    .nav-link.active {
      color: #667eea;
    }

    .logout-btn {
      background: #e74c3c;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .logout-btn:hover {
      background: #c0392b;
    }

    .events-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 3rem 2rem;
      text-align: center;
    }

    .header-content h1 {
      margin: 0 0 0.5rem 0;
      font-size: 2.5rem;
      font-weight: 600;
    }

    .header-content p {
      margin: 0;
      font-size: 1.2rem;
      opacity: 0.9;
    }

    .filters-section {
      background: white;
      padding: 2rem;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .filters {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      gap: 2rem;
      align-items: end;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .filter-group label {
      font-weight: 500;
      color: #333;
    }

    .filter-group select {
      padding: 0.75rem;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 1rem;
      background: white;
      min-width: 200px;
    }

    .filter-group select:focus {
      outline: none;
      border-color: #667eea;
    }

    .events-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .loading {
      text-align: center;
      padding: 3rem;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .no-events {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .no-events h3 {
      color: #333;
      margin-bottom: 1rem;
    }

    .no-events p {
      color: #666;
    }

    .events-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .event-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      overflow: hidden;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      display: flex;
    }

    .event-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }

    .event-image {
      width: 200px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .placeholder-image {
      color: white;
      font-size: 3rem;
      font-weight: bold;
    }

    .event-content {
      flex: 1;
      padding: 1.5rem;
    }

    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .event-header h3 {
      margin: 0;
      color: #333;
      font-size: 1.3rem;
      font-weight: 600;
      flex: 1;
    }

    .event-badges {
      display: flex;
      gap: 0.5rem;
    }

    .event-type,
    .department {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .event-type {
      background: #667eea;
      color: white;
    }

    .department {
      background: #f8f9fa;
      color: #666;
    }

    .event-description {
      color: #666;
      line-height: 1.6;
      margin-bottom: 1rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .event-details {
      margin-bottom: 1rem;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      color: #666;
    }

    .event-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 1rem;
      border-top: 1px solid #eee;
    }

    .registration-status {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .registration-status.open {
      background: #d4edda;
      color: #155724;
    }

    .registration-status.closed {
      background: #f8d7da;
      color: #721c24;
    }

    .registration-status.full {
      background: #fff3cd;
      color: #856404;
    }

    .view-btn {
      background: #667eea;
      color: white;
      text-decoration: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .view-btn:hover {
      background: #5a6fd8;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      margin-top: 2rem;
    }

    .page-btn {
      background: #667eea;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .page-btn:hover:not(:disabled) {
      background: #5a6fd8;
    }

    .page-btn:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .page-info {
      color: #666;
      font-weight: 500;
    }

    @media (max-width: 768px) {
      .navbar {
        padding: 1rem;
        flex-direction: column;
        gap: 1rem;
      }

      .nav-menu {
        gap: 1rem;
      }

      .filters {
        flex-direction: column;
        align-items: stretch;
      }

      .filter-group select {
        min-width: auto;
      }

      .event-card {
        flex-direction: column;
      }

      .event-image {
        width: 100%;
        height: 150px;
      }

      .events-content {
        padding: 1rem;
      }
    }
  `]
})
export class EventsComponent implements OnInit {
  currentUser: User | null = null;
  events: Event[] = [];
  isLoading = false;
  selectedDepartment = '';
  selectedEventType = '';
  pagination: any = null;

  constructor(
    private eventService: EventService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadEvents();
  }

  loadEvents(page = 1) {
    this.isLoading = true;
    
    const params: any = {
      page,
      limit: 10
    };

    if (this.selectedDepartment) {
      params.department = this.selectedDepartment;
    }

    if (this.selectedEventType) {
      params.eventType = this.selectedEventType;
    }

    this.eventService.getAllEvents(params).subscribe({
      next: (response) => {
        this.events = response.events || [];
        this.pagination = response.pagination;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading events:', error);
        this.isLoading = false;
      }
    });
  }

  applyFilters() {
    this.loadEvents(1);
  }

  loadPage(page: number) {
    this.loadEvents(page);
  }

  formatEventDate(dateString: string): string {
    return this.eventService.formatEventDate(dateString);
  }

  getRegistrationStatusText(event: Event): string {
    return this.eventService.getRegistrationStatusText(event);
  }

  getRegistrationStatusClass(event: Event): string {
    if (!event.registrationOpen) {
      return 'closed';
    }
    
    if (event.currentParticipants >= event.maxParticipants) {
      return 'full';
    }
    
    const now = new Date();
    const endDate = new Date(event.registrationEndDate);
    
    if (now > endDate) {
      return 'closed';
    }
    
    return 'open';
  }

  logout() {
    this.authService.logout();
  }
}
