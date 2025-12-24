// src/app/chat-window/chat-window.ts
import { Component, Input, OnChanges, SimpleChanges, OnDestroy, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageInput } from '../message-input/message-input';
import { MessageService, Message } from '../services/message';
import { SocketService } from '../services/socket';
import { AuthService } from '../services/auth';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, MessageInput],
  templateUrl: './chat-window.html',
  styleUrls: ['./chat-window.css']
})
export class ChatWindow implements OnChanges, OnDestroy, AfterViewChecked {
  @Input() roomId: string | null = null;
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  messages: Message[] = [];
  isLoading = false;
  errorMessage = '';
  currentUserId: string = '';
  private messageSubscription?: Subscription;
  private shouldScrollToBottom = false;

  constructor(
    private messageService: MessageService,
    private socketService: SocketService,
    private authService: AuthService
  ) {
    const user = this.authService.getUser();
    this.currentUserId = user?.id || '';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['roomId'] && this.roomId) {
      this.loadMessages();
      this.joinRoom();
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
    if (this.roomId) {
      this.socketService.leaveRoom(this.roomId);
    }
    this.messageSubscription?.unsubscribe();
  }

  loadMessages(): void {
    if (!this.roomId) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.messageService.getMessages(this.roomId).subscribe({
      next: (messages) => {
        this.messages = messages;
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
    if (!this.roomId) return;

    if (this.messageSubscription) {
      this.messageSubscription.unsubscribe();
    }

    this.socketService.joinRoom(this.roomId);
  }

  listenForNewMessages(): void {
    this.messageSubscription = this.socketService.on<Message>('new_message').subscribe({
      next: (message) => {
        if (message.roomId === this.roomId) {
          const exists = this.messages.some(m => m._id === message._id);
          if (!exists) {
            this.messages.push(message);
            this.shouldScrollToBottom = true;
          }
        }
      },
      error: (error) => {
        console.error('Socket error:', error);
      }
    });
  }

  onMessageSent(content: string): void {
    if (!this.roomId || !content.trim()) return;

    this.socketService.sendMessage(this.roomId, content);
  }

  isOwnMessage(message: Message): boolean {
    return message.senderId._id === this.currentUserId;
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
