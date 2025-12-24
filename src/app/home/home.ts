// src/app/home/home.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Navbar } from '../navbar/navbar';
import { RoomList } from '../room-list/room-list';
import { ChatWindow } from '../chat-window/chat-window';
import { SocketService } from '../services/socket';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, Navbar, RoomList, ChatWindow],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit, OnDestroy {
  selectedRoomId: string | null = null;

  constructor(private socketService: SocketService) { }

  ngOnInit(): void {
    this.socketService.connect();
  }

  ngOnDestroy(): void {
    this.socketService.disconnect();
  }

  onRoomSelected(roomId: string): void {
    this.selectedRoomId = roomId;
  }
}
