import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/auth.guard';
import { StudentGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/landing',
    pathMatch: 'full'
  },
  {
    path: 'landing',
    loadComponent: () => import('./components/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'home',
    loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'events',
    loadComponent: () => import('./components/events/events.component').then(m => m.EventsComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'events/:id',
    loadComponent: () => import('./components/events/event-detail/event-detail.component').then(m => m.EventDetailComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'profile',
    loadComponent: () => import('./components/profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./components/admin/admin.component').then(m => m.AdminComponent),
    canActivate: [AdminGuard]
  },
  {
    path: 'admin/events',
    loadComponent: () => import('./components/admin/events/events.component').then(m => m.AdminEventsComponent),
    canActivate: [AdminGuard]
  },
  {
    path: 'admin/events/create',
    loadComponent: () => import('./components/admin/events/create-event/create-event.component').then(m => m.CreateEventComponent),
    canActivate: [AdminGuard]
  },
  {
    path: 'admin/events/edit/:id',
    loadComponent: () => import('./components/admin/events/edit-event/edit-event.component').then(m => m.EditEventComponent),
    canActivate: [AdminGuard]
  },
  {
    path: 'admin/events/:id/registrations',
    loadComponent: () => import('./components/admin/events/registrations/registrations.component').then(m => m.RegistrationsComponent),
    canActivate: [AdminGuard]
  },
  {
    path: 'admin/announcements',
    loadComponent: () => import('./components/admin/announcements/announcements.component').then(m => m.AnnouncementsComponent),
    canActivate: [AdminGuard]
  },
  {
    path: 'admin/scan',
    loadComponent: () => import('./components/admin/scan/scan.component').then(m => m.ScanComponent),
    canActivate: [AdminGuard]
  },
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./components/admin/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [AuthGuard],
  },
  {
    path: '**',
    redirectTo: '/landing'
  }
];