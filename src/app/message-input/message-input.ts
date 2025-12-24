// src/app/message-input/message-input.ts
import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-message-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './message-input.html',
  styleUrls: ['./message-input.css']
})
export class MessageInput {
  @Output() messageSent = new EventEmitter<string>();

  messageContent = '';

  sendMessage(): void {
    const content = this.messageContent.trim();
    if (content) {
      this.messageSent.emit(content);
      this.messageContent = '';
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
