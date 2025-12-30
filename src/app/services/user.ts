import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface User {
    _id: string;
    username: string;
    email: string;
    isOnline: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = 'http://localhost:3000/api/users'; // Adjust if env var logic needed

    constructor(private http: HttpClient, private authService: AuthService) { }

    private getHeaders(): HttpHeaders {
        const token = this.authService.getToken();
        return new HttpHeaders().set('Authorization', `Bearer ${token}`);
    }

    searchUsers(query: string): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}/search`, {
            headers: this.getHeaders(),
            params: { query }
        });
    }

    getProfile(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/profile`, {
            headers: this.getHeaders()
        });
    }
}
