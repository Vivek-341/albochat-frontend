import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);

    // Clone request and add withCredentials for cookie support
    const authReq = req.clone({
        withCredentials: true
    });

    return next(authReq).pipe(
        catchError((error) => {
            // Handle 401/403 - Session expired
            if (error.status === 401 || error.status === 403) {
                // Clear any local storage
                localStorage.removeItem('jwt_token');
                localStorage.removeItem('user_data');

                // Redirect to login
                router.navigate(['/login'], {
                    queryParams: { sessionExpired: 'true' }
                });
            }
            return throwError(() => error);
        })
    );
};
