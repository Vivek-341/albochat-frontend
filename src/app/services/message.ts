// src/app/services/message.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface Message {
  _id: string;
  roomId: string;
  senderId: {
    _id: string;
    username: string;
  };
  content: string;
  timestamp: Date;
}

export interface SendMessageData {
  roomId: string;
  content: string;
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private apiUrl = 'http://localhost:3000/api/messages';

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

  getMessages(roomId: string): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.apiUrl}/${roomId}`, {
      headers: this.getHeaders()
    });
  }

  sendMessage(roomId: string, content: string): Observable<Message> {
    const data: SendMessageData = { roomId, content };
    return this.http.post<Message>(this.apiUrl, data, {
      headers: this.getHeaders()
    });
  }
}
