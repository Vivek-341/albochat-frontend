import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
    selector: 'app-verify-otp',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './verify-otp.html',
    styleUrls: ['./verify-otp.css']
})
export class VerifyOtpComponent implements OnInit {
    email = '';
    otp = '';
    error = '';
    isLoading = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        // Get email from query params
        this.route.queryParams.subscribe(params => {
            this.email = params['email'] || '';
        });
    }

    onSubmit(): void {
        if (!this.otp || this.otp.length !== 6) {
            this.error = 'Please enter a valid 6-digit code';
            return;
        }

        this.isLoading = true;
        this.error = '';

        this.authService.verifyOtp(this.email, this.otp).subscribe({
            next: () => {
                this.isLoading = false;
                this.router.navigate(['/']); // Go to home on success
            },
            error: (err) => {
                console.error('Verify error:', err);
                this.error = err.error?.message || 'Verification failed';
                this.isLoading = false;
            }
        });
    }
}
