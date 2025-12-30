// src/app/home/home.ts
import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Navbar } from '../navbar/navbar';
import { RoomList } from '../room-list/room-list';
import { ChatWindowComponent } from '../chat-window/chat-window';
import { CreateRoomModal } from '../create-room-modal/create-room-modal';
import { JoinPrivateRoomModal } from '../join-private-room-modal/join-private-room-modal';
import { SocketService } from '../services/socket';
import { Room } from '../services/room';
import { SessionMonitorService } from '../services/session-monitor';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, Navbar, RoomList, ChatWindowComponent, CreateRoomModal, JoinPrivateRoomModal],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit, OnDestroy {
  @ViewChild(RoomList) roomListComponent!: RoomList;

  selectedRoom: Room | null = null;
  showCreateRoomModal = false;
  showJoinPrivateRoomModal = false;

  constructor(
    private socketService: SocketService,
    private sessionMonitor: SessionMonitorService
  ) { }

  ngOnInit(): void {
    this.socketService.connect();

    // Start session monitoring for auto-logout
    this.sessionMonitor.startMonitoring();
    this.sessionMonitor.updateActivity();

    // Update activity on user interaction
    document.addEventListener('click', () => this.sessionMonitor.updateActivity());
    document.addEventListener('keypress', () => this.sessionMonitor.updateActivity());
  }

  ngOnDestroy(): void {
    this.socketService.disconnect();
    this.sessionMonitor.stopMonitoring();
  }

  onRoomSelected(room: Room): void {
    this.selectedRoom = room;
  }

  onBackToRooms(): void {
    this.selectedRoom = null;
    // Optional: socket leave room is already handled in chat-window ngOnChanges/ngOnDestroy 
    // but if we nullify selectedRoom, chat-window hidden/destroyed might trigger it.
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

  onRoomDeleted(): void {
    this.selectedRoom = null;
    if (this.roomListComponent) {
      this.roomListComponent.loadRooms();
    }
  }

  onSwitchToRoom(room: Room): void {
    this.selectedRoom = room;
    // Also tell room list to refresh so it appears in the list if it was new
    if (this.roomListComponent) {
      this.roomListComponent.loadRooms();
    }
  }
}
