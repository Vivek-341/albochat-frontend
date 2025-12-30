// src/app/chat-window/chat-window.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageInput } from '../message-input/message-input';
import { MessageService, Message } from '../services/message';
import { SocketService } from '../services/socket';
import { AuthService } from '../services/auth';
import { RoomService } from '../services/room'; // Import RoomService
import { UserProfileModal } from '../user-profile-modal/user-profile-modal'; // Import Profile Modal
import { Subscription } from 'rxjs';
import { Room } from '../services/room';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, MessageInput, UserProfileModal], // Add Profile Modal
  templateUrl: './chat-window.html',
  styleUrls: ['./chat-window.css']
})
export class ChatWindowComponent implements OnChanges, OnDestroy, AfterViewChecked {
  @Input() room: Room | null = null;
  @Output() back = new EventEmitter<void>();
  @Output() roomDeleted = new EventEmitter<void>();
  @Output() switchToRoom = new EventEmitter<Room>(); // Request parent to switch room
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  messages: Message[] = [];
  isLoading = false;
  errorMessage = '';
  currentUserId: string = '';
  private messageSubscription?: Subscription;
  private shouldScrollToBottom = false;
  showMembers = true;

  userProfileUser: any = null; // User to show in modal

  constructor(
    private messageService: MessageService,
    private socketService: SocketService,
    private authService: AuthService,
    private roomService: RoomService
  ) {
    const user = this.authService.getUser();
    this.currentUserId = user?.id || '';
  }

  // ... (existing methods: deleteRoom, isPending, etc)

  openUserProfile(user: any): void {
    if (!user) return;
    if (user._id === this.currentUserId || user.id === this.currentUserId) return; // Don't show for self? Or maybe show but read-only. Let's skip for now.

    // If user is from message model it might have _id or id
    const userData = { ...user, _id: user._id || user.id };
    this.userProfileUser = userData;
  }

  closeUserProfile(): void {
    this.userProfileUser = null;
  }

  onMessageUser(userId: string): void {
    this.roomService.createDM({ userId }).subscribe({
      next: (room) => {
        this.switchToRoom.emit(room);
      },
      error: (err) => console.error(err)
    });
  }

  // ... (rest of the file methods)


  deleteRoom(room: Room): void {
    if (!confirm(`Are you sure you want to delete "${room.name}"? This action cannot be undone and will delete all messages.`)) {
      return;
    }

    this.isLoading = true;
    this.roomService.deleteRoom(room._id).subscribe({
      next: () => {
        this.isLoading = false;
        alert('Room deleted successfully');
        this.roomDeleted.emit(); // Emit event to parent
      },
      error: (error) => {
        console.error('Delete room error:', error);
        alert('Failed to delete room');
        this.isLoading = false;
      }
    });
  }

  isPendingRequest(): boolean {
    return this.room?.type === 'dm' && this.room.status === 'pending';
  }

  isInitiator(): boolean {
    return this.room?.initiator === this.currentUserId;
  }

  acceptRequest(): void {
    if (!this.room) return;
    this.isLoading = true;
    this.roomService.acceptDM(this.room._id).subscribe({
      next: (updatedRoom) => {
        this.room = updatedRoom;
        this.isLoading = false;
      },
      error: () => {
        alert('Failed to accept request');
        this.isLoading = false;
      }
    });
  }

  ignoreRequest(): void {
    if (!this.room) return;
    if (!confirm('Are you sure you want to ignore this request?')) return;

    this.isLoading = true;
    this.roomService.ignoreDM(this.room._id).subscribe({
      next: () => {
        this.isLoading = false;
        this.roomDeleted.emit();
      },
      error: () => {
        alert('Failed to ignore request');
        this.isLoading = false;
      }
    });
  }


