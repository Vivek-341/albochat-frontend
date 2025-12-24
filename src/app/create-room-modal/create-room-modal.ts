// src/app/create-room-modal/create-room-modal.ts
import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../services/room';

@Component({
  selector: 'app-create-room-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-room-modal.html',
  styleUrls: ['./create-room-modal.css']
})
export class CreateRoomModal {
  @Output() close = new EventEmitter<void>();
  @Output() roomCreated = new EventEmitter<void>();

  roomName = '';
  isPublic = true;
  password = '';
  isLoading = false;
  errorMessage = '';

  constructor(private roomService: RoomService) { }

  onSubmit(): void {
    if (!this.roomName.trim()) {
      this.errorMessage = 'Room name is required';
      return;
    }

    if (!this.isPublic && !this.password) {
      this.errorMessage = 'Password is required for private rooms';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const roomData = {
      name: this.roomName.trim(),
      isPublic: this.isPublic,
      password: this.isPublic ? undefined : this.password
    };

    this.roomService.createRoom(roomData).subscribe({
      next: (room) => {
        console.log('Room created:', room);
        this.isLoading = false;
        this.roomCreated.emit();
        this.onClose();
      },
      error: (error) => {
        console.error('Create room error:', error);
        this.errorMessage = error.error?.message || 'Failed to create room';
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
