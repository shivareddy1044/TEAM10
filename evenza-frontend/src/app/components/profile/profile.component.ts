import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="profile-container">
      <!-- Navigation Header -->
      <nav class="navbar">
        <div class="nav-brand">
          <h2>Evenza</h2>
        </div>
        <div class="nav-menu">
          <a routerLink="/home" class="nav-link">Home</a>
          <a routerLink="/events" class="nav-link">Events</a>
          <a routerLink="/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/profile" class="nav-link active">Profile</a>
          <a *ngIf="currentUser?.role === 'admin'" routerLink="/admin" class="nav-link">Admin</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Profile Header -->
      <div class="profile-header">
        <div class="header-content">
          <h1>My Profile</h1>
          <p>Manage your account information and settings</p>
        </div>
      </div>

      <!-- Profile Content -->
      <div class="profile-content">
        <div class="profile-card">
          <div class="profile-info">
            <div class="avatar">
              <span>{{ getInitials(currentUser?.fullName || '') }}</span>
            </div>
            <div class="user-details">
              <h2>{{ currentUser?.fullName }}</h2>
              <p>{{ currentUser?.email }}</p>
              <div class="user-meta">
                <span class="meta-item">{{ currentUser?.year }}</span>
                <span class="meta-item">{{ currentUser?.branch }}</span>
                <span class="meta-item">Section {{ currentUser?.section }}</span>
                <span class="role-badge" [class]="'role-' + currentUser?.role">
                  {{ currentUser?.role | titlecase }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Profile Form -->
        <div class="profile-form-card">
          <h3>Update Profile Information</h3>
          <form [formGroup]="profileForm" (ngSubmit)="updateProfile()">
            <div class="form-row">
              <div class="form-group">
                <label for="fullName">Full Name</label>
                <input
                  type="text"
                  id="fullName"
                  formControlName="fullName"
                  class="form-control"
                  [class.error]="profileForm.get('fullName')?.invalid && profileForm.get('fullName')?.touched"
                />
                <div *ngIf="profileForm.get('fullName')?.invalid && profileForm.get('fullName')?.touched" class="error-message">
                  <span *ngIf="profileForm.get('fullName')?.errors?.['required']">Full name is required</span>
                  <span *ngIf="profileForm.get('fullName')?.errors?.['minlength']">Name must be at least 2 characters</span>
                </div>
              </div>

              <div class="form-group">
                <label for="year">Academic Year</label>
                <select
                  id="year"
                  formControlName="year"
                  class="form-control"
                  [class.error]="profileForm.get('year')?.invalid && profileForm.get('year')?.touched"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
                <div *ngIf="profileForm.get('year')?.invalid && profileForm.get('year')?.touched" class="error-message">
                  <span *ngIf="profileForm.get('year')?.errors?.['required']">Academic year is required</span>
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="branch">Branch</label>
                <select
                  id="branch"
                  formControlName="branch"
                  class="form-control"
                  [class.error]="profileForm.get('branch')?.invalid && profileForm.get('branch')?.touched"
                >
                  <option value="CSE">Computer Science & Engineering</option>
                  <option value="ECE">Electronics & Communication Engineering</option>
                  <option value="EEE">Electrical & Electronics Engineering</option>
                  <option value="ME">Mechanical Engineering</option>
                  <option value="CE">Civil Engineering</option>
                  <option value="IT">Information Technology</option>
                  <option value="AIML">Artificial Intelligence & Machine Learning</option>
                  <option value="DS">Data Science</option>
                </select>
                <div *ngIf="profileForm.get('branch')?.invalid && profileForm.get('branch')?.touched" class="error-message">
                  <span *ngIf="profileForm.get('branch')?.errors?.['required']">Branch is required</span>
                </div>
              </div>

              <div class="form-group">
                <label for="section">Section</label>
                <input
                  type="text"
                  id="section"
                  formControlName="section"
                  class="form-control"
                  [class.error]="profileForm.get('section')?.invalid && profileForm.get('section')?.touched"
                />
                <div *ngIf="profileForm.get('section')?.invalid && profileForm.get('section')?.touched" class="error-message">
                  <span *ngIf="profileForm.get('section')?.errors?.['required']">Section is required</span>
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button
                type="submit"
                class="update-btn"
                [disabled]="profileForm.invalid || isUpdating"
              >
                <span *ngIf="isUpdating" class="spinner"></span>
                {{ isUpdating ? 'Updating...' : 'Update Profile' }}
              </button>
              <button type="button" class="cancel-btn" (click)="resetForm()">Reset</button>
            </div>
          </form>
        </div>

        <!-- Change Password Form -->
        <div class="password-form-card">
          <h3>Change Password</h3>
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
            <div class="form-group">
              <label for="currentPassword">Current Password</label>
              <input
                type="password"
                id="currentPassword"
                formControlName="currentPassword"
                class="form-control"
                [class.error]="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched"
              />
              <div *ngIf="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched" class="error-message">
                <span *ngIf="passwordForm.get('currentPassword')?.errors?.['required']">Current password is required</span>
              </div>
            </div>

            <div class="form-group">
              <label for="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                formControlName="newPassword"
                class="form-control"
                [class.error]="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched"
              />
              <div *ngIf="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched" class="error-message">
                <span *ngIf="passwordForm.get('newPassword')?.errors?.['required']">New password is required</span>
                <span *ngIf="passwordForm.get('newPassword')?.errors?.['minlength']">Password must be at least 6 characters</span>
              </div>
            </div>

            <div class="form-group">
              <label for="confirmPassword">Confirm New Password</label>
              <input
                type="password"
                id="confirmPassword"
                formControlName="confirmPassword"
                class="form-control"
                [class.error]="passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched"
              />
              <div *ngIf="passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched" class="error-message">
                <span *ngIf="passwordForm.get('confirmPassword')?.errors?.['required']">Please confirm your new password</span>
                <span *ngIf="passwordForm.get('confirmPassword')?.errors?.['mismatch']">Passwords do not match</span>
              </div>
            </div>

            <div class="form-actions">
              <button
                type="submit"
                class="change-password-btn"
                [disabled]="passwordForm.invalid || isChangingPassword"
              >
                <span *ngIf="isChangingPassword" class="spinner"></span>
                {{ isChangingPassword ? 'Changing...' : 'Change Password' }}
              </button>
              <button type="button" class="cancel-btn" (click)="resetPasswordForm()">Reset</button>
            </div>
          </form>
        </div>

        <!-- Success/Error Messages -->
        <div *ngIf="successMessage" class="success-message">
          {{ successMessage }}
        </div>

        <div *ngIf="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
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

    .profile-header {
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

    .profile-content {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
    }

    .profile-card,
    .profile-form-card,
    .password-form-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      margin-bottom: 2rem;
    }

    .profile-info {
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .avatar {
      width: 80px;
      height: 80px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 2rem;
      font-weight: bold;
    }

    .user-details h2 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .user-details p {
      margin: 0 0 1rem 0;
      color: #666;
      font-size: 1.1rem;
    }

    .user-meta {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .meta-item {
      background: #f8f9fa;
      color: #666;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .role-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .role-student {
      background: #d4edda;
      color: #155724;
    }

    .role-admin {
      background: #d1ecf1;
      color: #0c5460;
    }

    .profile-form-card h3,
    .password-form-card h3 {
      margin: 0 0 1.5rem 0;
      color: #333;
      font-size: 1.3rem;
      font-weight: 600;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .form-group {
      margin-bottom: 1rem;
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

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
    }

    .update-btn,
    .change-password-btn {
      background: #667eea;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: background-color 0.3s ease;
    }

    .update-btn:hover:not(:disabled),
    .change-password-btn:hover:not(:disabled) {
      background: #5a6fd8;
    }

    .update-btn:disabled,
    .change-password-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .cancel-btn {
      background: #6c757d;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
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

    .success-message {
      background: #d4edda;
      color: #155724;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      border: 1px solid #c3e6cb;
    }

    .error-message {
      background: #f8d7da;
      color: #721c24;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      border: 1px solid #f5c6cb;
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

      .profile-info {
        flex-direction: column;
        text-align: center;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }

      .profile-content {
        padding: 1rem;
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  profileForm: FormGroup;
  passwordForm: FormGroup;
  isUpdating = false;
  isChangingPassword = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService
  ) {
    this.profileForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      year: ['', [Validators.required]],
      branch: ['', [Validators.required]],
      section: ['', [Validators.required]]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadUserProfile();
  }

  loadUserProfile() {
    this.userService.getUserProfile().subscribe({
      next: (response) => {
        this.currentUser = response.user;
        this.profileForm.patchValue({
          fullName: this.currentUser?.fullName,
          year: this.currentUser?.year,
          branch: this.currentUser?.branch,
          section: this.currentUser?.section
        });
      },
      error: (error) => {
        console.error('Error loading user profile:', error);
        // Fallback to auth service data
        if (this.currentUser) {
          this.profileForm.patchValue({
            fullName: this.currentUser.fullName,
            year: this.currentUser.year,
            branch: this.currentUser.branch,
            section: this.currentUser.section
          });
        }
      }
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    
    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
      confirmPassword.setErrors({ mismatch: true });
    } else {
      confirmPassword?.setErrors(null);
    }
    
    return null;
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  updateProfile() {
    if (this.profileForm.valid) {
      this.isUpdating = true;
      this.clearMessages();

      this.userService.updateProfile(this.profileForm.value).subscribe({
        next: (response) => {
          this.isUpdating = false;
          this.successMessage = 'Profile updated successfully!';
          this.currentUser = response.data || null;
        },
        error: (error) => {
          this.isUpdating = false;
          this.errorMessage = error.error?.message || 'Failed to update profile. Please try again.';
        }
      });
    }
  }

  changePassword() {
    if (this.passwordForm.valid) {
      this.isChangingPassword = true;
      this.clearMessages();

      const { currentPassword, newPassword } = this.passwordForm.value;

      this.authService.changePassword({ currentPassword, newPassword }).subscribe({
        next: () => {
          this.isChangingPassword = false;
          this.successMessage = 'Password changed successfully!';
          this.resetPasswordForm();
        },
        error: (error) => {
          this.isChangingPassword = false;
          this.errorMessage = error.error?.message || 'Failed to change password. Please try again.';
        }
      });
    }
  }

  resetForm() {
    if (this.currentUser) {
      this.profileForm.patchValue({
        fullName: this.currentUser.fullName,
        year: this.currentUser.year,
        branch: this.currentUser.branch,
        section: this.currentUser.section
      });
    }
    this.clearMessages();
  }

  resetPasswordForm() {
    this.passwordForm.reset();
    this.clearMessages();
  }

  clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }

  logout() {
    this.authService.logout();
  }
}
