import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../../services/admin.service';
import { AuthService } from '../../../services/auth.service';
import { Announcement, User } from '../../../models';

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="announcements-container">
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
          <a routerLink="/admin/events" class="nav-link">Events</a>
          <a routerLink="/admin/announcements" class="nav-link active">Announcements</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Announcements Header -->
      <div class="announcements-header">
        <div class="header-content">
          <h1>Manage Announcements</h1>
          <p>Create and manage system announcements</p>
          <button class="create-btn" (click)="showCreateForm = !showCreateForm">
            {{ showCreateForm ? 'Cancel' : 'Create Announcement' }}
          </button>
        </div>
      </div>

      <!-- Create Announcement Form -->
      <div *ngIf="showCreateForm" class="create-form-section">
        <div class="form-card">
          <h3>Create New Announcement</h3>
          <form [formGroup]="announcementForm" (ngSubmit)="createAnnouncement()">
            <div class="form-group">
              <label for="title">Announcement Title *</label>
              <input
                type="text"
                id="title"
                formControlName="title"
                class="form-control"
                [class.error]="announcementForm.get('title')?.invalid && announcementForm.get('title')?.touched"
                placeholder="Enter announcement title"
              />
              <div *ngIf="announcementForm.get('title')?.invalid && announcementForm.get('title')?.touched" class="error-message">
                <span *ngIf="announcementForm.get('title')?.errors?.['required']">Title is required</span>
                <span *ngIf="announcementForm.get('title')?.errors?.['minlength']">Title must be at least 5 characters</span>
              </div>
            </div>

            <div class="form-group">
              <label for="content">Announcement Content *</label>
              <textarea
                id="content"
                formControlName="content"
                class="form-control"
                [class.error]="announcementForm.get('content')?.invalid && announcementForm.get('content')?.touched"
                placeholder="Enter announcement content"
                rows="4"
              ></textarea>
              <div *ngIf="announcementForm.get('content')?.invalid && announcementForm.get('content')?.touched" class="error-message">
                <span *ngIf="announcementForm.get('content')?.errors?.['required']">Content is required</span>
                <span *ngIf="announcementForm.get('content')?.errors?.['minlength']">Content must be at least 10 characters</span>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="priority">Priority</label>
                <select
                  id="priority"
                  formControlName="priority"
                  class="form-control"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div class="form-group">
                <label for="targetAudience">Target Audience</label>
                <select
                  id="targetAudience"
                  formControlName="targetAudience"
                  class="form-control"
                  (change)="onTargetAudienceChange()"
                >
                  <option value="all">All Users</option>
                  <option value="students">Students Only</option>
                  <option value="specific_year">Specific Year</option>
                  <option value="specific_branch">Specific Branch</option>
                </select>
              </div>
            </div>

            <div class="form-group" *ngIf="announcementForm.get('targetAudience')?.value === 'specific_year'">
              <label>Target Years</label>
              <div class="checkbox-group">
                <label class="checkbox-label" *ngFor="let year of yearOptions">
                  <input
                    type="checkbox"
                    [value]="year"
                    (change)="onYearSelectionChange($event)"
                  />
                  <span class="checkmark"></span>
                  {{ year }}
                </label>
              </div>
            </div>

            <div class="form-group" *ngIf="announcementForm.get('targetAudience')?.value === 'specific_branch'">
              <label>Target Branches</label>
              <div class="checkbox-group">
                <label class="checkbox-label" *ngFor="let branch of branchOptions">
                  <input
                    type="checkbox"
                    [value]="branch"
                    (change)="onBranchSelectionChange($event)"
                  />
                  <span class="checkmark"></span>
                  {{ branch }}
                </label>
              </div>
            </div>

            <div class="form-actions">
              <button
                type="submit"
                  class="submit-btn"
                [disabled]="announcementForm.invalid || isCreating"
              >
                <span *ngIf="isCreating" class="spinner"></span>
                  {{ isCreating ? 'Creating...' : 'Create Announcement' }}
              </button>
              <button type="button" class="cancel-btn" (click)="cancelCreate()">Cancel</button>
            </div>
            <p class="form-help" *ngIf="announcementForm.invalid">* Please fill in all required fields to create the announcement</p>
          </form>
        </div>
      </div>

      <!-- Announcements List -->
      <div class="announcements-content">
        <div class="announcements-list">
          <div *ngIf="isLoading" class="loading">
            <div class="spinner"></div>
            <p>Loading announcements...</p>
          </div>

          <div *ngIf="!isLoading && announcements.length === 0" class="no-announcements">
            <h3>No announcements found</h3>
            <p>Create your first announcement to get started.</p>
          </div>

          <div *ngIf="!isLoading && announcements.length > 0" class="announcements-grid">
            <div *ngFor="let announcement of announcements" class="announcement-card" [class]="'priority-' + announcement.priority">
              <div class="announcement-header">
                <h3>{{ announcement.title }}</h3>
                <div class="announcement-badges">
                  <span class="priority-badge">{{ announcement.priority | titlecase }}</span>
                  <span class="audience-badge">{{ announcement.targetAudience | titlecase }}</span>
                </div>
              </div>

              <div class="announcement-content">
                <p>{{ announcement.content }}</p>
              </div>

              <div class="announcement-meta">
                <div class="meta-item">
                  <i class="icon">👤</i>
                  <span>{{ announcement.createdBy.fullName }}</span>
                </div>
                <div class="meta-item">
                  <i class="icon">📅</i>
                  <span>{{ formatDate(announcement.createdAt) }}</span>
                </div>
                <div class="meta-item">
                  <i class="icon">⏰</i>
                  <span>Expires: {{ formatDate(announcement.expiresAt) }}</span>
                </div>
              </div>

              <div class="announcement-footer">
                <div class="status-indicator" [class]="announcement.isActive ? 'active' : 'inactive'">
                  {{ announcement.isActive ? 'Active' : 'Inactive' }}
                </div>
                <div class="announcement-actions">
                  <button class="toggle-btn" (click)="toggleAnnouncement(announcement._id)">
                    {{ announcement.isActive ? 'Deactivate' : 'Activate' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Success/Error Messages -->
      <div *ngIf="successMessage" class="success-message">
        {{ successMessage }}
      </div>

      <div *ngIf="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
    </div>
  `,
  styles: [`
    .announcements-container {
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

    .announcements-header {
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
      border: none;
      padding: 1rem 2rem;
      border-radius: 8px;
      font-weight: 500;
      transition: background-color 0.3s ease;
      border: 2px solid rgba(255, 255, 255, 0.3);
      cursor: pointer;
    }

    .create-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .create-form-section {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
    }

    .form-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      margin-bottom: 2rem;
    }

    .form-card h3 {
      margin: 0 0 1.5rem 0;
      color: #333;
      font-size: 1.3rem;
      font-weight: 600;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      color: #333;
      font-weight: 500;
    }

    .form-control {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
    }

    .form-control.error {
      border-color: #e74c3c;
    }

    .error-message {
      color: #e74c3c;
      font-size: 0.9rem;
      margin-top: 0.25rem;
    }

    .checkbox-group {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 0.5rem;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      font-weight: 500;
    }

    .checkbox-label input[type="checkbox"] {
      width: 18px;
      height: 18px;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
        justify-content: center;
      margin-top: 2rem;
    }

      .submit-btn {
        background: #667eea;
        color: white;
        border: none;
        padding: 1rem 2rem;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 500;
        transition: background-color 0.3s ease;
        min-width: 200px;
      }

      .submit-btn:hover {
        background: #5a67d8;
      }

      .submit-btn:disabled {
        background: #a0aec0;
        cursor: not-allowed;
      }
    .cancel-btn {
      background: #6c757d;
      color: white;
      border: none;
      padding: 1rem 2rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .cancel-btn:hover {
      background: #5a6268;
    }

    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid transparent;
      border-top: 2px solid white;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .announcements-content {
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

    .no-announcements {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .no-announcements h3 {
      color: #333;
      margin-bottom: 1rem;
    }

    .no-announcements p {
      color: #666;
    }

    .announcements-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
    }

    .announcement-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      border-left: 4px solid #ddd;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .announcement-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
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

    .announcement-card.priority-urgent {
      border-left-color: #8e44ad;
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
      font-size: 1.2rem;
      font-weight: 600;
      flex: 1;
    }

    .announcement-badges {
      display: flex;
      gap: 0.5rem;
      flex-direction: column;
      align-items: flex-end;
    }

    .priority-badge,
    .audience-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .priority-badge {
      background: #667eea;
      color: white;
    }

    .audience-badge {
      background: #f8f9fa;
      color: #666;
    }

    .announcement-content {
      margin-bottom: 1rem;
    }

    .announcement-content p {
      color: #666;
      line-height: 1.6;
      margin: 0;
    }

    .announcement-meta {
      margin-bottom: 1rem;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      color: #666;
      font-size: 0.9rem;
    }

    .announcement-footer {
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

    .status-indicator.active {
      background: #d4edda;
      color: #155724;
    }

    .status-indicator.inactive {
      background: #f8d7da;
      color: #721c24;
    }

    .toggle-btn {
      background: #17a2b8;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .toggle-btn:hover {
      background: #138496;
    }

    .success-message {
      position: fixed;
      top: 20px;
      right: 20px;
      background: #d4edda;
      color: #155724;
      padding: 1rem 2rem;
      border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      z-index: 1000;
    }

    .error-message {
      position: fixed;
      top: 20px;
      right: 20px;
      background: #f8d7da;
      color: #721c24;
      padding: 1rem 2rem;
      border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      z-index: 1000;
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

      .form-row {
        grid-template-columns: 1fr;
      }

      .announcements-grid {
        grid-template-columns: 1fr;
      }

      .announcement-footer {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .announcements-content {
        padding: 1rem;
      }
    }
  `]
})
export class AnnouncementsComponent implements OnInit {
  currentUser: User | null = null;
  announcements: Announcement[] = [];
  isLoading = false;
  isCreating = false;
  showCreateForm = false;
  successMessage = '';
  errorMessage = '';
  yearOptions = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
  branchOptions = ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT', 'AIML', 'DS'];
  selectedYears: string[] = [];
  selectedBranches: string[] = [];

  announcementForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private authService: AuthService
  ) {
    this.announcementForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      content: ['', [Validators.required, Validators.minLength(10)]],
      priority: ['medium'],
      targetAudience: ['all']
    });
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadAnnouncements();
  }

  loadAnnouncements() {
    this.isLoading = true;
    this.adminService.getAllAnnouncements({ limit: 20 }).subscribe({
      next: (response) => {
        this.announcements = response.announcements || [];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading announcements:', error);
        this.isLoading = false;
      }
    });
  }

  onTargetAudienceChange() {
    this.selectedYears = [];
    this.selectedBranches = [];
  }

  onYearSelectionChange(event: any) {
    const year = event.target.value;
    if (event.target.checked) {
      this.selectedYears.push(year);
    } else {
      this.selectedYears = this.selectedYears.filter(y => y !== year);
    }
  }

  onBranchSelectionChange(event: any) {
    const branch = event.target.value;
    if (event.target.checked) {
      this.selectedBranches.push(branch);
    } else {
      this.selectedBranches = this.selectedBranches.filter(b => b !== branch);
    }
  }

  createAnnouncement() {
    if (this.announcementForm.valid) {
      this.isCreating = true;
      this.clearMessages();

      const announcementData = {
        ...this.announcementForm.value,
        targetYears: this.selectedYears,
        targetBranches: this.selectedBranches
      };

      this.adminService.createAnnouncement(announcementData).subscribe({
        next: (response) => {
          this.isCreating = false;
          this.successMessage = 'Announcement created successfully!';
          this.announcementForm.reset();
          this.selectedYears = [];
          this.selectedBranches = [];
          this.showCreateForm = false;
          this.loadAnnouncements();
        },
        error: (error) => {
          this.isCreating = false;
          this.errorMessage = error.error?.message || 'Failed to create announcement. Please try again.';
        }
      });
    }
  }

  toggleAnnouncement(announcementId: string) {
    // This would require a backend endpoint to toggle announcement status
    console.log('Toggle announcement:', announcementId);
  }

  cancelCreate() {
    this.showCreateForm = false;
    this.announcementForm.reset();
    this.selectedYears = [];
    this.selectedBranches = [];
    this.clearMessages();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }

  logout() {
    this.authService.logout();
  }
}
