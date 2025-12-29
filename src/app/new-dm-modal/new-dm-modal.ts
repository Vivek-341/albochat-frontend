import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { UserService, User } from '../services/user';
import { RoomService } from '../services/room';

@Component({
    selector: 'app-new-dm-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './new-dm-modal.html',
    styleUrls: ['./new-dm-modal.css']
})
export class NewDMModal implements OnInit {
    @Output() close = new EventEmitter<void>();
    @Output() roomCreated = new EventEmitter<void>();

    searchControl = new FormControl('');
    users: User[] = [];
    isLoading = false;

    constructor(
        private userService: UserService,
        private roomService: RoomService
    ) { }

    ngOnInit() {
        this.searchControl.valueChanges.pipe(
            debounceTime(300),
            distinctUntilChanged(),
            switchMap(query => {
                if (!query || query.trim().length < 2) {
                    return of([]);
                }
                this.isLoading = true;
                return this.userService.searchUsers(query).pipe(
                    catchError(err => {
                        console.error(err);
                        this.isLoading = false;
                        return of([]);
                    })
                );
            })
        ).subscribe(users => {
            this.users = users;
            this.isLoading = false;
        });
    }

    startChat(user: User): void {
        this.roomService.createDM({ userId: user._id }).subscribe({
            next: (room) => {
                this.roomCreated.emit();
                this.close.emit();
            },
            error: (err) => {
                console.error('Failed to create DM:', err);
                alert('Failed to start chat');
            }
        });
    }
}
