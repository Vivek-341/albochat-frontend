// src/app/navbar/navbar.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { SocketService } from '../services/socket';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class Navbar {
  currentUser: any;
  currentTheme = 'light';
  themes = ['light', 'dark', 'midnight-neon', 'sunset', 'forest', 'hacker'];
  themeIcons: { [key: string]: string } = {
    'light': 'Sun',
    'dark': 'Moon',
    'midnight-neon': 'Zap', // Representing neon/energy
    'sunset': 'Sunrise', // Representing warmth
    'forest': 'Wind', // Representing nature
    'hacker': 'Terminal' // Representing tech
  };

  constructor(
    private authService: AuthService,
    private socketService: SocketService,
    private router: Router
  ) {
    this.currentUser = this.authService.getUser();
    // Initialize theme from localStorage
    const saved = localStorage.getItem('theme');
    if (saved && this.themes.includes(saved)) {
      this.currentTheme = saved;
    }
    this.applyTheme();
  }

  logout(): void {
    this.socketService.disconnect();
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  toggleTheme(): void {
    const currentIndex = this.themes.indexOf(this.currentTheme);
    const nextIndex = (currentIndex + 1) % this.themes.length;
    this.currentTheme = this.themes[nextIndex];
    localStorage.setItem('theme', this.currentTheme);
    this.applyTheme();
  }

  private applyTheme(): void {
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    // Maintain 'dark' class for Tailwind constraints if any, though we mostly use variables now
    if (this.currentTheme === 'dark' || this.currentTheme === 'midnight-neon' || this.currentTheme === 'hacker') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
  getThemeName(): string {
    return this.currentTheme
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  goToProfile(): void {
    this.router.navigate(['/profile']);
  }
}
