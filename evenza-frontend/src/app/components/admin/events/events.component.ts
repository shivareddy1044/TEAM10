import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { AuthService } from '../../../services/auth.service';
import { Event, User } from '../../../models';

@Component({
  selector: 'app-admin-events',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="admin-events-container">
      <!-- Navigation Header -->
      <nav class="navbar">
        <div class="nav-brand">
          <h2>Evenza Admin</h2>
        </div>
        <div class="nav-menu">
          <a routerLink="/home" class="nav-link">Home</a>
          <a routerLink="/events" class="nav-link">Events</a>
          <a routerLink="/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/profile" class="nav-link">Profile</a>
          <a routerLink="/admin" class="nav-link">Admin</a>
          <a routerLink="/admin/events" class="nav-link active">Events</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Admin Events Header -->
      <div class="admin-events-header">
        <div class="header-content">
          <h1>Manage Events</h1>
          <p>Create, edit, and manage all events</p>
          <a routerLink="/admin/events/create" class="create-btn">Create New Event</a>
        </div>
      </div>

      <!-- Events Content -->
      <div class="events-content">
        <!-- Filters -->
        <div class="filters-section">
          <div class="filters">
            <div class="filter-group">
              <label for="status">Status:</label>
              <select id="status" [(ngModel)]="selectedStatus" (change)="applyFilters()">
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div class="filter-group">
              <label for="department">Department:</label>
              <select id="department" [(ngModel)]="selectedDepartment" (change)="applyFilters()">
                <option value="">All Departments</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
                <option value="ME">ME</option>
                <option value="CE">CE</option>
                <option value="IT">IT</option>
                <option value="AIML">AIML</option>
                <option value="DS">DS</option>
                <option value="ALL">ALL</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Events List -->
        <div class="events-list">
          <div *ngIf="isLoading" class="loading">
            <div class="spinner"></div>
            <p>Loading events...</p>
          </div>

          <div *ngIf="!isLoading && events.length === 0" class="no-events">
            <h3>No events found</h3>
            <p>Try adjusting your filters or create a new event.</p>
            <a routerLink="/admin/events/create" class="create-btn">Create Event</a>
          </div>

          <div *ngIf="!isLoading && events.length > 0" class="events-grid">
            <div *ngFor="let event of events" class="event-card">
              <div class="event-header">
                <h3>{{ event.title }}</h3>
                <div class="event-badges">
                  <span class="status-badge" [class]="'status-' + event.status">
                    {{ event.status | titlecase }}
                  </span>
                  <span class="department">{{ event.department }}</span>
                </div>
              </div>

              <div class="event-details">
                <p class="event-description">{{ event.description }}</p>
                <div class="event-meta">
                  <div class="meta-item">
                    <i class="icon">📅</i>
                    <span>{{ formatEventDate(event.eventDate) }}</span>
                  </div>
                  <div class="meta-item">
                    <i class="icon">👥</i>
                    <span>{{ event.currentParticipants }}/{{ event.maxParticipants }}</span>
                  </div>
                  <div class="meta-item">
                    <i class="icon">💰</i>
                    <span>{{ event.isPaid ? '₹' + event.registrationFee : 'Free' }}</span>
                  </div>
                </div>
              </div>

              <div class="event-actions">
                <div class="registration-status">
                  <span class="status-indicator" [class]="event.registrationOpen ? 'open' : 'closed'">
                    {{ event.registrationOpen ? 'Open' : 'Closed' }}
                  </span>
                </div>
                <div class="action-buttons">
                  <a [routerLink]="['/admin/events', event._id, 'registrations']" class="edit-btn">View Registrations</a>
                  <button class="toggle-btn" (click)="toggleRegistration(event._id)">
                    {{ event.registrationOpen ? 'Close' : 'Open' }}
                  </button>
                  <button class="delete-btn" (click)="deleteEvent(event._id)">Delete</button>
                </div>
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
    .admin-events-container {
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

    .admin-events-header {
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
      margin: 0 0 2rem 0;
      font-size: 1.2rem;
      opacity: 0.9;
    }

    .create-btn {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      text-decoration: none;
      padding: 1rem 2rem;
      border-radius: 8px;
      font-weight: 500;
      transition: background-color 0.3s ease;
      border: 2px solid rgba(255, 255, 255, 0.3);
    }

    .create-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .events-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .filters-section {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      margin-bottom: 2rem;
    }

    .filters {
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

    .events-list {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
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
    }

    .no-events h3 {
      color: #333;
      margin-bottom: 1rem;
    }

    .no-events p {
      color: #666;
      margin-bottom: 2rem;
    }

    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
    }

    .event-card {
      border: 1px solid #e1e5e9;
      border-radius: 12px;
      padding: 1.5rem;
      transition: box-shadow 0.3s ease;
    }

    .event-card:hover {
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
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
      flex-direction: column;
      align-items: flex-end;
    }

    .status-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .status-draft {
      background: #fff3cd;
      color: #856404;
    }

    .status-published {
      background: #d4edda;
      color: #155724;
    }

    .status-cancelled {
      background: #f8d7da;
      color: #721c24;
    }

    .status-completed {
      background: #d1ecf1;
      color: #0c5460;
    }

    .department {
      background: #f8f9fa;
      color: #666;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 500;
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

    .event-meta {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #666;
      font-size: 0.9rem;
    }

    .event-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 1rem;
      border-top: 1px solid #eee;
    }

    .status-indicator {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .status-indicator.open {
      background: #d4edda;
      color: #155724;
    }

    .status-indicator.closed {
      background: #f8d7da;
      color: #721c24;
    }

    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }

    .edit-btn,
    .toggle-btn,
    .delete-btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      font-size: 0.9rem;
      transition: background-color 0.3s ease;
    }

    .edit-btn {
      background: #667eea;
      color: white;
      text-decoration: none;
    }

    .edit-btn:hover {
      background: #5a6fd8;
    }

    .toggle-btn {
      background: #28a745;
      color: white;
    }

    .toggle-btn:hover {
      background: #218838;
    }

    .delete-btn {
      background: #dc3545;
      color: white;
    }

    .delete-btn:hover {
      background: #c82333;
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

      .events-grid {
        grid-template-columns: 1fr;
      }

      .event-actions {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .action-buttons {
        justify-content: center;
      }

      .events-content {
        padding: 1rem;
      }
    }
  `]
})
export class AdminEventsComponent implements OnInit {
  currentUser: User | null = null;
  events: Event[] = [];
  isLoading = false;
  selectedStatus = '';
  selectedDepartment = '';
  pagination: any = null;

  constructor(
    private adminService: AdminService,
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

    if (this.selectedStatus) {
      params.status = this.selectedStatus;
    }

    if (this.selectedDepartment) {
      params.department = this.selectedDepartment;
    }

    this.adminService.getAllEventsForAdmin(params).subscribe({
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
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  toggleRegistration(eventId: string) {
    this.adminService.toggleRegistration(eventId).subscribe({
      next: () => {
        this.loadEvents();
      },
      error: (error) => {
        console.error('Error toggling registration:', error);
        alert('Failed to toggle registration. Please try again.');
      }
    });
  }

  deleteEvent(eventId: string) {
    if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      this.adminService.deleteEvent(eventId).subscribe({
        next: () => {
          this.loadEvents();
        },
        error: (error) => {
          console.error('Error deleting event:', error);
          alert('Failed to delete event. Please try again.');
        }
      });
    }
  }

  logout() {
    this.authService.logout();
  }
}
