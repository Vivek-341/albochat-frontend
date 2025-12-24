// src/app/room-list/room-list.ts
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoomService, Room } from '../services/room';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-room-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './room-list.html',
  styleUrls: ['./room-list.css']
})
export class RoomList implements OnInit {
  @Output() roomSelected = new EventEmitter<string>();
  @Output() createRoomClicked = new EventEmitter<void>();
  @Output() joinPrivateRoomClicked = new EventEmitter<void>();

  publicRooms: Room[] = [];
  userRooms: Room[] = [];
  selectedRoomId: string | null = null;
  isLoading = true;
  errorMessage = '';
  currentUserId: string = '';
  showPublicRooms = true;

  constructor(
    private roomService: RoomService,
    private authService: AuthService
  ) {
    const user = this.authService.getUser();
    this.currentUserId = user?.id || '';
  }

  ngOnInit(): void {
    this.loadRooms();
  }

  loadRooms(): void {
    this.isLoading = true;

    // Load both public and user rooms
    Promise.all([
      this.roomService.getPublicRooms().toPromise(),
      this.roomService.getUserRooms().toPromise()
    ]).then(([publicRooms, userRooms]) => {
      this.publicRooms = publicRooms || [];
      this.userRooms = userRooms || [];
      this.isLoading = false;

      // Auto-select first available room
      if (this.publicRooms.length > 0 && !this.selectedRoomId) {
        this.selectRoom(this.publicRooms[0]._id);
      } else if (this.userRooms.length > 0 && !this.selectedRoomId) {
        this.selectRoom(this.userRooms[0]._id);
      }
    }).catch(error => {
      console.error('Error loading rooms:', error);
      this.errorMessage = 'Failed to load rooms';
      this.isLoading = false;
    });
  }

  selectRoom(roomId: string): void {
    this.selectedRoomId = roomId;
    this.roomSelected.emit(roomId);
  }

  getRoomDisplayName(room: Room): string {
    if (room.type === 'group') {
      return room.name || 'Group Chat';
    }

    const otherUser = room.members.find(m => m._id !== this.currentUserId);
    return otherUser?.username || 'Direct Message';
  }

  getRoomSubtitle(room: Room): string {
    if (room.isDefault) {
      return 'Default Room';
    }
    if (room.type === 'group') {
      if (room.isPublic) {
        return `Public • ${room.members.length} members`;
      }
      return `Private • ${room.members.length} members`;
    }
    return 'Direct Message';
  }

  formatTimestamp(date: Date | undefined): string {
    if (!date) return '';

    const messageDate = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - messageDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return messageDate.toLocaleDateString();
  }

  toggleRoomView(): void {
    this.showPublicRooms = !this.showPublicRooms;
  }

  onCreateRoom(): void {
    this.createRoomClicked.emit();
  }

  onJoinPrivateRoom(): void {
    this.joinPrivateRoomClicked.emit();
  }

  getRoomIcon(room: Room): string {
    if (room.isDefault) return '🌐';
    if (room.type === 'dm') return '💬';
    if (room.isPublic) return '👥';
    return '🔒';
  }
}
