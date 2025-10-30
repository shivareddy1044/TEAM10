import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="landing-container">
      <nav class="navbar">
        <div class="nav-brand">
          <h2>Evenza</h2>
        </div>
        <div class="nav-actions">
          <a routerLink="/login" class="btn btn-light">Sign In</a>
          <a routerLink="/register" class="btn btn-primary">Sign Up</a>
        </div>
      </nav>

      <header class="hero">
        <div class="hero-content">
          <h1>Discover. Register. Participate.</h1>
          <p>All your campus events in one beautiful place.</p>
          <div class="hero-actions">
            <a routerLink="/login" class="btn btn-primary">Get Started</a>
            <a routerLink="/register" class="btn btn-outline">Create an account</a>
          </div>
        </div>
      </header>

      <section class="features">
        <div class="feature">
          <h3>Explore Events</h3>
          <p>Browse upcoming workshops, seminars, fests and more.</p>
        </div>
        <div class="feature">
          <h3>Easy Registration</h3>
          <p>Register in seconds and track your participation.</p>
        </div>
        <div class="feature">
          <h3>Stay Updated</h3>
          <p>Get announcements and reminders for events you love.</p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .landing-container { min-height: 100vh; background: #f8f9fa; }
    .navbar { display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem; background: white; box-shadow: 0 2px 10px rgba(0,0,0,0.06); }
    .nav-brand h2 { margin: 0; color: #667eea; font-weight: 700; }
    .nav-actions { display: flex; gap: 0.75rem; }
    .hero { padding: 5rem 2rem; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
    .hero-content h1 { margin: 0 0 1rem 0; font-size: 2.5rem; font-weight: 700; }
    .hero-content p { margin: 0 0 2rem 0; opacity: 0.95; font-size: 1.1rem; }
    .hero-actions { display: flex; gap: 1rem; justify-content: center; }
    .features { max-width: 1000px; margin: -2rem auto 0; padding: 2rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; }
    .feature { background: white; border-radius: 12px; padding: 1.5rem; box-shadow: 0 10px 25px rgba(0,0,0,0.06); text-align: center; }
    .btn { padding: 0.6rem 1.1rem; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block; }
    .btn-primary { background: #ffffff; color: #5a6fd8; border: 2px solid #ffffff; }
    .btn-primary:hover { background: #f0f2ff; }
    .btn-light { background: #f3f4f6; color: #333; border: 2px solid transparent; }
    .btn-light:hover { background: #e8eaf0; }
    .btn-outline { background: transparent; color: #ffffff; border: 2px solid #ffffff; }
    .btn-outline:hover { background: rgba(255,255,255,0.15); }
    @media (max-width: 768px) { .hero-content h1 { font-size: 2rem; } }
  `]
})
export class LandingComponent {
  constructor(private router: Router) {}
}



