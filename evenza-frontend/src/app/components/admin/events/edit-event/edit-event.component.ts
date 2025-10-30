import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AdminService } from '../../../../services/admin.service';
import { EventService } from '../../../../services/event.service';
import { AuthService } from '../../../../services/auth.service';
import { Event, User } from '../../../../models';

@Component({
  selector: 'app-edit-event',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="edit-event-container">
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
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Edit Event Header -->
      <div class="edit-event-header">
        <div class="header-content">
          <h1>Edit Event</h1>
          <p>Update event details and settings</p>
        </div>
      </div>

      <!-- Edit Event Form -->
      <div class="edit-event-content">
        <div *ngIf="isLoading" class="loading">
          <div class="spinner"></div>
          <p>Loading event details...</p>
        </div>

        <div *ngIf="!isLoading && !event" class="error">
          <h3>Event not found</h3>
          <p>The event you're trying to edit doesn't exist or has been removed.</p>
          <a routerLink="/admin/events" class="back-btn">Back to Events</a>
        </div>

        <div *ngIf="!isLoading && event" class="form-card">
          <form [formGroup]="eventForm" (ngSubmit)="updateEvent()">
            <!-- Basic Information -->
            <div class="form-section">
              <h3>Basic Information</h3>
              
              <div class="form-group">
                <label for="title">Event Title *</label>
                <input
                  type="text"
                  id="title"
                  formControlName="title"
                  class="form-control"
                  [class.error]="eventForm.get('title')?.invalid && eventForm.get('title')?.touched"
                  placeholder="Enter event title"
                />
                <div *ngIf="eventForm.get('title')?.invalid && eventForm.get('title')?.touched" class="error-message">
                  <span *ngIf="eventForm.get('title')?.errors?.['required']">Event title is required</span>
                  <span *ngIf="eventForm.get('title')?.errors?.['minlength']">Title must be at least 5 characters</span>
                </div>
              </div>

              <div class="form-group">
                <label for="description">Event Description *</label>
                <textarea
                  id="description"
                  formControlName="description"
                  class="form-control"
                  [class.error]="eventForm.get('description')?.invalid && eventForm.get('description')?.touched"
                  placeholder="Enter event description"
                  rows="4"
                ></textarea>
                <div *ngIf="eventForm.get('description')?.invalid && eventForm.get('description')?.touched" class="error-message">
                  <span *ngIf="eventForm.get('description')?.errors?.['required']">Event description is required</span>
                  <span *ngIf="eventForm.get('description')?.errors?.['minlength']">Description must be at least 10 characters</span>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="department">Department *</label>
                  <select
                    id="department"
                    formControlName="department"
                    class="form-control"
                    [class.error]="eventForm.get('department')?.invalid && eventForm.get('department')?.touched"
                  >
                    <option value="">Select Department</option>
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
                  <div *ngIf="eventForm.get('department')?.invalid && eventForm.get('department')?.touched" class="error-message">
                    <span *ngIf="eventForm.get('department')?.errors?.['required']">Department is required</span>
                  </div>
                </div>

                <div class="form-group">
                  <label for="eventType">Event Type *</label>
                  <select
                    id="eventType"
                    formControlName="eventType"
                    class="form-control"
                    [class.error]="eventForm.get('eventType')?.invalid && eventForm.get('eventType')?.touched"
                  >
                    <option value="">Select Event Type</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Seminar">Seminar</option>
                    <option value="Conference">Conference</option>
                    <option value="Competition">Competition</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Sports">Sports</option>
                    <option value="Technical">Technical</option>
                    <option value="Other">Other</option>
                  </select>
                  <div *ngIf="eventForm.get('eventType')?.invalid && eventForm.get('eventType')?.touched" class="error-message">
                    <span *ngIf="eventForm.get('eventType')?.errors?.['required']">Event type is required</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Event Details -->
            <div class="form-section">
              <h3>Event Details</h3>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="eventDate">Event Date *</label>
                  <input
                    type="date"
                    id="eventDate"
                    formControlName="eventDate"
                    class="form-control"
                    [class.error]="eventForm.get('eventDate')?.invalid && eventForm.get('eventDate')?.touched"
                  />
                  <div *ngIf="eventForm.get('eventDate')?.invalid && eventForm.get('eventDate')?.touched" class="error-message">
                    <span *ngIf="eventForm.get('eventDate')?.errors?.['required']">Event date is required</span>
                  </div>
                </div>

                <div class="form-group">
                  <label for="eventTime">Event Time *</label>
                  <input
                    type="time"
                    id="eventTime"
                    formControlName="eventTime"
                    class="form-control"
                    [class.error]="eventForm.get('eventTime')?.invalid && eventForm.get('eventTime')?.touched"
                  />
                  <div *ngIf="eventForm.get('eventTime')?.invalid && eventForm.get('eventTime')?.touched" class="error-message">
                    <span *ngIf="eventForm.get('eventTime')?.errors?.['required']">Event time is required</span>
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label for="venue">Venue *</label>
                <input
                  type="text"
                  id="venue"
                  formControlName="venue"
                  class="form-control"
                  [class.error]="eventForm.get('venue')?.invalid && eventForm.get('venue')?.touched"
                  placeholder="Enter venue"
                />
                <div *ngIf="eventForm.get('venue')?.invalid && eventForm.get('venue')?.touched" class="error-message">
                  <span *ngIf="eventForm.get('venue')?.errors?.['required']">Venue is required</span>
                  <span *ngIf="eventForm.get('venue')?.errors?.['minlength']">Venue must be at least 3 characters</span>
                </div>
              </div>

              <div class="form-group">
                <label for="organizer">Organizer *</label>
                <input
                  type="text"
                  id="organizer"
                  formControlName="organizer"
                  class="form-control"
                  [class.error]="eventForm.get('organizer')?.invalid && eventForm.get('organizer')?.touched"
                  placeholder="Enter organizer name"
                />
                <div *ngIf="eventForm.get('organizer')?.invalid && eventForm.get('organizer')?.touched" class="error-message">
                  <span *ngIf="eventForm.get('organizer')?.errors?.['required']">Organizer is required</span>
                  <span *ngIf="eventForm.get('organizer')?.errors?.['minlength']">Organizer must be at least 3 characters</span>
                </div>
              </div>
            </div>

            <!-- Contact Information -->
            <div class="form-section">
              <h3>Contact Information</h3>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="contactEmail">Contact Email *</label>
                  <input
                    type="email"
                    id="contactEmail"
                    formControlName="contactEmail"
                    class="form-control"
                    [class.error]="eventForm.get('contactEmail')?.invalid && eventForm.get('contactEmail')?.touched"
                    placeholder="Enter contact email"
                  />
                  <div *ngIf="eventForm.get('contactEmail')?.invalid && eventForm.get('contactEmail')?.touched" class="error-message">
                    <span *ngIf="eventForm.get('contactEmail')?.errors?.['required']">Contact email is required</span>
                    <span *ngIf="eventForm.get('contactEmail')?.errors?.['email']">Please enter a valid email</span>
                  </div>
                </div>

                <div class="form-group">
                  <label for="contactPhone">Contact Phone *</label>
                  <input
                    type="tel"
                    id="contactPhone"
                    formControlName="contactPhone"
                    class="form-control"
                    [class.error]="eventForm.get('contactPhone')?.invalid && eventForm.get('contactPhone')?.touched"
                    placeholder="Enter contact phone"
                  />
                  <div *ngIf="eventForm.get('contactPhone')?.invalid && eventForm.get('contactPhone')?.touched" class="error-message">
                    <span *ngIf="eventForm.get('contactPhone')?.errors?.['required']">Contact phone is required</span>
                    <span *ngIf="eventForm.get('contactPhone')?.errors?.['minlength']">Phone must be at least 10 characters</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Registration Settings -->
            <div class="form-section">
              <h3>Registration Settings</h3>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="maxParticipants">Maximum Participants *</label>
                  <input
                    type="number"
                    id="maxParticipants"
                    formControlName="maxParticipants"
                    class="form-control"
                    [class.error]="eventForm.get('maxParticipants')?.invalid && eventForm.get('maxParticipants')?.touched"
                    min="1"
                    placeholder="Enter maximum participants"
                  />
                  <div *ngIf="eventForm.get('maxParticipants')?.invalid && eventForm.get('maxParticipants')?.touched" class="error-message">
                    <span *ngIf="eventForm.get('maxParticipants')?.errors?.['required']">Maximum participants is required</span>
                    <span *ngIf="eventForm.get('maxParticipants')?.errors?.['min']">Must be at least 1</span>
                  </div>
                </div>

                <div class="form-group">
                  <label for="registrationEndDate">Registration End Date *</label>
                  <input
                    type="date"
                    id="registrationEndDate"
                    formControlName="registrationEndDate"
                    class="form-control"
                    [class.error]="eventForm.get('registrationEndDate')?.invalid && eventForm.get('registrationEndDate')?.touched"
                  />
                  <div *ngIf="eventForm.get('registrationEndDate')?.invalid && eventForm.get('registrationEndDate')?.touched" class="error-message">
                    <span *ngIf="eventForm.get('registrationEndDate')?.errors?.['required']">Registration end date is required</span>
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="checkbox-label">
                  <input
                    type="checkbox"
                    formControlName="isPaid"
                    (change)="onPaidEventChange()"
                  />
                  <span class="checkmark"></span>
                  This is a paid event
                </label>
              </div>

              <div class="form-group" *ngIf="eventForm.get('isPaid')?.value">
                <label for="registrationFee">Registration Fee (₹)</label>
                <input
                  type="number"
                  id="registrationFee"
                  formControlName="registrationFee"
                  class="form-control"
                  min="0"
                  step="0.01"
                  placeholder="Enter registration fee"
                />
              </div>
              <div class="form-group" *ngIf="eventForm.get('isPaid')?.value">
                <label for="paymentUPI">Admin UPI ID</label>
                <input
                  type="text"
                  id="paymentUPI"
                  formControlName="paymentUPI"
                  class="form-control"
                  placeholder="e.g., evenza@upi"
                />
              </div>
              <div class="form-group" *ngIf="eventForm.get('isPaid')?.value">
                <label for="paymentQRImage">Payment QR Image URL</label>
                <input
                  type="url"
                  id="paymentQRImage"
                  formControlName="paymentQRImage"
                  class="form-control"
                  placeholder="https://.../qr.png"
                />
              </div>
            </div>

            <!-- Form Actions -->
            <div class="form-actions">
              <button
                type="submit"
                class="update-btn"
                [disabled]="eventForm.invalid || isUpdating"
              >
                <span *ngIf="isUpdating" class="spinner"></span>
                {{ isUpdating ? 'Updating Event...' : 'Update Event' }}
              </button>
              <button type="button" class="cancel-btn" (click)="goBack()">Cancel</button>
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
    .edit-event-container {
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

    .nav-link:hover {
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

    .edit-event-header {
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

    .edit-event-content {
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
    }

    .loading,
    .error {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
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

    .back-btn {
      background: #667eea;
      color: white;
      text-decoration: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .back-btn:hover {
      background: #5a6fd8;
    }

    .form-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .form-section {
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid #e1e5e9;
    }

    .form-section:last-of-type {
      border-bottom: none;
    }

    .form-section h3 {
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
      justify-content: flex-end;
      margin-top: 2rem;
    }

    .update-btn {
      background: #667eea;
      color: white;
      border: none;
      padding: 1rem 2rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: background-color 0.3s ease;
    }

    .update-btn:hover:not(:disabled) {
      background: #5a6fd8;
    }

    .update-btn:disabled {
      opacity: 0.7;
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

    .success-message {
      background: #d4edda;
      color: #155724;
      padding: 1rem;
      border-radius: 8px;
      margin-top: 1rem;
      border: 1px solid #c3e6cb;
    }

    .error-message {
      background: #f8d7da;
      color: #721c24;
      padding: 1rem;
      border-radius: 8px;
      margin-top: 1rem;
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

      .form-row {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }

      .edit-event-content {
        padding: 1rem;
      }
    }
  `]
})
export class EditEventComponent implements OnInit {
  event: Event | null = null;
  eventForm: FormGroup;
  isLoading = false;
  isUpdating = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private eventService: EventService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.eventForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      department: ['', [Validators.required]],
      eventType: ['', [Validators.required]],
      eventDate: ['', [Validators.required]],
      eventTime: ['', [Validators.required]],
      venue: ['', [Validators.required, Validators.minLength(3)]],
      organizer: ['', [Validators.required, Validators.minLength(3)]],
      contactEmail: ['', [Validators.required, Validators.email]],
      contactPhone: ['', [Validators.required, Validators.minLength(10)]],
      maxParticipants: ['', [Validators.required, Validators.min(1)]],
      registrationEndDate: ['', [Validators.required]],
      isPaid: [false],
      registrationFee: [0],
      paymentUPI: [''],
      paymentQRImage: ['']
    });
  }

  ngOnInit() {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (eventId) {
      this.loadEvent(eventId);
    }
  }

  loadEvent(eventId: string) {
    this.isLoading = true;
    this.eventService.getEventById(eventId).subscribe({
      next: (response) => {
        this.event = response.event;
        this.populateForm();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading event:', error);
        this.isLoading = false;
      }
    });
  }

  populateForm() {
    if (this.event) {
      this.eventForm.patchValue({
        title: this.event.title,
        description: this.event.description,
        department: this.event.department,
        eventType: this.event.eventType,
        eventDate: this.adminService.formatDateForInput(this.event.eventDate),
        eventTime: this.event.eventTime,
        venue: this.event.venue,
        organizer: this.event.organizer,
        contactEmail: this.event.contactEmail,
        contactPhone: this.event.contactPhone,
        maxParticipants: this.event.maxParticipants,
        registrationEndDate: this.adminService.formatDateForInput(this.event.registrationEndDate),
        isPaid: this.event.isPaid,
        registrationFee: this.event.registrationFee,
        paymentUPI: (this.event as any).paymentUPI || '',
        paymentQRImage: (this.event as any).paymentQRImage || ''
      });
    }
  }

  onPaidEventChange() {
    const isPaid = this.eventForm.get('isPaid')?.value;
    const registrationFee = this.eventForm.get('registrationFee');
    
    if (isPaid) {
      registrationFee?.setValidators([Validators.required, Validators.min(0)]);
    } else {
      registrationFee?.setValidators([]);
      registrationFee?.setValue(0);
    }
    
    registrationFee?.updateValueAndValidity();
  }

  updateEvent() {
    if (this.eventForm.valid && this.event) {
      this.isUpdating = true;
      this.clearMessages();

      const eventData = this.eventForm.value;

      this.adminService.updateEvent(this.event._id, eventData).subscribe({
        next: (response) => {
          this.isUpdating = false;
          this.successMessage = 'Event updated successfully!';
          setTimeout(() => {
            this.router.navigate(['/admin/events']);
          }, 2000);
        },
        error: (error) => {
          this.isUpdating = false;
          this.errorMessage = error.error?.message || 'Failed to update event. Please try again.';
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/admin/events']);
  }

  clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }

  logout() {
    this.authService.logout();
  }
}
