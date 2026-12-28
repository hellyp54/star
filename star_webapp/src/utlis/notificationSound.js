// src\utils\notificationSound.js
const SOUND_PREF_KEY = "sp_admin_sound_enabled";

export const isNotificationSoundEnabled = () => {
    try {
        const stored = localStorage.getItem(SOUND_PREF_KEY);
        return stored === null ? true : stored === "true";
    } catch {
        return true;
    }
};

export const setNotificationSoundEnabled = (enabled) => {
    try {
        localStorage.setItem(SOUND_PREF_KEY, String(Boolean(enabled)));
    } catch {
        // ignore storage errors
    }
};

const playFallbackChime = () => {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        // Two-tone messaging chime (C6 -> E6)
        const notes = [
            { freq: 1046.5, start: 0, duration: 0.14 },
            { freq: 1318.5, start: 0.12, duration: 0.22 }
        ];

        notes.forEach(({ freq, start, duration }) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now + start);

            gain.gain.setValueAtTime(0.001, now + start);
            gain.gain.exponentialRampToValueAtTime(0.18, now + start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + start);
            osc.stop(now + start + duration);
        });
    } catch {
        // Browser blocked autoplay before user interaction
    }
};

export const playNotificationSound = (mp3Path = "/assets/sounds/notification.mp3") => {
    if (!isNotificationSoundEnabled()) return;

    try {
        const audio = new Audio(mp3Path);
        audio.volume = 0.65;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                playFallbackChime();
            });
        }
    } catch {
        playFallbackChime();
    }
};