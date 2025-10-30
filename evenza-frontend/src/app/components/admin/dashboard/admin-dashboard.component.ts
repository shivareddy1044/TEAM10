import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../services/admin.service';
import { Event } from '../../../models';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  template: `
    <div class="admin-dashboard">
      <div class="dashboard-header">
        <h2>Admin Dashboard</h2>
        <div class="action-buttons">
          <button class="btn btn-primary" (click)="navigateToCreateEvent()">
            <i class="icon">+</i> Add New Event
          </button>
          <button class="btn btn-secondary" (click)="navigateToAnnouncements()">
            <i class="icon">📢</i> Manage Announcements
          </button>
          <button class="btn btn-secondary" (click)="navigateToScan()">
            <i class="icon">📱</i> QR Scanner
          </button>
        </div>
      </div>

      <div class="stats-grid" *ngIf="stats">
        <div class="stat-card">
          <h3>{{ stats.totalEvents || 0 }}</h3>
          <p>Total Events</p>
        </div>
        <div class="stat-card">
          <h3>{{ stats.activeEvents || 0 }}</h3>
          <p>Active Events</p>
        </div>
        <div class="stat-card">
          <h3>{{ stats.totalRegistrations || 0 }}</h3>
          <p>Total Registrations</p>
        </div>
        <div class="stat-card">
          <h3>{{ stats.totalUsers || 0 }}</h3>
          <p>Registered Users</p>
        </div>
      </div>

      <div class="events-section">
        <div class="section-header">
          <h3>All Events</h3>
          <div class="filters">
            <select [(ngModel)]="selectedStatus" (change)="filterEvents()">
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
            <select [(ngModel)]="selectedDepartment" (change)="filterEvents()">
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

        <div class="events-grid">
          <div class="event-card" *ngFor="let event of filteredEvents">
            <div class="event-header">
              <h4>{{ event.title }}</h4>
              <span class="status-badge" [class]="'status-' + event.status">
                {{ event.status | titlecase }}
              </span>
            </div>
            
            <div class="event-details">
              <p><strong>Date:</strong> {{ formatEventDate(event.eventDate) }}</p>
              <p><strong>Time:</strong> {{ event.eventTime }}</p>
              <p><strong>Venue:</strong> {{ event.venue }}</p>
              <p><strong>Department:</strong> {{ event.department }}</p>
              <p><strong>Type:</strong> {{ event.eventType }}</p>
              <p><strong>Participants:</strong> {{ event.currentParticipants }}/{{ event.maxParticipants }}</p>
              <p><strong>Registration:</strong> 
                <span [class]="event.registrationOpen ? 'open' : 'closed'">
                  {{ event.registrationOpen ? 'Open' : 'Closed' }}
                </span>
              </p>
            </div>

            <div class="event-actions">
              <button class="btn btn-sm btn-primary" (click)="navigateToEditEvent(event._id)">
                Edit
              </button>
              <button class="btn btn-sm btn-warning" (click)="toggleRegistration(event._id)">
                {{ event.registrationOpen ? 'Close Registration' : 'Open Registration' }}
              </button>
              <button class="btn btn-sm btn-danger" 
                      (click)="deleteEvent(event._id)" 
                      *ngIf="isPastEvent(event.eventDate)">
                Delete
              </button>
            </div>
          </div>
        </div>

        <div class="no-events" *ngIf="filteredEvents.length === 0">
          <p>No events found matching the current filters.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .action-buttons {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 0.5rem;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-primary:hover {
      background: #0056b3;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #545b62;
    }

    .btn-sm {
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
    }

    .btn-warning {
      background: #ffc107;
      color: #212529;
    }

    .btn-warning:hover {
      background: #e0a800;
    }

    .btn-danger {
      background: #dc3545;
      color: white;
    }

    .btn-danger:hover {
      background: #c82333;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      text-align: center;
    }

    .stat-card h3 {
      font-size: 2rem;
      margin: 0;
      color: #007bff;
    }

    .stat-card p {
      margin: 0.5rem 0 0 0;
      color: #666;
    }

    .events-section {
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #eee;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .filters {
      display: flex;
      gap: 1rem;
    }

    .filters select {
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 0.25rem;
    }

    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1rem;
      padding: 1.5rem;
    }

    .event-card {
      border: 1px solid #eee;
      border-radius: 0.5rem;
      padding: 1rem;
      transition: box-shadow 0.2s;
    }

    .event-card:hover {
      box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    }

    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .event-header h4 {
      margin: 0;
      color: #333;
    }

    .status-badge {
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .status-draft { background: #f8f9fa; color: #6c757d; }
    .status-published { background: #d4edda; color: #155724; }
    .status-cancelled { background: #f8d7da; color: #721c24; }
    .status-completed { background: #d1ecf1; color: #0c5460; }

    .event-details p {
      margin: 0.5rem 0;
      font-size: 0.9rem;
    }

    .event-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 1rem;
      flex-wrap: wrap;
    }

    .open { color: #28a745; font-weight: 500; }
    .closed { color: #dc3545; font-weight: 500; }

    .no-events {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .icon {
      font-size: 1rem;
    }

    @media (max-width: 768px) {
      .admin-dashboard {
        padding: 1rem;
      }
      
      .dashboard-header {
        flex-direction: column;
        align-items: stretch;
      }
      
      .action-buttons {
        justify-content: center;
      }
      
      .events-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
  imports: [CommonModule, FormsModule]
})
export class AdminDashboardComponent implements OnInit {
  events: Event[] = [];
  filteredEvents: Event[] = [];
  stats: any = null;
  selectedStatus = '';
  selectedDepartment = '';

  constructor(private adminService: AdminService, private router: Router) {}

  ngOnInit() {
    this.loadEvents();
    this.loadStats();
  }

  loadEvents() {
    this.adminService.getAllEventsForAdmin().subscribe({
      next: (res) => {
        this.events = res.events || [];
        this.filteredEvents = [...this.events];
      },
      error: (err) => {
        console.error('Failed to load events', err);
      }
    });
  }

  loadStats() {
    this.adminService.getDashboardStats().subscribe({
      next: (res) => {
        this.stats = res.stats;
      },
      error: (err) => {
        console.error('Failed to load stats', err);
      }
    });
  }

  filterEvents() {
    this.filteredEvents = this.events.filter(event => {
      const statusMatch = !this.selectedStatus || event.status === this.selectedStatus;
      const departmentMatch = !this.selectedDepartment || event.department === this.selectedDepartment;
      return statusMatch && departmentMatch;
    });
  }

  navigateToCreateEvent() {
    this.router.navigate(['/admin/events/create']);
  }

  navigateToEditEvent(eventId: string) {
    this.router.navigate(['/admin/events/edit', eventId]);
  }

  navigateToAnnouncements() {
    this.router.navigate(['/admin/announcements']);
  }

  navigateToScan() {
    this.router.navigate(['/admin/scan']);
  }

  deleteEvent(eventId: string) {
    if (confirm('Are you sure you want to delete this event?')) {
      this.adminService.deleteEvent(eventId).subscribe({
        next: () => {
          this.loadEvents();
          this.loadStats();
        },
        error: (err) => {
          console.error('Failed to delete event', err);
          alert('Failed to delete event');
        }
      });
    }
  }

  toggleRegistration(eventId: string) {
    this.adminService.toggleRegistration(eventId).subscribe({
      next: () => {
        this.loadEvents();
      },
      error: (err) => {
        console.error('Failed to toggle registration', err);
        alert('Failed to toggle registration');
      }
    });
  }

  formatEventDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  isPastEvent(date: string): boolean {
    return new Date(date) < new Date();
  }
}