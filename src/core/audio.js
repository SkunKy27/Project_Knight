export const AudioFX = {
        ctx: null,
        muted: false,
        init() {
            if (!this.ctx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (AC) this.ctx = new AC();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
        },
        toggleMute() {
            this.muted = !this.muted;
            document.getElementById('btn-mute-global').textContent = this.muted ? '🔇' : '🔊';
            window.dispatchEvent(new CustomEvent('project-knight:toast', { detail: this.muted ? '🔇 Son désactivé' : '🔊 Son activé' }));
        },
        playTone(freq, endFreq, duration, type = 'sine', volume = 0.14, delay = 0) {
            if (this.muted) return;
            this.init();
            if (!this.ctx) return;
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(volume, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + duration + 0.02);
        },
        sword() {
            this.playTone(420, 110, 0.16, 'sawtooth', 0.12);
            this.playTone(900, 260, 0.1, 'triangle', 0.08, 0.02);
        },
        crit() {
            this.playTone(580, 120, 0.22, 'sawtooth', 0.18);
            this.playTone(880, 440, 0.2, 'square', 0.09, 0.03);
        },
        hit() {
            this.playTone(150, 55, 0.2, 'sawtooth', 0.16);
        },
        shield() {
            this.playTone(260, 180, 0.18, 'triangle', 0.14);
        },
        pray() {
            this.playTone(523, 659, 0.35, 'sine', 0.1);
            this.playTone(659, 784, 0.4, 'sine', 0.1, 0.12);
        },
        divine() {
            this.playTone(220, 880, 0.45, 'sawtooth', 0.14);
            this.playTone(440, 1320, 0.5, 'sine', 0.14, 0.05);
            this.playTone(110, 55, 0.55, 'triangle', 0.18, 0.1);
        },
        coin() {
            this.playTone(987, 1318, 0.14, 'sine', 0.1);
            this.playTone(1318, 1568, 0.2, 'sine', 0.1, 0.08);
        },
        potion() {
            this.playTone(360, 620, 0.25, 'sine', 0.11);
        },
        chest() {
            this.playTone(392, 523, 0.18, 'triangle', 0.12);
            this.playTone(523, 659, 0.18, 'triangle', 0.12, 0.12);
            this.playTone(659, 784, 0.32, 'sine', 0.14, 0.24);
        },
        victory() {
            this.playTone(392, 392, 0.15, 'triangle', 0.12, 0);
            this.playTone(523, 523, 0.15, 'triangle', 0.12, 0.12);
            this.playTone(659, 659, 0.18, 'triangle', 0.12, 0.24);
            this.playTone(784, 784, 0.42, 'triangle', 0.15, 0.38);
        },
        defeat() {
            this.playTone(196, 146, 0.35, 'sawtooth', 0.13, 0);
            this.playTone(146, 98, 0.65, 'sawtooth', 0.13, 0.32);
        }
    };