  // ... (scrollToBottom)

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['room'] && this.room) {
      this.loadMessages();
      this.joinRoom();
      if (this.messageSubscription) {
        this.messageSubscription.unsubscribe();
      }
      this.listenForNewMessages();
    }
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy(): void {
    if (this.room) {
      this.socketService.leaveRoom(this.room._id);
    }
    this.messageSubscription?.unsubscribe();
  }

  loadMessages(): void {
    if (!this.room) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.messageService.getMessages(this.room._id).subscribe({
      next: (messages) => {
        // Normalize backend `createdAt` -> frontend `timestamp` (Date)
        this.messages = (messages || []).map((m: any) => {
          const normalized = { ...m } as any;
          if (!normalized.timestamp && normalized.createdAt) {
            normalized.timestamp = new Date(normalized.createdAt);
          } else if (normalized.timestamp) {
            normalized.timestamp = new Date(normalized.timestamp);
          }
          return normalized;
        });
        this.isLoading = false;
        this.shouldScrollToBottom = true;
      },
      error: (error) => {
        console.error('Error loading messages:', error);
        this.errorMessage = 'Failed to load messages';
        this.isLoading = false;
      }
    });
  }

  joinRoom(): void {
    if (!this.room) return;

    if (this.messageSubscription) {
      this.messageSubscription.unsubscribe();
    }

    this.socketService.joinRoom(this.room._id);
  }

  listenForNewMessages(): void {
    this.messageSubscription = this.socketService.on<Message>('new_message').subscribe({
      next: (message) => {
        if (this.room && message.roomId === this.room._id) {
          // Normalize timestamp
          const normalized = { ...(message as any) } as any;
          if (!normalized.timestamp && normalized.createdAt) normalized.timestamp = new Date(normalized.createdAt);
          else if (normalized.timestamp) normalized.timestamp = new Date(normalized.timestamp);

          const exists = this.messages.some(m => m._id === normalized._id);
          if (!exists) {
            this.messages.push(normalized);
            // keep sorted by timestamp
            this.messages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
            this.shouldScrollToBottom = true;

            // Mark as read immediately since user sees it
            this.roomService.markRead(this.room._id).subscribe({
              error: (err) => console.error('Failed to mark read instantly', err)
            });
          }
        }
      },
      error: (error) => {
        console.error('Socket error:', error);
      }
    });
  }

  onMessageSent(content: string): void {
    if (!this.room || !content.trim()) return;

    this.socketService.sendMessage(this.room._id, content);
  }

  isOwnMessage(message: Message): boolean {
    const sender = (message as any).senderId;
    if (!sender) return false;
    if (typeof sender === 'string') return sender === this.currentUserId;
    return (sender._id === this.currentUserId) || (sender.id === this.currentUserId);
  }

  formatTimestamp(date: Date): string {
    const messageDate = new Date(date);
    const now = new Date();
    const isToday = messageDate.toDateString() === now.toDateString();

    if (isToday) {
      return messageDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }

    return messageDate.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }

  toggleMembers(): void {
    this.showMembers = !this.showMembers;
    setTimeout(() => this.scrollToBottom(), 100); // Re-adjust scroll after layout change
  }

  showRoomInfo(room: Room): void {
    if (!room.isPublic) {
      alert(`Room ID: ${room._id}\nPassword: (Hidden)`);
    } else {
      alert(`Room ID: ${room._id}`);
    }
  }

  copyRoomId(roomId: string): void {
    navigator.clipboard.writeText(roomId).then(() => {
      alert('Room ID copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy text: ', err);
      // Fallback for older browsers or non-secure contexts
      const textArea = document.createElement('textarea');
      textArea.value = roomId;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Room ID copied to clipboard!');
    });
  }

  getOtherUser(): any {
    if (!this.room || this.room.type !== 'dm') return null;
    return this.room.members.find(m => m._id !== this.currentUserId);
  }

  getRoomStatus(): string {
    if (!this.room) return '';
    if (this.room.type === 'dm') {
      const user = this.getOtherUser();
      if (user?.isOnline) return 'Online';
      if (user?.lastSeen) return `Last seen ${this.formatTimestamp(user.lastSeen)}`;
      return 'Offline';
    }
    if (this.room.type === 'group') {
      return `${this.room.members.length} members`;
    }
    return '';
  }

  onKickUser(user: any): void {
    if (!this.room) return;
    if (!confirm(`Are you sure you want to kick ${user.username} from this room?`)) return;

    this.roomService.kickMember(this.room._id, user._id).subscribe({
      next: (updatedRoom) => {
        this.room = updatedRoom;
        alert(`${user.username} has been kicked.`);
      },
      error: (err) => {
        console.error('Kick error:', err);
        alert('Failed to kick user.');
      }
    });
  }

  onBanUser(user: any): void {
    if (!this.room) return;
    if (!confirm(`Are you sure you want to BAN ${user.username}? They will not be able to rejoin.`)) return;

    this.roomService.banMember(this.room._id, user._id).subscribe({
      next: (updatedRoom) => {
        this.room = updatedRoom;
        alert(`${user.username} has been banned.`);
      },
      error: (err) => {
        console.error('Ban error:', err);
        alert('Failed to ban user.');
      }
    });
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop =
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }
}
