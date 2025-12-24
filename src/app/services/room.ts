// src/app/services/room.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface Room {
  _id: string;
  name?: string;
  type: 'dm' | 'group';
  members: Array<{
    _id: string;
    username: string;
    email: string;
  }>;
  createdAt: Date;
  lastMessage?: {
    content: string;
    timestamp: Date;
  };
}

export interface CreateDMData {
  userId: string;
}

export interface CreateGroupData {
  name: string;
  members: string[];
}

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private apiUrl = 'http://localhost:3000/api/rooms';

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

  getUserRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  createDM(data: CreateDMData): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/dm`, data, {
      headers: this.getHeaders()
    });
  }

  createGroup(data: CreateGroupData): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/group`, data, {
      headers: this.getHeaders()
    });
  }
}
