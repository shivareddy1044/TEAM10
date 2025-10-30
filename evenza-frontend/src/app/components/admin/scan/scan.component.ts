import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../../services/admin.service';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models';

@Component({
  selector: 'app-scan',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="scan-container">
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
          <a routerLink="/admin/announcements" class="nav-link">Announcements</a>
          <a routerLink="/admin/scan" class="nav-link active">QR Scanner</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <!-- Scan Header -->
      <div class="scan-header">
        <div class="header-content">
          <h1>QR Code Scanner</h1>
          <p>Scan QR codes to verify event registrations</p>
        </div>
      </div>

      <!-- Scan Content -->
      <div class="scan-content">
        <div class="scan-section">
          <div class="scan-card">
            <h3>Manual QR Code Entry</h3>
            <p>Enter QR code data manually or paste from clipboard</p>
            
            <form [formGroup]="scanForm" (ngSubmit)="scanQRCode()">
              <div class="form-group">
                <label for="qrData">QR Code Data</label>
                <textarea
                  id="qrData"
                  formControlName="qrData"
                  class="form-control"
                  [class.error]="scanForm.get('qrData')?.invalid && scanForm.get('qrData')?.touched"
                  placeholder="Paste QR code data here..."
                  rows="4"
                ></textarea>
                <div *ngIf="scanForm.get('qrData')?.invalid && scanForm.get('qrData')?.touched" class="error-message">
                  <span *ngIf="scanForm.get('qrData')?.errors?.['required']">QR code data is required</span>
                </div>
              </div>

              <div class="form-actions">
                <button
                  type="submit"
                  class="scan-btn"
                  [disabled]="scanForm.invalid || isScanning"
                >
                  <span *ngIf="isScanning" class="spinner"></span>
                  {{ isScanning ? 'Scanning...' : 'Scan QR Code' }}
                </button>
                <button type="button" class="clear-btn" (click)="clearForm()">Clear</button>
              </div>
            </form>
          </div>

          <!-- Scan Instructions -->
          <div class="instructions-card">
            <h3>How to Use</h3>
            <div class="instructions-list">
              <div class="instruction-item">
                <div class="instruction-icon">📱</div>
                <div class="instruction-content">
                  <h4>Get QR Code Data</h4>
                  <p>Ask the attendee to show their QR code on their device</p>
                </div>
              </div>
              <div class="instruction-item">
                <div class="instruction-icon">📋</div>
                <div class="instruction-content">
                  <h4>Copy QR Data</h4>
                  <p>Use a QR scanner app to extract the data, or ask them to share the QR code URL</p>
                </div>
              </div>
              <div class="instruction-item">
                <div class="instruction-icon">✅</div>
                <div class="instruction-content">
                  <h4>Verify Registration</h4>
                  <p>Paste the data above and click "Scan QR Code" to verify</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Scan Results -->
        <div *ngIf="scanResult" class="results-section">
          <div class="result-card" [class]="'result-' + (scanResult.success ? 'success' : 'error')">
            <div class="result-header">
              <h3>
                <span *ngIf="scanResult.success">✅ Verification Successful</span>
                <span *ngIf="!scanResult.success">❌ Verification Failed</span>
              </h3>
            </div>

            <div *ngIf="scanResult.success" class="result-content">
              <div class="user-info">
                <h4>Attendee Information</h4>
                <div class="info-grid">
                  <div class="info-item">
                    <label>Name:</label>
                    <span>{{ scanResult.user.fullName }}</span>
                  </div>
                  <div class="info-item">
                    <label>Email:</label>
                    <span>{{ scanResult.user.email }}</span>
                  </div>
                  <div class="info-item">
                    <label>Year:</label>
                    <span>{{ scanResult.user.year }}</span>
                  </div>
                  <div class="info-item">
                    <label>Branch:</label>
                    <span>{{ scanResult.user.branch }}</span>
                  </div>
                  <div class="info-item">
                    <label>Section:</label>
                    <span>{{ scanResult.user.section }}</span>
                  </div>
                </div>
              </div>

              <div class="event-info">
                <h4>Event Information</h4>
                <div class="info-grid">
                  <div class="info-item">
                    <label>Event:</label>
                    <span>{{ scanResult.event.title }}</span>
                  </div>
                  <div class="info-item">
                    <label>Date:</label>
                    <span>{{ formatEventDate(scanResult.event.eventDate) }}</span>
                  </div>
                  <div class="info-item">
                    <label>Venue:</label>
                    <span>{{ scanResult.event.venue }}</span>
                  </div>
                </div>
              </div>

              <div class="registration-info">
                <h4>Registration Status</h4>
                <div class="status-badge" [class]="'status-' + scanResult.registration.status">
                  {{ scanResult.registration.status | titlecase }}
                </div>
                <p class="registration-date">
                  Registered on: {{ formatDate(scanResult.registration.registrationDate) }}
                </p>
              </div>
            </div>

            <div *ngIf="!scanResult.success" class="error-content">
              <h4>Error Details</h4>
              <p class="error-message">{{ scanResult.error }}</p>
            </div>

            <div class="result-actions">
              <button class="new-scan-btn" (click)="startNewScan()">Scan Another QR Code</button>
            </div>
          </div>
        </div>

        <!-- Recent Scans -->
        <div *ngIf="recentScans.length > 0" class="recent-scans-section">
          <h3>Recent Scans</h3>
          <div class="recent-scans-list">
            <div *ngFor="let scan of recentScans" class="recent-scan-item" [class]="'scan-' + (scan.success ? 'success' : 'error')">
              <div class="scan-info">
                <div class="scan-user">{{ scan.user?.fullName || 'Unknown User' }}</div>
                <div class="scan-event">{{ scan.event?.title || 'Unknown Event' }}</div>
                <div class="scan-time">{{ formatDate(scan.timestamp) }}</div>
              </div>
              <div class="scan-status">
                <span *ngIf="scan.success" class="status-success">✅</span>
                <span *ngIf="!scan.success" class="status-error">❌</span>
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
    .scan-container {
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

    .scan-header {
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

    .scan-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .scan-section {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .scan-card,
    .instructions-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .scan-card h3,
    .instructions-card h3 {
      margin: 0 0 1rem 0;
      color: #333;
      font-size: 1.3rem;
      font-weight: 600;
    }

    .scan-card p {
      color: #666;
      margin-bottom: 1.5rem;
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
      font-family: monospace;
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
    }

    .scan-btn {
      background: #28a745;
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

    .scan-btn:hover:not(:disabled) {
      background: #218838;
    }

    .scan-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .clear-btn {
      background: #6c757d;
      color: white;
      border: none;
      padding: 1rem 2rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .clear-btn:hover {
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

    .instructions-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .instruction-item {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
    }

    .instruction-icon {
      font-size: 1.5rem;
      flex-shrink: 0;
    }

    .instruction-content h4 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1rem;
      font-weight: 600;
    }

    .instruction-content p {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
      line-height: 1.4;
    }

    .results-section {
      margin-bottom: 2rem;
    }

    .result-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      border-left: 4px solid #ddd;
    }

    .result-card.result-success {
      border-left-color: #28a745;
    }

    .result-card.result-error {
      border-left-color: #dc3545;
    }

    .result-header h3 {
      margin: 0 0 1.5rem 0;
      color: #333;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .result-content {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .user-info,
    .event-info,
    .registration-info {
      background: #f8f9fa;
      padding: 1.5rem;
      border-radius: 8px;
    }

    .user-info h4,
    .event-info h4,
    .registration-info h4 {
      margin: 0 0 1rem 0;
      color: #333;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .info-grid {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .info-item label {
      font-weight: 500;
      color: #666;
    }

    .info-item span {
      color: #333;
      font-weight: 500;
    }

    .status-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
      display: inline-block;
      margin-bottom: 0.5rem;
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

    .registration-date {
      color: #666;
      font-size: 0.9rem;
      margin: 0;
    }

    .error-content {
      background: #f8d7da;
      padding: 1rem;
      border-radius: 8px;
      border: 1px solid #f5c6cb;
    }

    .error-content h4 {
      margin: 0 0 0.5rem 0;
      color: #721c24;
    }

    .error-content .error-message {
      color: #721c24;
      margin: 0;
    }

    .result-actions {
      margin-top: 2rem;
      text-align: center;
    }

    .new-scan-btn {
      background: #667eea;
      color: white;
      border: none;
      padding: 1rem 2rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: background-color 0.3s ease;
    }

    .new-scan-btn:hover {
      background: #5a6fd8;
    }

    .recent-scans-section {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .recent-scans-section h3 {
      margin: 0 0 1.5rem 0;
      color: #333;
      font-size: 1.3rem;
      font-weight: 600;
    }

    .recent-scans-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .recent-scan-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-radius: 8px;
      border-left: 4px solid #ddd;
    }

    .recent-scan-item.scan-success {
      background: #d4edda;
      border-left-color: #28a745;
    }

    .recent-scan-item.scan-error {
      background: #f8d7da;
      border-left-color: #dc3545;
    }

    .scan-info {
      flex: 1;
    }

    .scan-user {
      font-weight: 600;
      color: #333;
    }

    .scan-event {
      color: #666;
      font-size: 0.9rem;
    }

    .scan-time {
      color: #999;
      font-size: 0.8rem;
    }

    .scan-status {
      font-size: 1.2rem;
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

      .scan-section {
        grid-template-columns: 1fr;
      }

      .result-content {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }

      .scan-content {
        padding: 1rem;
      }
    }
  `]
})
export class ScanComponent implements OnInit {
  currentUser: User | null = null;
  scanForm: FormGroup;
  isScanning = false;
  scanResult: any = null;
  recentScans: any[] = [];
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private authService: AuthService
  ) {
    this.scanForm = this.fb.group({
      qrData: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadRecentScans();
  }

  scanQRCode() {
    if (this.scanForm.valid) {
      this.isScanning = true;
      this.clearMessages();

      const qrData = this.scanForm.get('qrData')?.value;

      this.adminService.scanQRCode(qrData).subscribe({
        next: (response) => {
          this.isScanning = false;
          this.scanResult = {
            success: true,
            user: response.user,
            event: response.event,
            registration: response.registration
          };
          this.addToRecentScans(this.scanResult);
          this.successMessage = 'QR code verified successfully!';
        },
        error: (error) => {
          this.isScanning = false;
          this.scanResult = {
            success: false,
            error: error.error?.message || 'Invalid QR code'
          };
          this.addToRecentScans(this.scanResult);
          this.errorMessage = error.error?.message || 'Failed to verify QR code';
        }
      });
    }
  }

  addToRecentScans(result: any) {
    const scan = {
      ...result,
      timestamp: new Date().toISOString()
    };
    this.recentScans.unshift(scan);
    
    // Keep only last 10 scans
    if (this.recentScans.length > 10) {
      this.recentScans = this.recentScans.slice(0, 10);
    }
  }

  loadRecentScans() {
    // This would typically load from localStorage or a backend service
    const savedScans = localStorage.getItem('recentScans');
    if (savedScans) {
      this.recentScans = JSON.parse(savedScans);
    }
  }

  saveRecentScans() {
    localStorage.setItem('recentScans', JSON.stringify(this.recentScans));
  }

  startNewScan() {
    this.scanResult = null;
    this.scanForm.reset();
    this.clearMessages();
  }

  clearForm() {
    this.scanForm.reset();
    this.clearMessages();
  }

  formatEventDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
