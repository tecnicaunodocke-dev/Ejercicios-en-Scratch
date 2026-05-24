// Sound Synthesizer using Web Audio API
class AudioSynthesizer {
    constructor() {
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playClick() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.1);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    playSuccess() {
        this.init();
        const now = this.ctx.currentTime;
        
        // Ascending double beep
        const playBeep = (freq, time, duration) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, time);

            gain.gain.setValueAtTime(0.1, time);
            gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

            osc.start(time);
            osc.stop(time + duration);
        };

        playBeep(523.25, now, 0.08); // C5
        playBeep(659.25, now + 0.08, 0.15); // E5
    }

    playError() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(120, this.ctx.currentTime + 0.25);

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.25);
    }

    playFanfare() {
        this.init();
        const now = this.ctx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C Major Arpeggio
        const tempo = 0.09;

        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * tempo);

            gain.gain.setValueAtTime(0.1, now + idx * tempo);
            gain.gain.exponentialRampToValueAtTime(0.01, now + idx * tempo + 0.2);

            osc.start(now + idx * tempo);
            osc.stop(now + idx * tempo + 0.2);
        });
    }
}

const sound = new AudioSynthesizer();

// Confetti Particle Engine
class ConfettiEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.animationFrame = null;
        this.colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#6366f1', '#a855f7', '#10b981', '#ff9f43'];

        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticle() {
        return {
            x: Math.random() * this.canvas.width,
            y: -20,
            size: Math.random() * 8 + 6,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            speedX: Math.random() * 4 - 2,
            speedY: Math.random() * 5 + 4,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 4 - 2,
            opacity: 1
        };
    }

    burst(count = 150) {
        this.resizeCanvas();
        for (let i = 0; i < count; i++) {
            this.particles.push(this.createParticle());
        }
        if (!this.animationFrame) {
            this.animate();
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.speedX;
            p.y += p.speedY;
            p.rotation += p.rotationSpeed;
            
            // Draw rotatable particle
            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();

            // Recycle or remove particles
            if (p.y > this.canvas.height) {
                this.particles.splice(i, 1);
            }
        }

        if (this.particles.length > 0) {
            this.animationFrame = requestAnimationFrame(() => this.animate());
        } else {
            this.animationFrame = null;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
}

let confetti;

// Application State Manager
class AppState {
    constructor() {
        this.progress = {
            'lvl1': {},
            'lvl2': {},
            'lvl3': {},
            'lvl4': {},
            'lvl5': {}
        };
        this.triviaScore = {
            'lvl1': false,
            'lvl2': false,
            'lvl3': false,
            'lvl4': false,
            'lvl5': false
        };
        this.loadProgress();
    }

    loadProgress() {
        const saved = localStorage.getItem('scratch_interactive_progress');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.progress = parsed.progress || this.progress;
                this.triviaScore = parsed.triviaScore || this.triviaScore;
            } catch (e) {
                console.error("Error loading progress", e);
            }
        }
    }

    saveProgress() {
        localStorage.setItem('scratch_interactive_progress', JSON.stringify({
            progress: this.progress,
            triviaScore: this.triviaScore
        }));
    }

    setStepCompleted(lvl, stepId, completed) {
        if (!this.progress[lvl]) this.progress[lvl] = {};
        this.progress[lvl][stepId] = completed;
        this.saveProgress();
    }

    isStepCompleted(lvl, stepId) {
        return !!this.progress[lvl][stepId];
    }

    getLevelCompletedStepsCount(lvl) {
        return Object.values(this.progress[lvl]).filter(v => v).length;
    }

    setTriviaPassed(lvl, passed) {
        this.triviaScore[lvl] = passed;
        this.saveProgress();
    }

    isTriviaPassed(lvl) {
        return !!this.triviaScore[lvl];
    }
}

const state = new AppState();

