import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { EventService } from '../../../services/event.service';
import { AuthService } from '../../../services/auth.service';
import { Event, User } from '../../../models';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="event-detail-container">
      <!-- Navigation Header -->
      <nav class="navbar">
        <div class="nav-brand">
          <h2>Evenza</h2>
        </div>
        <div class="nav-menu">
          <a routerLink="/home" class="nav-link">Home</a>
          <a routerLink="/events" class="nav-link">Events</a>
          <a routerLink="/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/profile" class="nav-link">Profile</a>
          <a *ngIf="currentUser?.role === 'admin'" routerLink="/admin" class="nav-link">Admin</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Event Detail Content -->
      <div class="event-detail-content">
        <div *ngIf="isLoading" class="loading">
          <div class="spinner"></div>
          <p>Loading event details...</p>
        </div>

        <div *ngIf="!isLoading && !event" class="error">
          <h3>Event not found</h3>
          <p>The event you're looking for doesn't exist or has been removed.</p>
          <a routerLink="/events" class="back-btn">Back to Events</a>
        </div>

        <div *ngIf="!isLoading && event" class="event-detail">
          <!-- Event Header -->
          <div class="event-header">
            <div class="event-image">
              <div class="placeholder-image">
                <span>{{ event.eventType.charAt(0) }}</span>
              </div>
            </div>
            <div class="event-info">
              <h1>{{ event.title }}</h1>
              <div class="event-badges">
                <span class="event-type">{{ event.eventType }}</span>
                <span class="department">{{ event.department }}</span>
                <span class="status-badge" [class]="'status-' + event.status">
                  {{ event.status | titlecase }}
                </span>
              </div>
              <p class="event-description">{{ event.description }}</p>
            </div>
          </div>

          <!-- Event Details -->
          <div class="event-details">
            <div class="details-grid">
              <div class="detail-card">
                <div class="detail-icon">📅</div>
                <div class="detail-content">
                  <h3>Event Date & Time</h3>
                  <p>{{ formatEventDate(event.eventDate) }}</p>
                  <p>{{ event.eventTime }}</p>
                </div>
              </div>

              <div class="detail-card">
                <div class="detail-icon">📍</div>
                <div class="detail-content">
                  <h3>Venue</h3>
                  <p>{{ event.venue }}</p>
                </div>
              </div>

              <div class="detail-card">
                <div class="detail-icon">👥</div>
                <div class="detail-content">
                  <h3>Participants</h3>
                  <p>{{ event.currentParticipants }}/{{ event.maxParticipants }} registered</p>
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="(event.currentParticipants / event.maxParticipants) * 100"></div>
                  </div>
                </div>
              </div>

              <div class="detail-card">
                <div class="detail-icon">💰</div>
                <div class="detail-content">
                  <h3>Registration Fee</h3>
                  <p *ngIf="event.isPaid">₹{{ event.registrationFee }}</p>
                  <p *ngIf="!event.isPaid">Free</p>
                </div>
              </div>

              <div class="detail-card">
                <div class="detail-icon">👨‍💼</div>
                <div class="detail-content">
                  <h3>Organizer</h3>
                  <p>{{ event.organizer }}</p>
                </div>
              </div>

              <div class="detail-card">
                <div class="detail-icon">📞</div>
                <div class="detail-content">
                  <h3>Contact</h3>
                  <p>{{ event.contactEmail }}</p>
                  <p>{{ event.contactPhone }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Registration Section -->
          <div class="registration-section">
            <div class="registration-status" [class]="getRegistrationStatusClass(event)">
              <h3>{{ getRegistrationStatusText(event) }}</h3>
              <p *ngIf="!isRegistrationOpen(event)">Registration is currently closed for this event.</p>
              <p *ngIf="isRegistrationOpen(event)">Registration is open until {{ formatDate(event.registrationEndDate) }}.</p>
            </div>

            <!-- Eligibility Check -->
            <div *ngIf="eligibilityCheck && !eligibilityCheck.eligible" class="eligibility-warning">
              <h4>⚠️ Registration Not Available</h4>
              <p>{{ eligibilityCheck.message }}</p>
            </div>

            <!-- Registration Block with confirmation step (students only) -->
            <div *ngIf="currentUser?.role === 'student' && isRegistrationOpen(event) && eligibilityCheck?.eligible && !isAlreadyRegistered" class="registration-form">
              <h3>Register for this Event</h3>

              <!-- Step 1: CTA -->
              <div *ngIf="!isConfirming" class="confirm-card">
                <p>Please register by filling your details. You can review and confirm before submission.</p>
                <button class="register-btn" (click)="startRegistration()">Register</button>
              </div>

              <!-- Step 2: Registration form -->
              <form *ngIf="isConfirming" [formGroup]="registrationForm" (ngSubmit)="registerForEvent()">
                <div class="summary-grid">
                  <div class="summary-card">
                    <h4>Your Details</h4>
                    <div class="form-group">
                      <label for="fullName">Full Name</label>
                      <input id="fullName" type="text" class="form-control" formControlName="fullName" />
                    </div>
                    <div class="form-group">
                      <label for="email">Email</label>
                      <input id="email" type="email" class="form-control" [value]="currentUser?.email" disabled />
                    </div>
                    <div class="form-group">
                      <label for="phone">Mobile Number</label>
                      <input id="phone" type="tel" class="form-control" formControlName="phone" />
                    </div>
                    <div class="form-group">
                      <label for="year">Year</label>
                      <select id="year" class="form-control" formControlName="year">
                        <option value="">Select Year</option>
                        <option>1st Year</option>
                        <option>2nd Year</option>
                        <option>3rd Year</option>
                        <option>4th Year</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label for="branch">Branch</label>
                      <select id="branch" class="form-control" formControlName="branch">
                        <option value="">Select Branch</option>
                        <option>CSE</option>
                        <option>ECE</option>
                        <option>EEE</option>
                        <option>ME</option>
                        <option>CE</option>
                        <option>IT</option>
                        <option>AIML</option>
                        <option>DS</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label for="section">Section</label>
                      <input id="section" type="text" class="form-control" formControlName="section" />
                    </div>
                  </div>
                  <div class="summary-card">
                    <h4>Event Summary</h4>
                    <p><strong>Title:</strong> {{ event.title }}</p>
                    <p><strong>Date:</strong> {{ formatEventDate(event.eventDate) }} at {{ event.eventTime }}</p>
                    <p><strong>Venue:</strong> {{ event.venue }}</p>
                    <p><strong>Fee:</strong> {{ event.isPaid ? ('₹' + event.registrationFee) : 'Free' }}</p>
                    <div *ngIf="event.isPaid" class="payment-box">
                      <h5>Payment Options</h5>
                      <p *ngIf="event?.paymentUPI">Pay via UPI to: <strong>{{ event?.paymentUPI }}</strong></p>
                      <div *ngIf="event?.paymentQRImage" style="margin-top:0.5rem;">
                        <img [src]="event?.paymentQRImage" alt="Payment QR" style="max-width:200px;border-radius:8px;border:1px solid #e5e7eb;" />
                      </div>
                      <p style="margin-top:0.5rem;">After payment, enter Transaction ID and upload screenshot below.</p>
                    </div>
                  </div>
                </div>

                <div class="form-group" *ngIf="event.isPaid">
                  <label for="transactionId">Transaction ID</label>
                  <input
                    type="text"
                    id="transactionId"
                    formControlName="transactionId"
                    class="form-control"
                    placeholder="Enter your transaction ID"
                  />
                  <small class="form-help">
                    Please provide the transaction ID from your payment
                  </small>
                </div>

                <div class="form-group" *ngIf="event.isPaid">
                  <label for="proofImage">Payment Proof</label>
                  <input
                    type="file"
                    id="proofImage"
                    (change)="onFileSelected($event)"
                    accept="image/*"
                    class="form-control"
                  />
                  <small class="form-help">
                    Upload a screenshot or image of your payment confirmation
                  </small>
                </div>

                <div class="form-group">
                  <label>
                    <input type="checkbox" formControlName="confirmConsent" />
                    I confirm that the above details are correct.
                  </label>
                </div>

                <div class="actions-row">
                  <button type="button" class="cancel-btn" (click)="cancelRegistrationFlow()">Back</button>
                  <button
                    type="submit"
                    class="register-btn"
                    [disabled]="registrationForm.invalid || isRegistering"
                  >
                    <span *ngIf="isRegistering" class="spinner"></span>
                    {{ isRegistering ? 'Registering...' : 'Submit Registration' }}
                  </button>
                </div>
              </form>
            </div>

            <!-- Already Registered -->
            <div *ngIf="isAlreadyRegistered" class="already-registered">
              <h3>✅ You're Already Registered!</h3>
              <p>You have successfully registered for this event.</p>
              <a routerLink="/dashboard" class="dashboard-btn">View in Dashboard</a>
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
    .event-detail-container {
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

    .event-detail-content {
      max-width: 1000px;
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

    .event-detail {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .event-header {
      display: flex;
      gap: 2rem;
      padding: 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .event-image {
      width: 200px;
      height: 200px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .placeholder-image {
      font-size: 4rem;
      font-weight: bold;
    }

    .event-info {
      flex: 1;
    }

    .event-info h1 {
      margin: 0 0 1rem 0;
      font-size: 2.5rem;
      font-weight: 600;
    }

    .event-badges {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }

    .event-type,
    .department,
    .status-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .event-type {
      background: rgba(255, 255, 255, 0.2);
    }

    .department {
      background: rgba(255, 255, 255, 0.2);
    }

    .status-badge {
      background: rgba(255, 255, 255, 0.2);
    }

    .event-description {
      font-size: 1.1rem;
      line-height: 1.6;
      opacity: 0.9;
    }

    .event-details {
      padding: 2rem;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .detail-card {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.5rem;
      border: 1px solid #e1e5e9;
      border-radius: 12px;
      transition: box-shadow 0.3s ease;
    }

    .detail-card:hover {
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .detail-icon {
      font-size: 2rem;
    }

    .detail-content h3 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .detail-content p {
      margin: 0 0 0.5rem 0;
      color: #666;
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: #e1e5e9;
      border-radius: 4px;
      overflow: hidden;
      margin-top: 0.5rem;
    }

    .progress-fill {
      height: 100%;
      background: #667eea;
      transition: width 0.3s ease;
    }

    .registration-section {
      padding: 2rem;
      border-top: 1px solid #e1e5e9;
    }

    .registration-status {
      text-align: center;
      padding: 2rem;
      border-radius: 12px;
      margin-bottom: 2rem;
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

    .eligibility-warning {
      background: #fff3cd;
      color: #856404;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 2rem;
      border: 1px solid #ffeaa7;
    }

    .registration-form {
      background: #f8f9fa;
      padding: 2rem;
      border-radius: 12px;
    }

    .registration-form h3 {
      margin: 0 0 1.5rem 0;
      color: #333;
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

    .form-help {
      display: block;
      margin-top: 0.5rem;
      color: #666;
      font-size: 0.9rem;
    }

    .register-btn {
      background: #28a745;
      color: white;
      border: none;
      padding: 1rem 2rem;
      border-radius: 8px;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: background-color 0.3s ease;
    }

    .register-btn:hover:not(:disabled) {
      background: #218838;
    }

    .register-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .already-registered {
      text-align: center;
      padding: 2rem;
      background: #d4edda;
      color: #155724;
      border-radius: 12px;
    }

    .dashboard-btn {
      background: #667eea;
      color: white;
      text-decoration: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .dashboard-btn:hover {
      background: #5a6fd8;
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

      .event-header {
        flex-direction: column;
        text-align: center;
      }

      .event-image {
        width: 150px;
        height: 150px;
        margin: 0 auto;
      }

      .event-info h1 {
        font-size: 2rem;
      }

      .details-grid {
        grid-template-columns: 1fr;
      }

      .event-detail-content {
        padding: 1rem;
      }
    }
  `]
})
export class EventDetailComponent implements OnInit {
  event: Event | null = null;
  currentUser: User | null = null;
  isLoading = false;
  isRegistering = false;
  isAlreadyRegistered = false;
  eligibilityCheck: any = null;
  selectedFile: File | null = null;
  successMessage = '';
  errorMessage = '';

  registrationForm: FormGroup;
  isConfirming = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private eventService: EventService,
    private authService: AuthService
  ) {
    this.registrationForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      phone: ['', []],
      year: ['', [Validators.required]],
      branch: ['', [Validators.required]],
      section: ['', [Validators.required]],
      transactionId: [''],
      confirmConsent: [false, [Validators.requiredTrue]]
    });
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    // keep user fresh and react to changes (e.g., after registration from elsewhere)
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.checkRegistrationStatus();
    });
    this.authService.refreshUserData();
    this.loadEvent();
  }

  loadEvent() {
    const eventId = this.route.snapshot.paramMap.get('id');
    if (eventId) {
      this.isLoading = true;
      this.eventService.getEventById(eventId).subscribe({
        next: (response) => {
          this.event = response.event;
          this.checkEligibility();
          this.checkRegistrationStatus();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading event:', error);
          this.isLoading = false;
        }
      });
    }
  }

  checkEligibility() {
    if (this.event && this.currentUser) {
      this.eligibilityCheck = this.eventService.checkEligibility(this.currentUser, this.event);
    }
  }

  checkRegistrationStatus() {
    if (!this.currentUser || !this.event) {
      this.isAlreadyRegistered = false;
      return;
    }

    this.isAlreadyRegistered = (this.currentUser.registeredEvents || []).some(reg => {
      const regId: any = (reg as any).eventId;
      const eventId = typeof regId === 'string' ? regId : regId?._id;
      return eventId === this.event!._id;
    });
  }

  isRegistrationOpen(event: Event): boolean {
    return this.eventService.isRegistrationOpen(event);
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

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  startRegistration() {
    this.isConfirming = true;
    // Apply validators for paid events dynamically
    const isPaid = this.event?.isPaid;
    const transactionControl = this.registrationForm.get('transactionId');
    if (isPaid) {
      transactionControl?.setValidators([Validators.required, Validators.minLength(1), Validators.maxLength(100)]);
    } else {
      transactionControl?.clearValidators();
      transactionControl?.setValue('');
    }
    transactionControl?.updateValueAndValidity();

    // Prefill user fields
    if (this.currentUser) {
      this.registrationForm.patchValue({
        fullName: this.currentUser.fullName,
        phone: this.currentUser.phone || '',
        year: this.currentUser.year,
        branch: this.currentUser.branch,
        section: this.currentUser.section
      });
    }
  }

  cancelRegistrationFlow() {
    this.isConfirming = false;
  }

  registerForEvent() {
    if (this.registrationForm.valid && this.event) {
      this.isRegistering = true;
      this.clearMessages();

      const profileUpdate = {
        fullName: String(this.registrationForm.get('fullName')?.value || '').trim(),
        phone: String(this.registrationForm.get('phone')?.value || '').trim(),
        year: this.registrationForm.get('year')?.value,
        branch: this.registrationForm.get('branch')?.value,
        section: String(this.registrationForm.get('section')?.value || '').trim().toUpperCase()
      };

      const registrationData = {
        eventId: this.event._id,
        transactionId: this.registrationForm.get('transactionId')?.value,
        proofImage: this.selectedFile || undefined
      };

      // Update profile first, then register
      this.authService.updateProfile(profileUpdate).subscribe({
        next: (response) => {
          this.eventService.registerForEvent(this.event!._id, registrationData).subscribe({
            next: () => {
              this.isRegistering = false;
              this.successMessage = 'Successfully registered for the event!';
              this.isAlreadyRegistered = true;
              this.registrationForm.reset();
              this.selectedFile = null;
              this.isConfirming = false;
              this.authService.refreshUserData();
            },
            error: (error) => {
              this.isRegistering = false;
              this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
            }
          });
        },
        error: (error) => {
          this.isRegistering = false;
          this.errorMessage = error.error?.message || 'Failed to update profile. Please check your details and try again.';
        }
      });
    }
  }

  clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }

  logout() {
    this.authService.logout();
  }
}
