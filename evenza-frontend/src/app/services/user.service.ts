import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Get user profile
  getUserProfile(): Observable<{ message: string; user: User }> {
    return this.http.get<{ message: string; user: User }>(`${this.API_URL}/users/profile`, {
      headers: this.getHeaders()
    });
  }

  // Update user profile
  updateProfile(profileData: Partial<User>): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${this.API_URL}/users/profile`, profileData, {
      headers: this.getHeaders()
    });
  }

  // Change password
  changePassword(passwordData: { currentPassword: string; newPassword: string }): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.API_URL}/users/change-password`, passwordData, {
      headers: this.getHeaders()
    });
  }

  // Delete account
  deleteAccount(): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.API_URL}/users/account`, {
      headers: this.getHeaders()
    });
  }
}