// Core Application Control logic
document.addEventListener('DOMContentLoaded', () => {
    confetti = new ConfettiEngine('confetti-canvas');
    
    // Light/Dark Theme toggle
    const themeBtn = document.getElementById('theme-toggle');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    let currentTheme = localStorage.getItem('scratch_theme') || (systemPrefersDark ? 'dark' : 'light');
    
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeButtonUI(currentTheme);

    themeBtn.addEventListener('click', () => {
        sound.playClick();
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', currentTheme);
        localStorage.setItem('scratch_theme', currentTheme);
        updateThemeButtonUI(currentTheme);
    });

    function updateThemeButtonUI(theme) {
        themeBtn.innerHTML = theme === 'dark' 
            ? '☀️ Modo Claro' 
            : '🌙 Modo Oscuro';
    }

    // Navigation and Routing between screens
    const navItems = document.querySelectorAll('[data-target]');
    const views = document.querySelectorAll('.view-panel');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            sound.playClick();
            const targetView = item.getAttribute('data-target');
            switchView(targetView);
        });
    });

    // Handle dashboard level buttons
    document.querySelectorAll('.level-card').forEach(card => {
        const lvlBtn = card.querySelector('.level-btn');
        const levelId = card.getAttribute('data-level');
        
        const openLevel = () => {
            sound.playClick();
            switchView(levelId);
        };
        
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.level-progress-bar')) {
                openLevel();
            }
        });
    });

    // Handle back to dashboard buttons
    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sound.playClick();
            switchView('dashboard');
        });
    });

    function switchView(viewId) {
        views.forEach(view => {
            view.style.display = 'none';
        });
        
        const activeView = document.getElementById(viewId);
        if (activeView) {
            activeView.style.display = viewId.startsWith('lvl') ? 'grid' : 'flex';
        }

        // Update active class in sidebar
        navItems.forEach(nav => {
            nav.classList.remove('active');
            if (nav.getAttribute('data-target') === viewId) {
                nav.classList.add('active');
            }
        });

        // Initialize state for the specific view
        if (viewId === 'dashboard') {
            updateDashboardMetrics();
        } else if (viewId.startsWith('lvl')) {
            initializeLevelProgress(viewId);
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Initialize Checkboxes and Progress for a Level
    function initializeLevelProgress(lvlId) {
        const checkboxes = document.querySelectorAll(`#${lvlId} .step-checkbox`);
        const totalSteps = checkboxes.length;
        
        checkboxes.forEach(box => {
            const stepCard = box.closest('.step-card');
            const stepId = stepCard.getAttribute('data-step');
            
            // Set initial loaded state
            const isDone = state.isStepCompleted(lvlId, stepId);
            if (isDone) {
                stepCard.classList.add('completed');
            } else {
                stepCard.classList.remove('completed');
            }

            // Click listener
            box.onclick = (e) => {
                e.stopPropagation();
                const nowDone = !stepCard.classList.contains('completed');
                
                if (nowDone) {
                    sound.playSuccess();
                    stepCard.classList.add('completed');
                } else {
                    sound.playClick();
                    stepCard.classList.remove('completed');
                }
                
                state.setStepCompleted(lvlId, stepId, nowDone);
                updateLevelProgressBar(lvlId, totalSteps);
            };
        });

        // Setup Trivia interaction
        setupTrivia(lvlId);

        // Update active progress bar right away
        updateLevelProgressBar(lvlId, totalSteps);
    }

    // Update level progress bar inside exercises
    function updateLevelProgressBar(lvlId, totalSteps) {
        const completed = state.getLevelCompletedStepsCount(lvlId);
        const percentage = Math.round((completed / totalSteps) * 100);
        
        const fillElement = document.querySelector(`#${lvlId} .progress-bar-fill`);
        const percentageText = document.querySelector(`#${lvlId} .progress-percentage`);
        
        if (fillElement) fillElement.style.width = `${percentage}%`;
        if (percentageText) percentageText.textContent = `${percentage}%`;

        // Check if level is fully completed (steps + trivia)
        checkLevelFullCompletion(lvlId, percentage);
    }

    // Check complete state to trigger fanfare and confetti
    function checkLevelFullCompletion(lvlId, percentage) {
        const triviaPassed = state.isTriviaPassed(lvlId);
        
        // We trigger fanfare/confetti once when both are 100% and it hasn't been celebrated in this session
        if (percentage === 100 && triviaPassed) {
            const hasCelebrated = sessionStorage.getItem(`celebrated_${lvlId}`);
            if (!hasCelebrated) {
                sessionStorage.setItem(`celebrated_${lvlId}`, 'true');
                setTimeout(() => {
                    sound.playFanfare();
                    confetti.burst(200);
                }, 400);
            }
        }
    }

    // Trivia Interaction Implementation
    function setupTrivia(lvlId) {
        const triviaBox = document.querySelector(`#${lvlId} .trivia-card`);
        if (!triviaBox) return;

        const options = triviaBox.querySelectorAll('.trivia-option');
        const feedback = triviaBox.querySelector('.trivia-feedback');
        const correctIndex = parseInt(triviaBox.getAttribute('data-correct'));

        // Reset visual state based on saved progress
        const isPassed = state.isTriviaPassed(lvlId);
        if (isPassed) {
            options[correctIndex].classList.add('correct');
            feedback.className = 'trivia-feedback correct';
            feedback.textContent = '🎉 ¡Respuesta correcta! Ya dominas este concepto.';
            feedback.style.display = 'block';
        }

        options.forEach((opt, idx) => {
            opt.onclick = () => {
                // If already correct, block clicking
                if (state.isTriviaPassed(lvlId)) return;

                // Reset options
                options.forEach(o => o.className = 'trivia-option');

                if (idx === correctIndex) {
                    sound.playSuccess();
                    opt.classList.add('correct');
                    feedback.className = 'trivia-feedback correct';
                    feedback.textContent = '🎉 ¡Excelente! Respuesta correcta. ¡Has completado la trivia!';
                    feedback.style.display = 'block';
                    state.setTriviaPassed(lvlId, true);
                    
                    // Re-calculate progress to check if we trigger confetti
                    const totalSteps = document.querySelectorAll(`#${lvlId} .step-checkbox`).length;
                    const completed = state.getLevelCompletedStepsCount(lvlId);
                    const percentage = Math.round((completed / totalSteps) * 100);
                    checkLevelFullCompletion(lvlId, percentage);
                } else {
                    sound.playError();
                    opt.classList.add('incorrect');
                    feedback.className = 'trivia-feedback incorrect';
                    feedback.textContent = '❌ Esa no es la respuesta correcta. ¡Inténtalo de nuevo!';
                    feedback.style.display = 'block';
                }
            };
        });
    }

    // Dashboard progress counters
    function updateDashboardMetrics() {
        let totalCompletedSteps = 0;
        let totalAllSteps = 0;

        const levels = ['lvl1', 'lvl2', 'lvl3', 'lvl4', 'lvl5'];
        levels.forEach(lvl => {
            const stepsCount = document.querySelectorAll(`#${lvl} .step-card`).length;
            const completedCount = state.getLevelCompletedStepsCount(lvl);
            const percentage = stepsCount > 0 ? Math.round((completedCount / stepsCount) * 100) : 0;
            
            // Update Dashboard cards visual progress bar
            const progressFill = document.querySelector(`.level-card.${lvl === 'lvl1' ? 'lvl-1' : lvl === 'lvl2' ? 'lvl-2' : lvl === 'lvl3' ? 'lvl-3' : lvl === 'lvl4' ? 'lvl-4' : 'lvl-5'} .level-progress-fill`);
            if (progressFill) {
                progressFill.style.width = `${percentage}%`;
            }

            totalCompletedSteps += completedCount;
            totalAllSteps += stepsCount;
        });

        const overallPercentage = totalAllSteps > 0 ? Math.round((totalCompletedSteps / totalAllSteps) * 100) : 0;
        const totalProgressSpan = document.getElementById('total-progress-percentage');
        if (totalProgressSpan) {
            totalProgressSpan.textContent = `${overallPercentage}% completado`;
        }
    }

    // Initial Dashboard updates
    updateDashboardMetrics();
});
