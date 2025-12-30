import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../services/user';
import { Router } from '@angular/router';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './profile.html',
    styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
    user: any = null;
    isLoading = true;
    error = '';

    constructor(private userService: UserService, private router: Router) { }

    ngOnInit(): void {
        this.userService.getProfile().subscribe({
            next: (data) => {
                this.user = data;
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Failed to load profile', err);
                this.error = 'Failed to load profile data';
                this.isLoading = false;
            }
        });
    }

    getFormattedDate(dateStr: string): string {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    onBack(): void {
        this.router.navigate(['/']);
    }

    onUpdate(): void {
        alert('Update functionality coming soon!');
    }
}
