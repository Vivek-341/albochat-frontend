import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface User {
    _id: string;
    username: string;
    email: string;
    isOnline?: boolean;
    lastSeen?: Date;
}

@Injectable({
    providedIn: 'root'
})
export class FriendService {
    private apiUrl = 'http://localhost:3000/api/friends';

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) { }

    private getHeaders(): HttpHeaders {
        const token = this.authService.getToken();
        return new HttpHeaders({
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        });
    }

    sendRequest(targetUserId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/request`, { targetUserId }, { headers: this.getHeaders() });
    }

    acceptRequest(requesterId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/accept`, { requesterId }, { headers: this.getHeaders() });
    }

    rejectRequest(requesterId: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/reject/${requesterId}`, { headers: this.getHeaders() });
    }

    getFriends(): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}/`, { headers: this.getHeaders() });
    }

    getFriendRequests(): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}/requests`, { headers: this.getHeaders() });
    }

    getFriendStatus(targetUserId: string): Observable<{ status: string }> {
        return this.http.get<{ status: string }>(`${this.apiUrl}/status/${targetUserId}`, { headers: this.getHeaders() });
    }
}
