const gridContainer = document.querySelector('.memory-game');
const movesDisplay = document.getElementById('moves');
const livesDisplay = document.getElementById('lives');
const winModal = document.getElementById('winModal');
const loseModal = document.getElementById('loseModal');
const finalMoves = document.getElementById('finalMoves');
const matchSound = document.getElementById('matchSound');
const winSound = document.getElementById('winSound');
const bgMusic = document.getElementById('bgMusic');
const welcomeScreen = document.getElementById('welcomeScreen');
const gameContainer = document.getElementById('gameContainer');
const startPlayBtn = document.getElementById('startPlayBtn');

let cards = [];
let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let moves = 0;
let matchedPairs = 0;
let maxLives = 3;
let currentLives = maxLives;

// The 3 custom images for the pairs
const cardImages = [
    'card_1.png',
    'card_2.png',
    'card_3.png'
];

function generateCards() {
    gridContainer.innerHTML = '';
    const cardsArray = [...cardImages, ...cardImages];
    
    // Shuffle
    cardsArray.sort(() => 0.5 - Math.random());

    cardsArray.forEach((imgSrc) => {
        const cardElement = document.createElement('div');
        cardElement.classList.add('memory-card');
        cardElement.dataset.framework = imgSrc;

        cardElement.innerHTML = `
            <img class="front-face" src="${imgSrc}" alt="Custom Image" onerror="this.src='https://placehold.co/200x200?text=Missing+Image'"/>
            <img class="back-face" src="card_back.png" alt="Card Back" onerror="this.src='https://placehold.co/200x200/ff9a9e/fff?text=Card+Back'"/>
        `;
        
        cardElement.addEventListener('click', flipCard);
        gridContainer.appendChild(cardElement);
    });

    cards = document.querySelectorAll('.memory-card');
}

function updateStats() {
    movesDisplay.innerText = `Moves: ${moves}`;
    let hearts = '💖'.repeat(currentLives) + '💔'.repeat(maxLives - currentLives);
    livesDisplay.innerText = `Lives: ${hearts}`;
}

function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;

    this.classList.add('flip');

    if (!hasFlippedCard) {
        hasFlippedCard = true;
        firstCard = this;
        return;
    }

    secondCard = this;
    moves++;
    updateStats();
    
    checkForMatch();
}

function checkForMatch() {
    let isMatch = firstCard.dataset.framework === secondCard.dataset.framework;

    if (isMatch) {
        disableCards();
    } else {
        currentLives--;
        updateStats();
        
        if (currentLives <= 0) {
            setTimeout(loseGame, 500);
        }
        
        unflipCards();
    }
}

function disableCards() {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');

    if(matchSound) {
        matchSound.currentTime = 0;
        matchSound.play().catch(e => console.log('Audio play prevented', e));
    }

    matchedPairs++;
    
    if (matchedPairs === 3) {
        setTimeout(winGame, 500);
    }

    resetBoard();
}

function unflipCards() {
    lockBoard = true;

    setTimeout(() => {
        firstCard.classList.remove('flip');
        secondCard.classList.remove('flip');
        resetBoard();
    }, 1000);
}

function resetBoard() {
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}

function winGame() {
    winModal.classList.add('show');
    finalMoves.innerText = moves;
    
    if(winSound) {
        winSound.play().catch(e => console.log('Audio play prevented', e));
    }
    
    if(typeof confetti !== 'undefined') {
        const duration = 3000;
        const end = Date.now() + duration;

        (function frame() {
            confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#ff6b6b', '#4ecdc4', '#ffe66d'] });
            confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#ff6b6b', '#4ecdc4', '#ffe66d'] });
            if (Date.now() < end) requestAnimationFrame(frame);
        }());
    }
}

function loseGame() {
    loseModal.classList.add('show');
    lockBoard = true;
}

function startGame() {
    moves = 0;
    matchedPairs = 0;
    currentLives = maxLives;
    updateStats();
    winModal.classList.remove('show');
    loseModal.classList.remove('show');
    hasFlippedCard = false;
    lockBoard = false;
    firstCard = null;
    secondCard = null;
    generateCards();
}

if (startPlayBtn) {
    startPlayBtn.addEventListener('click', () => {
        welcomeScreen.classList.add('hidden');
        setTimeout(() => {
            welcomeScreen.style.display = 'none';
            gameContainer.style.display = 'flex';
            
            // Auto play music when they click play
            bgMusic.play().catch(e => console.log('Auto-play prevented', e));
            
        }, 500); // Wait for transition
    });
}

document.addEventListener('DOMContentLoaded', startGame);
