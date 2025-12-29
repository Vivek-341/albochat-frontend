// src/app/join-private-room-modal/join-private-room-modal.ts
import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../services/room';

@Component({
  selector: 'app-join-private-room-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './join-private-room-modal.html',
  styleUrls: ['./join-private-room-modal.css']
})
export class JoinPrivateRoomModal {
  @Output() close = new EventEmitter<void>();
  @Output() roomJoined = new EventEmitter<void>();

  roomId = '';
  password = '';
  isLoading = false;
  errorMessage = '';

  constructor(private roomService: RoomService) { }

  onSubmit(): void {
    const roomId = this.roomId.trim();
    if (!roomId || !this.password) {
      this.errorMessage = 'Room ID and password are required';
      return;
    }

    // Basic ObjectId format check (24 hex characters)
    const objectIdPattern = /^[0-9a-fA-F]{24}$/;
    if (!objectIdPattern.test(roomId)) {
      this.errorMessage = 'Invalid Room ID format. It should be a 24-character code.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.roomService.joinPrivateRoom({
      roomId: this.roomId.trim(),
      password: this.password
    }).subscribe({
      next: (room) => {
        console.log('Joined private room:', room);
        this.isLoading = false;
        this.roomJoined.emit();
        this.onClose();
      },
      error: (error) => {
        console.error('Join private room error:', error);
        this.errorMessage = error.error?.message || 'Failed to join room. Check Room ID and password.';
        this.isLoading = false;
      }
    });
  }

  onClose(): void {
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }
}
