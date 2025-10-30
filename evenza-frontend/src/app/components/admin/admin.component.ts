import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="admin-container">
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
          <a routerLink="/admin" class="nav-link active">Admin</a>
          <a routerLink="/admin/dashboard" class="nav-link">Admin Dashboard</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Admin Header -->
      <div class="admin-header">
        <div class="header-content">
          <h1>Admin Dashboard</h1>
          <p>Manage events, announcements, and system settings</p>
        </div>
      </div>

      <!-- Admin Content -->
      <div class="admin-content">
        <!-- Stats Cards -->
        <div class="stats-section">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon">📅</div>
              <div class="stat-content">
                <h3>{{ stats?.totalEvents || 0 }}</h3>
                <p>Total Events</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">✅</div>
              <div class="stat-content">
                <h3>{{ stats?.publishedEvents || 0 }}</h3>
                <p>Published Events</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">👥</div>
              <div class="stat-content">
                <h3>{{ stats?.totalUsers || 0 }}</h3>
                <p>Total Users</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">📝</div>
              <div class="stat-content">
                <h3>{{ stats?.totalRegistrations || 0 }}</h3>
                <p>Total Registrations</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="actions-section">
          <h2>Quick Actions</h2>
          <div class="actions-grid">
            <a routerLink="/admin/events/create" class="action-card">
              <div class="action-icon">➕</div>
              <h3>Create Event</h3>
              <p>Add a new event to the platform</p>
            </a>
            <a routerLink="/admin/events" class="action-card">
              <div class="action-icon">📅</div>
              <h3>Manage Events</h3>
              <p>View, edit, and manage all events</p>
            </a>
            <a routerLink="/admin/announcements" class="action-card">
              <div class="action-icon">📢</div>
              <h3>Announcements</h3>
              <p>Create and manage announcements</p>
            </a>
            <a routerLink="/admin/scan" class="action-card">
              <div class="action-icon">📱</div>
              <h3>QR Scanner</h3>
              <p>Scan QR codes for event verification</p>
            </a>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="activity-section">
          <h2>Recent Activity</h2>
          <div class="activity-list">
            <div *ngIf="isLoading" class="loading">
              <div class="spinner"></div>
              <p>Loading recent activity...</p>
            </div>
            
            <div *ngIf="!isLoading && recentEvents.length === 0" class="no-activity">
              <p>No recent activity to display.</p>
            </div>

            <div *ngIf="!isLoading && recentEvents.length > 0" class="activity-items">
              <div *ngFor="let event of recentEvents" class="activity-item">
                <div class="activity-icon">📅</div>
                <div class="activity-content">
                  <h4>{{ event.title }}</h4>
                  <p>{{ event.description }}</p>
                  <div class="activity-meta">
                    <span class="meta-item">{{ event.department }}</span>
                    <span class="meta-item">{{ event.eventType }}</span>
                    <span class="meta-item">{{ formatDate(event.createdAt) }}</span>
                  </div>
                </div>
                <div class="activity-status">
                  <span class="status-badge" [class]="'status-' + event.status">
                    {{ event.status | titlecase }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-container {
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

    .admin-header {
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

    .admin-content {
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

    .actions-section {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      margin-bottom: 3rem;
    }

    .actions-section h2 {
      margin: 0 0 2rem 0;
      color: #333;
      font-size: 1.8rem;
      font-weight: 600;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }

    .action-card {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 2rem;
      text-decoration: none;
      color: inherit;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      border: 2px solid transparent;
    }

    .action-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
      border-color: #667eea;
    }

    .action-icon {
      font-size: 2.5rem;
      margin-bottom: 1rem;
    }

    .action-card h3 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.2rem;
      font-weight: 600;
    }

    .action-card p {
      margin: 0;
      color: #666;
      line-height: 1.5;
    }

    .activity-section {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .activity-section h2 {
      margin: 0 0 2rem 0;
      color: #333;
      font-size: 1.8rem;
      font-weight: 600;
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

    .no-activity {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .activity-items {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .activity-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      border: 1px solid #e1e5e9;
      border-radius: 8px;
      transition: box-shadow 0.3s ease;
    }

    .activity-item:hover {
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .activity-icon {
      font-size: 1.5rem;
    }

    .activity-content {
      flex: 1;
    }

    .activity-content h4 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .activity-content p {
      margin: 0 0 0.5rem 0;
      color: #666;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .activity-meta {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .meta-item {
      background: #f8f9fa;
      color: #666;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .activity-status {
      display: flex;
      align-items: center;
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

    @media (max-width: 768px) {
      .navbar {
        padding: 1rem;
        flex-direction: column;
        gap: 1rem;
      }

      .nav-menu {
        gap: 1rem;
      }

      .stats-grid,
      .actions-grid {
        grid-template-columns: 1fr;
      }

      .activity-item {
        flex-direction: column;
        align-items: flex-start;
      }

      .activity-meta {
        justify-content: flex-start;
      }

      .admin-content {
        padding: 1rem;
      }
    }
  `]
})
export class AdminComponent implements OnInit {
  currentUser: User | null = null;
  stats: any = null;
  recentEvents: any[] = [];
  isLoading = false;

  constructor(
    private adminService: AdminService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardStats();
    this.loadRecentEvents();
  }

  loadDashboardStats() {
    this.adminService.getDashboardStats().subscribe({
      next: (response) => {
        this.stats = response.stats;
      },
      error: (error) => {
        console.error('Error loading dashboard stats:', error);
      }
    });
  }

  loadRecentEvents() {
    this.isLoading = true;
    this.adminService.getAllEventsForAdmin({ limit: 5 }).subscribe({
      next: (response) => {
        this.recentEvents = response.events || [];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading recent events:', error);
        this.isLoading = false;
      }
    });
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
