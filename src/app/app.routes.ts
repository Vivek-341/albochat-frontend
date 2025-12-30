// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';
import { ProfileComponent } from './profile/profile';
import { Home } from './home/home';
import { authGuard } from './guards/auth-guard';

import { VerifyOtpComponent } from './verify-otp/verify-otp';

export const routes: Routes = [
    {
        path: '',
        component: Home,
        canActivate: [authGuard]
    },
    {
        path: 'profile',
        component: ProfileComponent,
        canActivate: [authGuard]
    },
    {
        path: 'verify-otp',
        component: VerifyOtpComponent
    },
    {
        path: 'login',
        component: Login
    },
    {
        path: 'register',
        component: Register
    },
    {
        path: '**',
        redirectTo: ''
    }
];
