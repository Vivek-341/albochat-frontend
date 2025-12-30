import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class SoundService {
    private audioContext: AudioContext;
    private isMuted: boolean = false;

    constructor() {
        // Initialize AudioContext
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    // Resume context if suspended (browser policy)
    private async ensureContext() {
        if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    }

    playDMNotification() {
        this.playSound(800, 'sine', 0.1);
        setTimeout(() => this.playSound(1200, 'sine', 0.15), 100);
    }

    playPrivateRoomNotification() {
        this.playSound(600, 'triangle', 0.2);
    }

    playPublicRoomNotification() {
        this.playSound(400, 'sine', 0.1);
    }

    playDefaultRoomNotification() {
        this.playSound(300, 'sine', 0.08); // Very subtle
    }

    private async playSound(frequency: number, type: OscillatorType, duration: number) {
        if (this.isMuted) return;
        await this.ensureContext();

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

        // Envelope for smooth sound
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
    }
}
