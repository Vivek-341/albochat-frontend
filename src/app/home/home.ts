// src/app/home/home.ts
import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Navbar } from '../navbar/navbar';
import { RoomList } from '../room-list/room-list';
import { ChatWindow } from '../chat-window/chat-window';
import { CreateRoomModal } from '../create-room-modal/create-room-modal';
import { JoinPrivateRoomModal } from '../join-private-room-modal/join-private-room-modal';
import { SocketService } from '../services/socket';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, Navbar, RoomList, ChatWindow, CreateRoomModal, JoinPrivateRoomModal],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit, OnDestroy {
  @ViewChild(RoomList) roomListComponent!: RoomList;

  selectedRoomId: string | null = null;
  showCreateRoomModal = false;
  showJoinPrivateRoomModal = false;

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

  onCreateRoomClick(): void {
    this.showCreateRoomModal = true;
  }

  onJoinPrivateRoomClick(): void {
    this.showJoinPrivateRoomModal = true;
  }

  onCreateRoomModalClose(): void {
    this.showCreateRoomModal = false;
  }

  onJoinPrivateRoomModalClose(): void {
    this.showJoinPrivateRoomModal = false;
  }

  onRoomCreated(): void {
    // Refresh room list
    if (this.roomListComponent) {
      this.roomListComponent.loadRooms();
    }
  }

  onRoomJoined(): void {
    // Refresh room list
    if (this.roomListComponent) {
      this.roomListComponent.loadRooms();
    }
  }
}
