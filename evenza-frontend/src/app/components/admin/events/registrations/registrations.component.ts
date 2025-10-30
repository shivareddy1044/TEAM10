import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AdminService } from '../../../../services/admin.service';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-registrations',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="registrations-container">
      <nav class="navbar">
        <div class="nav-brand"><h2>Evenza Admin</h2></div>
        <div class="nav-menu">
          <a routerLink="/admin/events" class="nav-link">Events</a>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </div>
      </nav>

      <div class="content">
        <h1>Registrations - {{ eventTitle }}</h1>
        <div class="card" *ngIf="registrations.length === 0">
          <p>No registrations yet.</p>
        </div>
        <div class="list" *ngIf="registrations.length > 0">
          <div class="row header">
            <span>Name</span>
            <span>Email</span>
            <span>Year/Branch/Section</span>
            <span>Status</span>
            <span>Transaction</span>
          </div>
          <div class="row" *ngFor="let r of registrations">
            <span>{{ r.user.fullName }}</span>
            <span>{{ r.user.email }}</span>
            <span>{{ r.user.year }} / {{ r.user.branch }} / {{ r.user.section }}</span>
            <span class="badge" [class.pending]="r.status==='pending'" [class.confirmed]="r.status==='confirmed'">{{ r.status | titlecase }}</span>
            <span>{{ r.transactionId || '-' }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .registrations-container { min-height: 100vh; background: #f8f9fa; }
    .navbar { background:white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); padding: 1rem 2rem; display:flex; justify-content:space-between; align-items:center; }
    .nav-brand h2 { margin:0; color:#667eea; font-weight:700; }
    .nav-link { text-decoration:none; color:#666; }
    .logout-btn { background:#e74c3c; color:white; border:none; padding:0.5rem 1rem; border-radius:6px; cursor:pointer; }
    .content { max-width: 1000px; margin: 1.5rem auto; padding: 0 1rem; }
    .card { background:white; border-radius:12px; padding:1rem; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
    .list { background:white; border-radius:12px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
    .row { display:grid; grid-template-columns: 2fr 2fr 2fr 1fr 1.5fr; gap: 0.75rem; padding: 0.9rem 1rem; border-bottom: 1px solid #eee; }
    .row.header { font-weight:600; background:#f9fafb; }
    .row:last-child { border-bottom:none; }
    .badge { padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.85rem; }
    .badge.pending { background:#fff3cd; color:#856404; }
    .badge.confirmed { background:#d4edda; color:#155724; }
  `]
})
export class RegistrationsComponent implements OnInit {
  eventId = '';
  eventTitle = '';
  registrations: Array<any> = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private adminService: AdminService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.eventId = this.route.snapshot.paramMap.get('id') || '';
    if (this.eventId) {
      this.load();
    }
  }

  load() {
    this.adminService.getEventRegistrations(this.eventId).subscribe({
      next: (res) => {
        this.eventTitle = res.event.title;
        this.registrations = res.registrations;
      },
      error: () => {}
    });
  }

  logout() { this.authService.logout(); }
}




