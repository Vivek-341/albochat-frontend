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
    isOnline?: boolean;
    lastSeen?: Date;
  }>;
  admin?: {
    _id: string;
    username: string;
    email: string;
  };
  createdAt: Date;
  lastMessage?: {
    content: string;
    timestamp: Date;
  };
  isPublic?: boolean;
  isDefault?: boolean;
  status?: 'active' | 'pending';
  initiator?: string;
  unreadCount?: number;
}

export interface CreateDMData {
  userId: string;
}

export interface CreateGroupData {
  name: string;
  members: string[];
}

export interface CreateRoomData {
  name: string;
  isPublic: boolean;
  password?: string;
  members?: string[];
}

export interface JoinPrivateRoomData {
  roomId: string;
  password: string;
}

export interface JoinPublicRoomData {
  roomId: string;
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

  // Get user's rooms (DMs + joined groups)
  getUserRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  // Get all public rooms (including default rooms)
  getPublicRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.apiUrl}/public`, {
      headers: this.getHeaders()
    });
  }

  // Create DM (legacy)
  createDM(data: CreateDMData): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/dm`, data, {
      headers: this.getHeaders()
    });
  }

  // Create group (legacy)
  createGroup(data: CreateGroupData): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/group`, data, {
      headers: this.getHeaders()
    });
  }

  // Create new room (public or private)
  createRoom(data: CreateRoomData): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/create`, data, {
      headers: this.getHeaders()
    });
  }

  // Join public room
  joinPublicRoom(data: JoinPublicRoomData): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/join-public`, data, {
      headers: this.getHeaders()
    });
  }

  // Join private room with password
  joinPrivateRoom(data: JoinPrivateRoomData): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/join-private`, data, {
      headers: this.getHeaders()
    });
  }

  // Delete room
  deleteRoom(roomId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${roomId}`, {
      headers: this.getHeaders()
    });
  }

  // Accept DM
  acceptDM(roomId: string): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/dm/accept`, { roomId }, {
      headers: this.getHeaders()
    });
  }

  // Ignore/Reject DM
  ignoreDM(roomId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/dm/${roomId}`, {
      headers: this.getHeaders()
    });
  }

  // Hide Room
  hideRoom(roomId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${roomId}/hide`, {}, {
      headers: this.getHeaders()
    });
  }

  // Block DM/User
  blockRoom(roomId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${roomId}/block`, {}, {
      headers: this.getHeaders()
    });
  }

  // Mark Room Read
  markRead(roomId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${roomId}/read`, {}, {
      headers: this.getHeaders()
    });
  }

  kickMember(roomId: string, userId: string): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/${roomId}/kick`, { roomId, userId }, {
      headers: this.getHeaders()
    });
  }

  banMember(roomId: string, userId: string): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/${roomId}/ban`, { roomId, userId }, {
      headers: this.getHeaders()
    });
  }
}
