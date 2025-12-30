import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class SessionMonitorService {
    private readonly SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours
    private readonly WARNING_TIME = 5 * 60 * 1000; // 5 minutes before expiry
    private checkInterval: any;
    private warningShown = false;

    public sessionWarning$ = new BehaviorSubject<boolean>(false);

    constructor(private router: Router) { }

    startMonitoring(): void {
        // Check every minute
        this.checkInterval = setInterval(() => {
            this.checkSession();
        }, 60 * 1000);
    }

    stopMonitoring(): void {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
        }
        this.warningShown = false;
        this.sessionWarning$.next(false);
    }

    updateActivity(): void {
        const now = Date.now();
        localStorage.setItem('lastActivity', now.toString());
    }

    private checkSession(): void {
        const lastActivity = localStorage.getItem('lastActivity');
        if (!lastActivity) {
            this.logout();
            return;
        }

        const elapsed = Date.now() - parseInt(lastActivity);
        const remaining = this.SESSION_DURATION - elapsed;

        // Show warning 5 minutes before expiry
        if (remaining <= this.WARNING_TIME && remaining > 0 && !this.warningShown) {
            this.warningShown = true;
            this.sessionWarning$.next(true);
            console.warn('Session expiring in 5 minutes');
        }

        // Auto-logout after 24 hours
        if (remaining <= 0) {
            this.logout();
        }
    }

    private logout(): void {
        this.stopMonitoring();
        localStorage.clear();
        this.router.navigate(['/login'], {
            queryParams: { sessionExpired: 'true' }
        });
    }
}
