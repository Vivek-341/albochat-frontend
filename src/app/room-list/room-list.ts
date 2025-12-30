import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoomService, Room } from '../services/room';
import { AuthService } from '../services/auth';
import { SocketService } from '../services/socket';
import { NewDMModal } from '../new-dm-modal/new-dm-modal'; // Import Modal
import { Subscription } from 'rxjs';
import { SoundService } from '../services/sound';

@Component({
  selector: 'app-room-list',
  standalone: true,
  imports: [CommonModule, NewDMModal], // Add to imports
  templateUrl: './room-list.html',
  styleUrls: ['./room-list.css']
})
export class RoomList implements OnInit, OnDestroy {
  @Output() roomSelected = new EventEmitter<Room>();
  @Output() createRoomClicked = new EventEmitter<void>();
  @Output() joinPrivateRoomClicked = new EventEmitter<void>();

  publicRooms: Room[] = [];
  userRooms: Room[] = [];
  myGroups: Room[] = [];
  directMessages: Room[] = []; // New array for DMs

  incomingRequests: Room[] = []; // New array for requests

  selectedRoomId: string | null = null;
  isLoading = true;
  errorMessage = '';
  currentUserId: string = '';
  showPublicRooms = true;
  showNewDMModal = false; // Modal state

  private statusSubscription?: Subscription;
  private messageSubscription?: Subscription;

  constructor(
    private roomService: RoomService,
    private authService: AuthService,
    private socketService: SocketService,
    private soundService: SoundService // Inject SoundService
  ) {
    const user = this.authService.getUser();
    this.currentUserId = user?.id || '';
  }

  ngOnInit(): void {
    this.loadRooms();
    this.listenForStatusUpdates();
    this.listenForNewMessages();
  }

  ngOnDestroy(): void {
    this.statusSubscription?.unsubscribe();
    this.messageSubscription?.unsubscribe();
  }

  listenForNewMessages(): void {
    // Listen for NOTIFICATIONS (Unread counts)
    this.messageSubscription = this.socketService.on<any>('room_message_update').subscribe(update => {
      const allRooms = [...this.publicRooms, ...this.myGroups, ...this.directMessages];
      const room = allRooms.find(r => r._id === update.roomId);

      if (room) {
        // Update last message
        room.lastMessage = {
          content: update.message.content,
          timestamp: new Date(update.message.createdAt)
        };

        // Increment unread count if NOT sending to currently selected chat
        if (this.selectedRoomId !== update.roomId) {
          room.unreadCount = (room.unreadCount || 0) + (update.unreadIncrement || 0);

          // Play Sound based on Room Type
          if (room.type === 'dm') {
            this.soundService.playDMNotification();
          } else if (room.isDefault) {
            this.soundService.playDefaultRoomNotification();
          } else if (room.isPublic) {
            this.soundService.playPublicRoomNotification();
          } else {
            // Private group
            this.soundService.playPrivateRoomNotification();
          }
        }
      }
    });
  }

  listenForStatusUpdates(): void {
    this.statusSubscription = this.socketService.on<any>('user_status_change').subscribe(update => {
      this.updateUserStatus(update.userId, update.isOnline, update.lastSeen);
    });
  }

  updateUserStatus(userId: string, isOnline: boolean, lastSeen?: Date): void {
    const allRooms = [...this.publicRooms, ...this.userRooms];
    let updated = false;

    allRooms.forEach(room => {
      const member = room.members.find(m => m._id === userId);
      if (member) {
        member.isOnline = isOnline;
        if (lastSeen) member.lastSeen = lastSeen;
        updated = true;
      }
    });
  }

  loadRooms(): void {
    // ... logic remains ...
    // Note: unreadCount comes from backend now
    this.isLoading = true;

    // Load both public and user rooms
    Promise.all([
      this.roomService.getPublicRooms().toPromise(),
      this.roomService.getUserRooms().toPromise()
    ]).then(([publicRooms, userRooms]) => {
      this.publicRooms = publicRooms || [];
      this.userRooms = userRooms || [];

      const allUserRooms = this.userRooms || [];

      // Separate Groups
      this.myGroups = allUserRooms.filter(r => r.type !== 'dm');

      // Separate DMs and Requests
      const allDMs = allUserRooms.filter(r => r.type === 'dm');

      this.incomingRequests = allDMs.filter(r => r.status === 'pending' && r.initiator !== this.currentUserId);

      // Active DMs + Pending Outgoing
      this.directMessages = allDMs.filter(r =>
        r.status === 'active' || (r.status === 'pending' && r.initiator === this.currentUserId)
      );

      this.isLoading = false;

      // Auto-select first available room
      if (this.publicRooms.length > 0 && !this.selectedRoomId) {
        // Do not auto-read strict public rooms maybe?
        // But user asked for unread counts.
        this.selectRoom(this.publicRooms[0]);
      } else if (this.userRooms.length > 0 && !this.selectedRoomId) {
        this.selectRoom(this.userRooms[0]);
      }
    }).catch(error => {
      console.error('Error loading rooms:', error);
      this.errorMessage = 'Failed to load rooms';
      this.isLoading = false;
    });
  }

  selectRoom(room: Room): void {
    this.selectedRoomId = room._id;

    // Mark as read if needed
    if (room.unreadCount && room.unreadCount > 0) {
      room.unreadCount = 0;
      this.roomService.markRead(room._id).subscribe({
        error: (err) => console.error('Failed to mark read', err)
      });
    }

    this.roomSelected.emit(room);
  }

  getRoomDisplayName(room: Room): string {
    if (room.type === 'group') {
      return room.name || 'Group Chat';
    }

    const otherUser = room.members.find(m => m._id !== this.currentUserId);
    return otherUser?.username || 'Direct Message';
  }

  getOtherUser(room: Room): any {
    return room.members.find(m => m._id !== this.currentUserId);
  }

  getRoomSubtitle(room: Room): string {
    if (room.type === 'dm') {
      const user = this.getOtherUser(room);
      if (user?.isOnline) return 'Online';
      if (user?.lastSeen) return `Last seen ${this.formatTimestamp(user.lastSeen)}`;
      return 'Offline';
    }

    if (room.isDefault) {
      return 'Default Room';
    }
    if (room.type === 'group') {
      if (room.isPublic) {
        return `Public • ${room.members.length} members`;
      }
      return `Private • ${room.members.length} members`;
    }
    return '';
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

  toggleNewDMModal(): void {
    this.showNewDMModal = !this.showNewDMModal;
  }

  onDMCreated(): void {
    this.loadRooms();
    // Logic to select the new room could be added here if we knew its ID
  }

  deleteRoom(room: Room): void {
    if (!confirm('Are you sure you want to delete this conversation? This will delete all messages for everyone.')) return;
    this.roomService.deleteRoom(room._id).subscribe(() => this.loadRooms());
  }

  hideRoom(room: Room): void {
    if (!confirm('Hide this conversation? It will reappear if you receive a new message.')) return;
    this.roomService.hideRoom(room._id).subscribe(() => this.loadRooms());
  }

  blockRoom(room: Room): void {
    if (!confirm('Block this user? You will not receive any further messages.')) return;
    this.roomService.blockRoom(room._id).subscribe(() => this.loadRooms());
  }

  getRoomIcon(room: Room): string {
    if (room.isDefault) return '🌐';
    if (room.type === 'dm') return '💬';
    if (room.isPublic) return '👥';
    return '🔒';
  }
}
