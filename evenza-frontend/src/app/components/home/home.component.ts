import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { EventService } from '../../services/event.service';
import { Event, Announcement, User } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="home-container">
      <!-- Navigation Header -->
      <nav class="navbar">
        <div class="nav-brand">
          <h2>Evenza</h2>
        </div>
        <div class="nav-menu">
          <a routerLink="/home" class="nav-link active">Home</a>
          <a routerLink="/events" class="nav-link">Events</a>
          <a routerLink="/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/profile" class="nav-link">Profile</a>
          <a *ngIf="currentUser?.role === 'admin'" routerLink="/admin" class="nav-link">Admin</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Welcome Section -->
      <div class="welcome-section">
        <div class="welcome-content">
          <h1>Welcome back, {{ currentUser?.fullName }}!</h1>
          <p>{{ currentUser?.year }} • {{ currentUser?.branch }} • Section {{ currentUser?.section }}</p>
        </div>
      </div>

      <!-- Main Content -->
      <div class="main-content">
        <!-- Upcoming Events Section -->
        <section class="events-section">
          <div class="section-header">
            <h2>Upcoming Events</h2>
            <a routerLink="/events" class="view-all-link">View All Events</a>
          </div>
          
          <div *ngIf="isLoadingEvents" class="loading">
            <div class="spinner"></div>
            <p>Loading events...</p>
          </div>

          <div *ngIf="!isLoadingEvents && upcomingEvents.length === 0" class="no-events">
            <p>No upcoming events at the moment.</p>
          </div>

          <div *ngIf="!isLoadingEvents && upcomingEvents.length > 0" class="events-grid">
            <div *ngFor="let event of upcomingEvents" class="event-card">
              <div class="event-header">
                <h3>{{ event.title }}</h3>
                <span class="event-type">{{ event.eventType }}</span>
              </div>
              <div class="event-details">
                <p class="event-date">
                  <i class="icon">📅</i>
                  {{ formatEventDate(event.eventDate) }} at {{ event.eventTime }}
                </p>
                <p class="event-venue">
                  <i class="icon">📍</i>
                  {{ event.venue }}
                </p>
                <p class="event-department">
                  <i class="icon">🏢</i>
                  {{ event.department }}
                </p>
              </div>
              <div class="event-footer">
                <div class="participants">
                  {{ event.currentParticipants }}/{{ event.maxParticipants }} participants
                </div>
                <a [routerLink]="['/events', event._id]" class="view-event-btn">View Details</a>
              </div>
            </div>
          </div>
        </section>

        <!-- Announcements Section -->
        <section class="announcements-section">
          <div class="section-header">
            <h2>Latest Announcements</h2>
          </div>
          
          <div *ngIf="isLoadingAnnouncements" class="loading">
            <div class="spinner"></div>
            <p>Loading announcements...</p>
          </div>

          <div *ngIf="!isLoadingAnnouncements && announcements.length === 0" class="no-announcements">
            <p>No announcements at the moment.</p>
          </div>

          <div *ngIf="!isLoadingAnnouncements && announcements.length > 0" class="announcements-list">
            <div *ngFor="let announcement of announcements" class="announcement-card" [class]="'priority-' + announcement.priority">
              <div class="announcement-header">
                <h3>{{ announcement.title }}</h3>
                <span class="priority-badge">{{ announcement.priority }}</span>
              </div>
              <p class="announcement-content">{{ announcement.content }}</p>
              <div class="announcement-footer">
                <span class="announcement-date">{{ formatDate(announcement.createdAt) }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- About Section -->
        <section class="about-section">
          <div class="about-content">
            <h2>About Evenza</h2>
            <p>
              Evenza is your comprehensive event management platform designed specifically for educational institutions. 
              Discover, register, and participate in various events happening across your campus.
            </p>
            <div class="features">
              <div class="feature">
                <h3>🎯 Easy Registration</h3>
                <p>Simple and quick event registration with instant QR code generation</p>
              </div>
              <div class="feature">
                <h3>📱 Mobile Friendly</h3>
                <p>Access all features on any device, anywhere, anytime</p>
              </div>
              <div class="feature">
                <h3>🔒 Secure</h3>
                <p>Your data is protected with industry-standard security measures</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .home-container {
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

    .welcome-section {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 3rem 2rem;
      text-align: center;
    }

    .welcome-content h1 {
      margin: 0 0 0.5rem 0;
      font-size: 2.5rem;
      font-weight: 600;
    }

    .welcome-content p {
      margin: 0;
      font-size: 1.2rem;
      opacity: 0.9;
    }

    .main-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .events-section,
    .announcements-section,
    .about-section {
      margin-bottom: 3rem;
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

    .view-all-link {
      color: #667eea;
      text-decoration: none;
      font-weight: 500;
    }

    .view-all-link:hover {
      text-decoration: underline;
    }

    .loading {
      text-align: center;
      padding: 2rem;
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

    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .event-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .event-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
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
      font-size: 1.2rem;
      font-weight: 600;
      flex: 1;
    }

    .event-type {
      background: #667eea;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .event-details p {
      margin: 0.5rem 0;
      color: #666;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .event-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #eee;
    }

    .participants {
      color: #666;
      font-size: 0.9rem;
    }

    .view-event-btn {
      background: #667eea;
      color: white;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      font-size: 0.9rem;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .view-event-btn:hover {
      background: #5a6fd8;
    }

    .announcements-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .announcement-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      border-left: 4px solid #ddd;
    }

    .announcement-card.priority-high {
      border-left-color: #e74c3c;
    }

    .announcement-card.priority-medium {
      border-left-color: #f39c12;
    }

    .announcement-card.priority-low {
      border-left-color: #27ae60;
    }

    .announcement-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .announcement-header h3 {
      margin: 0;
      color: #333;
      font-size: 1.1rem;
      font-weight: 600;
      flex: 1;
    }

    .priority-badge {
      background: #667eea;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
      text-transform: uppercase;
    }

    .announcement-content {
      color: #666;
      line-height: 1.6;
      margin-bottom: 1rem;
    }

    .announcement-date {
      color: #999;
      font-size: 0.9rem;
    }

    .about-content {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .about-content h2 {
      margin: 0 0 1rem 0;
      color: #333;
      font-size: 1.8rem;
      font-weight: 600;
    }

    .about-content p {
      color: #666;
      line-height: 1.6;
      margin-bottom: 2rem;
    }

    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }

    .feature h3 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .feature p {
      color: #666;
      margin: 0;
      line-height: 1.5;
    }

    .no-events,
    .no-announcements {
      text-align: center;
      padding: 2rem;
      color: #666;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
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

      .welcome-content h1 {
        font-size: 2rem;
      }

      .main-content {
        padding: 1rem;
      }

      .events-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  currentUser: User | null = null;
  upcomingEvents: Event[] = [];
  announcements: Announcement[] = [];
  isLoadingEvents = false;
  isLoadingAnnouncements = false;

  constructor(
    private authService: AuthService,
    private eventService: EventService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadUpcomingEvents();
    this.loadAnnouncements();
  }

  loadUpcomingEvents() {
    this.isLoadingEvents = true;
    this.eventService.getUpcomingEvents().subscribe({
      next: (response) => {
        this.upcomingEvents = response.events || [];
        this.isLoadingEvents = false;
      },
      error: (error) => {
        console.error('Error loading upcoming events:', error);
        this.isLoadingEvents = false;
      }
    });
  }

  loadAnnouncements() {
    this.isLoadingAnnouncements = true;
    this.eventService.getAnnouncements({ limit: 5 }).subscribe({
      next: (response) => {
        this.announcements = response.announcements || [];
        this.isLoadingAnnouncements = false;
      },
      error: (error) => {
        console.error('Error loading announcements:', error);
        this.isLoadingAnnouncements = false;
      }
    });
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

  logout() {
    this.authService.logout();
  }
}
