import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FriendService } from '../services/friend';


@Component({
    selector: 'app-user-profile-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './user-profile-modal.html',
    styleUrls: ['./user-profile-modal.css']
})
export class UserProfileModal implements OnInit {
    @Input() user: any;
    @Output() close = new EventEmitter<void>();
    @Output() messageUser = new EventEmitter<string>(); // emits userId

    friendStatus: string = 'none'; // 'none', 'friend', 'sent', 'received'
    isLoading = false;

    constructor(
        private friendService: FriendService
    ) { }

    ngOnInit() {
        if (this.user) {
            this.checkFriendStatus();
        }
    }

    checkFriendStatus() {
        this.isLoading = true;
        this.friendService.getFriendStatus(this.user._id).subscribe({
            next: (res) => {
                this.friendStatus = res.status;
                this.isLoading = false;
            },
            error: (err) => {
                console.error(err);
                this.isLoading = false;
            }
        });
    }

    addFriend() {
        this.isLoading = true;
        this.friendService.sendRequest(this.user._id).subscribe({
            next: () => {
                this.friendStatus = 'sent';
                this.isLoading = false;
            },
            error: (err) => {
                alert(err.error.message || 'Failed to send request');
                this.isLoading = false;
            }
        });
    }

    acceptRequest() {
        this.isLoading = true;
        this.friendService.acceptRequest(this.user._id).subscribe({
            next: () => {
                this.friendStatus = 'friend';
                this.isLoading = false;
            },
            error: (err) => {
                alert('Failed to accept');
                this.isLoading = false;
            }
        });
    }

    onMessageClick() {
        this.messageUser.emit(this.user._id);
        this.close.emit();
    }

    onClose() {
        this.close.emit();
    }
}
