// Emoji Match Quest - Mario Style Memory Game
class MemoryGame {
    constructor() {
        // Game state
        this.currentLevel = 1;
        this.maxLevel = 10;
        this.score = 0;
        this.timeLeft = 60;
        this.matches = 0;
        this.attempts = 0;
        this.flippedCards = [];
        this.cards = [];
        this.gameActive = false;
        this.isPaused = false;
        this.timer = null;
        
        // Settings
        this.currentTheme = 'emojis';
        this.currentDifficulty = 'easy';
        this.musicEnabled = true;
        this.soundEnabled = true;
        
        // Game themes
        this.themes = {
            emojis: ['😀', '🎉', '❤️', '⭐', '🔥', '💎', '🌈', '🎵', '🌟', '🎁', '🍀', '🌺', '🦄', '🎪', '🎨', '🎯', '🎭', '🎪'],
            food: ['🍕', '🍔', '🍟', '🌮', '🍎', '🍌', '🍓', '🍊', '🥕', '🌽', '🍇', '🥑', '🍑', '🍍', '🥝', '🍒', '🥥', '🍆'],
            animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🦉']
        };
        
        // Level configurations - gets harder each level
      this.levelConfigs = {
    1: { pairs: 8, time: 60, gridSize: 'easy' },
    2: { pairs: 10, time: 55, gridSize: 'easy' },
    3: { pairs: 12, time: 50, gridSize: 'easy' },
    4: { pairs: 14, time: 45, gridSize: 'easy' },
    5: { pairs: 18, time: 80, gridSize: 'hard' },
    6: { pairs: 20, time: 75, gridSize: 'hard' },
    7: { pairs: 22, time: 70, gridSize: 'hard' },
    8: { pairs: 24, time: 65, gridSize: 'hard' },
    9: { pairs: 26, time: 60, gridSize: 'hard' },
    10:{ pairs: 28, time: 55, gridSize: 'hard' }
};

        
        // Audio elements
        this.audioElements = {
            bgMusic: document.getElementById('bg-music'),
            voiceInstructions: document.getElementById('voice-instructions'),
            flipSound: document.getElementById('flip-sound'),
            matchSound: document.getElementById('match-sound'),
            missSound: document.getElementById('miss-sound'),
            winSound: document.getElementById('win-sound'),
            loseSound: document.getElementById('lose-sound'),
            levelUpSound: document.getElementById('level-up-sound')
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.createAudioContext();
        this.showScreen('main-menu');
        this.updateLevelDisplay();
    }
    
    setupEventListeners() {
        // Theme selection
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectTheme(e.target.closest('.theme-btn').dataset.theme));
        });
        
        // Difficulty selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectDifficulty(e.target.closest('.difficulty-btn').dataset.difficulty));
        });
        
        // Game controls
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
        
        // Modal buttons
        document.getElementById('next-level-btn').addEventListener('click', () => this.nextLevel());
        document.getElementById('play-again-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('menu-btn').addEventListener('click', () => this.goToMenu());
        document.getElementById('resume-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('pause-restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('pause-menu-btn').addEventListener('click', () => this.goToMenu());
        
        // Audio controls
        document.getElementById('music-toggle').addEventListener('click', () => this.toggleMusic());
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleSound());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.gameActive) {
                e.preventDefault();
                this.togglePause();
            }
            if (e.code === 'Escape') {
                this.goToMenu();
            }
        });
    }
    
    createAudioContext() {
        // Create Web Audio API context for sound effects if audio files aren't available
        this.audioContext = null;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }
    
    playSound(soundName) {
        if (!this.soundEnabled) return;
        
        const audio = this.audioElements[soundName];
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(e => console.log('Audio play failed:', e));
        } else {
            // Fallback to Web Audio API
            this.playTone(soundName);
        }
    }
    
    playTone(soundType) {
        if (!this.audioContext || !this.soundEnabled) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        let frequency = 440;
        let duration = 0.2;
        
        switch (soundType) {
            case 'flipSound':
                frequency = 800;
                duration = 0.1;
                break;
            case 'matchSound':
                frequency = 659;
                duration = 0.3;
                break;
            case 'missSound':
                frequency = 200;
                duration = 0.4;
                break;
            case 'winSound':
                frequency = 523;
                duration = 0.5;
                break;
            case 'loseSound':
                frequency = 150;
                duration = 0.8;
                break;
            case 'levelUpSound':
                frequency = 784;
                duration = 0.6;
                break;
        }
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        const btn = document.getElementById('music-toggle');
        
        if (this.musicEnabled) {
            this.audioElements.bgMusic.play().catch(e => console.log('Music play failed:', e));
            btn.classList.remove('muted');
            btn.textContent = '🎵';
        } else {
            this.audioElements.bgMusic.pause();
            btn.classList.add('muted');
            btn.textContent = '🔇';
        }
    }
    
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const btn = document.getElementById('sound-toggle');
        
        if (this.soundEnabled) {
            btn.classList.remove('muted');
            btn.textContent = '🔊';
        } else {
            btn.classList.add('muted');
            btn.textContent = '🔇';
        }
    }
    
    selectTheme(theme) {
        this.currentTheme = theme;
        document.querySelectorAll('.theme-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-theme="${theme}"]`).classList.add('active');
    }
    
    selectDifficulty(difficulty) {
        this.currentDifficulty = difficulty;
        document.querySelectorAll('.difficulty-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-difficulty="${difficulty}"]`).classList.add('active');
    }
    
    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
        document.getElementById(screenName).classList.add('active');
    }
    
    showModal(modalName) {
        document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
        document.getElementById(modalName).classList.add('active');
    }
    
    hideModals() {
        document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
    }
    
    updateLevelDisplay() {
        document.getElementById('current-level').textContent = this.currentLevel;
        document.getElementById('game-level').textContent = this.currentLevel;
    }
    
    startGame() {
        // Play voice instructions
        if (this.soundEnabled) {
            this.playVoiceInstructions();
        }
        
        // Start background music
        if (this.musicEnabled) {
            this.audioElements.bgMusic.play().catch(e => console.log('Music play failed:', e));
        }
        
        this.initializeLevel();
        this.showScreen('game-screen');
        this.gameActive = true;
        this.startTimer();
    }
    
    playVoiceInstructions() {
        // If audio file exists, play it
        if (this.audioElements.voiceInstructions) {
            this.audioElements.voiceInstructions.play().catch(e => {
                // Fallback to speech synthesis
                this.speakInstructions();
            });
        } else {
            this.speakInstructions();
        }
    }
    
    speakInstructions() {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(
                `Welcome to Emoji Match Quest! Level ${this.currentLevel}. ` +
                `Find matching pairs by clicking cards. ` +
                `You get 10 seconds bonus for correct matches, ` +
                `but lose 5 seconds for wrong attempts. Good luck!`
            );
            utterance.rate = 1.2;
            utterance.pitch = 1.1;
            speechSynthesis.speak(utterance);
        }
    }
    
    initializeLevel() {
        const config = this.levelConfigs[this.currentLevel] || this.levelConfigs[this.maxLevel];
        
        this.timeLeft = config.time;
        this.matches = 0;
        this.attempts = 0;
        this.flippedCards = [];
        
        // Create cards
        this.createCards(config.pairs, config.gridSize);
        
        // Update UI
        this.updateDisplay();
        this.updateProgress();
    }
    
    createCards(pairs, gridSize) {
        const themeSymbols = this.themes[this.currentTheme];
        const selectedSymbols = themeSymbols.slice(0, pairs);
        
        // Create pairs
        this.cards = [];
        selectedSymbols.forEach((symbol, index) => {
            this.cards.push(
                { id: index * 2, symbol, isFlipped: false, isMatched: false },
                { id: index * 2 + 1, symbol, isFlipped: false, isMatched: false }
            );
        });
        
        // Shuffle cards
        this.shuffleArray(this.cards);
        
        // Create grid
        this.createGameGrid(gridSize);
    }
    
   createGameGrid(gridSize) {
    const grid = document.getElementById('game-grid');
    grid.innerHTML = '';

    // Override gridSize with difficulty
    const finalGrid = this.currentDifficulty === 'easy' ? 'easy' : 'hard';
    grid.className = `game-grid ${finalGrid}`;

    this.cards.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.className = 'game-card';
        cardElement.dataset.cardId = card.id;
        cardElement.addEventListener('click', () => this.flipCard(card.id));
        grid.appendChild(cardElement);
    });

    document.getElementById('total-pairs').textContent = this.cards.length / 2;
}

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    flipCard(cardId) {
        if (!this.gameActive || this.isPaused) return;
        
        const card = this.cards.find(c => c.id === cardId);
        const cardElement = document.querySelector(`[data-card-id="${cardId}"]`);
        
        // Don't flip if card is already flipped, matched, or 2 cards are already flipped
        if (!card || card.isFlipped || card.isMatched || this.flippedCards.length >= 2) {
            return;
        }
        
        // Flip the card
        card.isFlipped = true;
        cardElement.classList.add('flipped', 'animate-flip');
        cardElement.textContent = card.symbol;
        this.flippedCards.push(cardId);
        
        this.playSound('flipSound');
        
        // Check for match when 2 cards are flipped
        if (this.flippedCards.length === 2) {
            this.checkMatch();
        }
    }
    
    checkMatch() {
        const [firstId, secondId] = this.flippedCards;
        const firstCard = this.cards.find(c => c.id === firstId);
        const secondCard = this.cards.find(c => c.id === secondId);
        const firstElement = document.querySelector(`[data-card-id="${firstId}"]`);
        const secondElement = document.querySelector(`[data-card-id="${secondId}"]`);
        
        this.attempts++;
        
        if (firstCard.symbol === secondCard.symbol) {
            // Match found!
            setTimeout(() => {
                firstCard.isMatched = true;
                secondCard.isMatched = true;
                firstElement.classList.add('matched');
                secondElement.classList.add('matched');
                
                this.matches++;
                this.score += 100;
                this.timeLeft += 10; // Bonus time for correct match
                
                this.playSound('matchSound');
                this.createConfetti();
                
                this.flippedCards = [];
                this.updateDisplay();
                this.updateProgress();
                
                // Check win condition
                if (this.matches === this.cards.length / 2) {
                    this.levelComplete();
                }
            }, 600);
        } else {
            // No match
            setTimeout(() => {
                firstCard.isFlipped = false;
                secondCard.isFlipped = false;
                firstElement.classList.remove('flipped');
                secondElement.classList.remove('flipped');
                firstElement.classList.add('shake');
                secondElement.classList.add('shake');
                firstElement.textContent = '';
                secondElement.textContent = '';
                
                this.score = Math.max(0, this.score - 10);
                this.timeLeft = Math.max(0, this.timeLeft - 5); // Penalty time for wrong match
                
                this.playSound('missSound');
                
                this.flippedCards = [];
                this.updateDisplay();
                
                // Remove shake animation
                setTimeout(() => {
                    firstElement.classList.remove('shake');
                    secondElement.classList.remove('shake');
                }, 500);
            }, 1000);
        }
    }
    
    createConfetti() {
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57'];
        
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + '%';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
                confetti.style.animationDelay = Math.random() * 1 + 's';
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    confetti.remove();
                }, 4000);
            }, i * 100);
        }
    }
    
    startTimer() {
        if (this.timer) clearInterval(this.timer);
        
        this.timer = setInterval(() => {
            if (!this.isPaused && this.gameActive) {
                this.timeLeft--;
                this.updateDisplay();
                
                // Warning animation when time is low
                const timerElement = document.getElementById('game-timer');
                if (this.timeLeft <= 10) {
                    timerElement.parentElement.classList.add('warning');
                } else {
                    timerElement.parentElement.classList.remove('warning');
                }
                
                if (this.timeLeft <= 0) {
                    this.gameOver();
                }
            }
        }, 1000);
    }
    
    updateDisplay() {
        document.getElementById('game-score').textContent = this.score;
        document.getElementById('game-timer').textContent = this.timeLeft;
        document.getElementById('matches-count').textContent = this.matches;
    }
    
    updateProgress() {
        const totalPairs = this.cards.length / 2;
        const progress = (this.matches / totalPairs) * 100;
        document.getElementById('progress-fill').style.width = progress + '%';
    }
    
    togglePause() {
        if (!this.gameActive) return;
        
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.showModal('pause-modal');
            if (this.musicEnabled) {
                this.audioElements.bgMusic.pause();
            }
        } else {
            this.hideModals();
            if (this.musicEnabled) {
                this.audioElements.bgMusic.play().catch(e => console.log('Music play failed:', e));
            }
        }
    }
    
    levelComplete() {
        this.gameActive = false;
        clearInterval(this.timer);
        
        const timeBonus = this.timeLeft > 20 ? 500 : 0;
        this.score += timeBonus;
        
        this.playSound('levelUpSound');
        
        // Show completion modal
        document.getElementById('modal-icon').textContent = '🏆';
        document.getElementById('modal-title').textContent = `Level ${this.currentLevel} Complete!`;
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-level').textContent = this.currentLevel;
        document.getElementById('time-bonus').textContent = timeBonus;
        
        // Show/hide next level button
        const nextLevelBtn = document.getElementById('next-level-btn');
        if (this.currentLevel < this.maxLevel) {
            nextLevelBtn.style.display = 'inline-block';
        } else {
            nextLevelBtn.style.display = 'none';
            document.getElementById('modal-title').textContent = 'Congratulations! All Levels Complete!';
        }
        
        this.showModal('end-modal');
        this.createConfetti();
        
        if (this.musicEnabled) {
            this.audioElements.bgMusic.pause();
        }
    }
    
    gameOver() {
        this.gameActive = false;
        clearInterval(this.timer);
        
        this.playSound('loseSound');
        
        document.getElementById('modal-icon').textContent = '😢';
        document.getElementById('modal-title').textContent = 'Game Over!';
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-level').textContent = this.currentLevel;
        document.getElementById('time-bonus').textContent = '0';
        document.getElementById('next-level-btn').style.display = 'none';
        
        this.showModal('end-modal');
        
        if (this.musicEnabled) {
            this.audioElements.bgMusic.pause();
        }
    }
    
    nextLevel() {
        if (this.currentLevel < this.maxLevel) {
            this.currentLevel++;
            this.updateLevelDisplay();
            this.hideModals();
            this.initializeLevel();
            this.gameActive = true;
            this.startTimer();
        }
    }
    
    restartGame() {
        this.currentLevel = 1;
        this.score = 0;
        this.updateLevelDisplay();
        this.hideModals();
        this.startGame();
    }
    
    goToMenu() {
        this.gameActive = false;
        this.isPaused = false;
        clearInterval(this.timer);
        this.hideModals();
        this.showScreen('main-menu');
        
        if (this.musicEnabled) {
            this.audioElements.bgMusic.pause();
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.memoryGame = new MemoryGame();
});

// Handle audio autoplay restrictions
document.addEventListener('click', function enableAudio() {
    const game = window.memoryGame;
    if (game && game.audioContext && game.audioContext.state === 'suspended') {
        game.audioContext.resume();
    }
    document.removeEventListener('click', enableAudio);
}, { once: true });