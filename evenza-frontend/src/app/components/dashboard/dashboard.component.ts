import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { EventService } from '../../services/event.service';
import { AuthService } from '../../services/auth.service';
import { User, RegisteredEvent } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <!-- Navigation Header -->
      <nav class="navbar">
        <div class="nav-brand">
          <h2>Evenza</h2>
        </div>
        <div class="nav-menu">
          <a routerLink="/home" class="nav-link">Home</a>
          <a routerLink="/events" class="nav-link">Events</a>
          <a routerLink="/dashboard" class="nav-link active">Dashboard</a>
          <a routerLink="/profile" class="nav-link">Profile</a>
          <a *ngIf="currentUser?.role === 'admin'" routerLink="/admin" class="nav-link">Admin</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Dashboard Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <h1>My Dashboard</h1>
          <p>Track your event registrations and activities</p>
        </div>
      </div>

      <!-- Dashboard Content -->
      <div class="dashboard-content">
        <!-- Stats Cards -->
        <div class="stats-section">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon">📅</div>
              <div class="stat-content">
                <h3>{{ totalRegistrations }}</h3>
                <p>Total Registrations</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">✅</div>
              <div class="stat-content">
                <h3>{{ confirmedRegistrations }}</h3>
                <p>Confirmed Events</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">⏳</div>
              <div class="stat-content">
                <h3>{{ pendingRegistrations }}</h3>
                <p>Pending Events</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">🎯</div>
              <div class="stat-content">
                <h3>{{ upcomingEvents }}</h3>
                <p>Upcoming Events</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Registered Events -->
        <div class="events-section">
          <div class="section-header">
            <h2>My Registered Events</h2>
            <a routerLink="/events" class="browse-events-btn">Browse More Events</a>
          </div>

          <div *ngIf="isLoading" class="loading">
            <div class="spinner"></div>
            <p>Loading your events...</p>
          </div>

          <div *ngIf="!isLoading && registeredEvents.length === 0" class="no-events">
            <div class="no-events-content">
              <h3>No events registered yet</h3>
              <p>Start exploring and register for exciting events happening around campus!</p>
              <a routerLink="/events" class="cta-btn">Browse Events</a>
            </div>
          </div>

          <div *ngIf="!isLoading && registeredEvents.length > 0" class="events-list">
            <div *ngFor="let registration of registeredEvents" class="event-card">
              <div class="event-header">
                <h3>{{ registration.eventId.title }}</h3>
                <span class="status-badge" [class]="'status-' + registration.status">
                  {{ registration.status | titlecase }}
                </span>
              </div>

              <div class="event-details">
                <div class="detail-item">
                  <i class="icon">📅</i>
                  <span>{{ formatEventDate(registration.eventId.eventDate) }} at {{ registration.eventId.eventTime }}</span>
                </div>
                <div class="detail-item">
                  <i class="icon">📍</i>
                  <span>{{ registration.eventId.venue }}</span>
                </div>
                <div class="detail-item">
                  <i class="icon">🏢</i>
                  <span>{{ registration.eventId.department }}</span>
                </div>
                <div class="detail-item">
                  <i class="icon">📝</i>
                  <span>Registered on {{ formatDate(registration.registrationDate) }}</span>
                </div>
              </div>

              <div class="event-footer">
                <div class="qr-section" *ngIf="registration.qrCode">
                  <button class="qr-btn" (click)="showQRCode(registration)">
                    <i class="icon">📱</i>
                    View QR Code
                  </button>
                </div>
                <div class="actions">
                  <a [routerLink]="['/events', registration.eventId._id]" class="view-btn">View Event</a>
                  <button 
                    class="cancel-btn" 
                    (click)="cancelRegistration(registration.eventId._id)"
                    *ngIf="registration.status === 'pending'"
                  >
                    Cancel Registration
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- QR Code Modal -->
      <div *ngIf="showQRModal" class="modal-overlay" (click)="closeQRModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Your QR Code</h3>
            <button class="close-btn" (click)="closeQRModal()">×</button>
          </div>
          <div class="modal-body">
            <div class="qr-code-container">
              <img [src]="selectedQRCode" alt="QR Code" class="qr-image">
              <p class="qr-instruction">Show this QR code at the event venue for verification</p>
            </div>
            <div class="qr-actions">
              <button class="download-btn" (click)="downloadQRCode()">Download QR Code</button>
              <button class="share-btn" (click)="shareQRCode()">Share QR Code</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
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

    .dashboard-header {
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

    .dashboard-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .stats-section {
      margin-bottom: 3rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .stat-icon {
      font-size: 2.5rem;
    }

    .stat-content h3 {
      margin: 0 0 0.5rem 0;
      font-size: 2rem;
      font-weight: 700;
      color: #333;
    }

    .stat-content p {
      margin: 0;
      color: #666;
      font-weight: 500;
    }

    .events-section {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .section-header h2 {
      margin: 0;
      color: #333;
      font-size: 1.8rem;
      font-weight: 600;
    }

    .browse-events-btn {
      background: #667eea;
      color: white;
      text-decoration: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .browse-events-btn:hover {
      background: #5a6fd8;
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

    .no-events-content h3 {
      color: #333;
      margin-bottom: 1rem;
    }

    .no-events-content p {
      color: #666;
      margin-bottom: 2rem;
    }

    .cta-btn {
      background: #667eea;
      color: white;
      text-decoration: none;
      padding: 1rem 2rem;
      border-radius: 8px;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .cta-btn:hover {
      background: #5a6fd8;
    }

    .events-list {
      display: flex;
      flex-direction: column;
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

    .status-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .status-pending {
      background: #fff3cd;
      color: #856404;
    }

    .status-confirmed {
      background: #d4edda;
      color: #155724;
    }

    .status-cancelled {
      background: #f8d7da;
      color: #721c24;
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

    .qr-btn {
      background: #28a745;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: background-color 0.3s ease;
    }

    .qr-btn:hover {
      background: #218838;
    }

    .actions {
      display: flex;
      gap: 1rem;
    }

    .view-btn {
      background: #667eea;
      color: white;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .view-btn:hover {
      background: #5a6fd8;
    }

    .cancel-btn {
      background: #dc3545;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .cancel-btn:hover {
      background: #c82333;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .modal-header h3 {
      margin: 0;
      color: #333;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #666;
    }

    .qr-code-container {
      text-align: center;
      margin-bottom: 1.5rem;
    }

    .qr-image {
      max-width: 200px;
      width: 100%;
      border: 1px solid #ddd;
      border-radius: 8px;
    }

    .qr-instruction {
      margin-top: 1rem;
      color: #666;
    }

    .qr-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }

    .download-btn,
    .share-btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .download-btn {
      background: #28a745;
      color: white;
    }

    .download-btn:hover {
      background: #218838;
    }

    .share-btn {
      background: #17a2b8;
      color: white;
    }

    .share-btn:hover {
      background: #138496;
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

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .section-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .event-footer {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .actions {
        justify-content: center;
      }

      .qr-actions {
        flex-direction: column;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  registeredEvents: RegisteredEvent[] = [];
  isLoading = false;
  showQRModal = false;
  selectedQRCode = '';

  // Stats
  totalRegistrations = 0;
  confirmedRegistrations = 0;
  pendingRegistrations = 0;
  upcomingEvents = 0;

  constructor(
    private eventService: EventService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadRegisteredEvents();
  }

  loadRegisteredEvents() {
    this.isLoading = true;
    this.eventService.getUserRegisteredEvents().subscribe({
      next: (response) => {
        this.registeredEvents = response.registeredEvents || [];
        this.calculateStats();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading registered events:', error);
        this.isLoading = false;
      }
    });
  }

  calculateStats() {
    this.totalRegistrations = this.registeredEvents.length;
    this.confirmedRegistrations = this.registeredEvents.filter(r => r.status === 'confirmed').length;
    this.pendingRegistrations = this.registeredEvents.filter(r => r.status === 'pending').length;
    
    const now = new Date();
    this.upcomingEvents = this.registeredEvents.filter(r => 
      new Date(r.eventId.eventDate) > now
    ).length;
  }

  formatEventDate(dateString: string): string {
    return this.eventService.formatEventDate(dateString);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  showQRCode(registration: RegisteredEvent) {
    this.selectedQRCode = registration.qrCode;
    this.showQRModal = true;
  }

  closeQRModal() {
    this.showQRModal = false;
    this.selectedQRCode = '';
  }

  downloadQRCode() {
    if (this.selectedQRCode) {
      const link = document.createElement('a');
      link.href = this.selectedQRCode;
      link.download = 'event-qr-code.png';
      link.click();
    }
  }

  shareQRCode() {
    if (navigator.share && this.selectedQRCode) {
      navigator.share({
        title: 'Event QR Code',
        text: 'My event registration QR code',
        url: this.selectedQRCode
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(this.selectedQRCode).then(() => {
        alert('QR Code URL copied to clipboard!');
      });
    }
  }

  cancelRegistration(eventId: string) {
    if (confirm('Are you sure you want to cancel this registration?')) {
      this.eventService.cancelRegistration(eventId).subscribe({
        next: () => {
          this.loadRegisteredEvents();
        },
        error: (error) => {
          console.error('Error cancelling registration:', error);
          alert('Failed to cancel registration. Please try again.');
        }
      });
    }
  }

  logout() {
    this.authService.logout();
  }
}
