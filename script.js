// Slot machine data
const reelData = [
    // Reel 1 - Core Project
    [
        "Random quote generator",
        "A Mad Libs story generator",
        "Simple rock-paper-scissors game",
        "Simple calculator",
        "Magic 8 ball app",
        "To-Do List App",
        "A text adventure game",
        "A personal fortune cookie generator",
        "A weather predictor",
        "An acronym generator",
        "A time-telling app",
        "A personalized compliment generator",
        "A simple quiz/trivia game",
        "A simple timer/stopwatch",
        "An anagram solver",
        "A countdown to a major holiday",
        "A motivation poster generator",
        "A music recommender",
        "A recipe converter",
        "A basic expense tracker"
    ],
    // Reel 2 - Theme/Style
    [
        "...with a medieval fantasy theme",
        "...as if it were a rock concert",
        "...with pixel art aesthetics",
        "...in the style of an old arcade game",
        "...as if designed by a cat",
        "...as if it were a silent film",
        "...with a spooky atmosphere",
        "...with a cyberpunk aesthetic",
        "...in the style of a brightly colored cartoon",
        "...in an art-deco style",
        "...as if everything is happening underwater",
        "...set in a space station",
        "...in the style of a pirate adventure",
        "...set in a futuristic cyberpunk city",
        "...with cozy, rustic cottage-core aesthetic",
        "...set in a gritty, dark, gothic horror novel",
        "...that feels like a groovy 1970s disco party",
        "...with a brutalist, concrete-heavy aesthetic",
        "...with a high fantasy theme",
        "...as a hand-drawn comic book"
    ],
    // Reel 3 - Twist/Feature
    [
        "The output must be a haiku",
        "It's a bored, sarcastic teenager",
        "Can only communicate through riddles",
        "Must integrate an as many emojis as possible",
        "Only works on Tuesdays",
        "Randomly changes it's color scheme",
        "Cannot use the letter \"e\"",
        "Must accept voice input",
        "Must use a sound effect",
        "Output must be a palindrome",
        "Acts like an over-the-top 1980s aerobics instructor",
        "Must include a secret level",
        "Is overly enthusiastic about everything",
        "Is designed for left-handed users",
        "The user must hum a tune to start it",
        "Only accepts input that is a perfect square number",
        "Output must be in all caps",
        "Must include a countdown timer that serves no apparent purpose",
        "User must answer a random riddle problem before every interaction",
        "Changes its behavior based on the time of day"
    ]
];

// Game state
let isSpinning = false;
let results = [];

// Get DOM elements
const reels = [
    document.getElementById('reel1'),
    document.getElementById('reel2'),
    document.getElementById('reel3')
];
const slotWindows = document.querySelectorAll('.slot-window');
const spinButton = document.getElementById('spinButton');
const lever = document.getElementById('lever');
const resultDisplay = document.getElementById('resultDisplay');
const modalBackdrop = document.getElementById('modalBackdrop');
const resultModal = document.getElementById('resultModal');
const modalClose = document.getElementById('modalClose');

// Initialize reels by duplicating symbols for seamless animation
function initializeReels() {
    reels.forEach((reel, index) => {
        const symbols = reelData[index];
        const reelHTML = reel.innerHTML;

        // Duplicate symbols multiple times for continuous scroll effect
        reel.innerHTML = reelHTML + reelHTML + reelHTML + reelHTML;
    });
}

// Create particles
function createParticles(count = 30) {
    const colors = ['#ffd700', '#d4af37', '#ff6b6b', '#4ecdc4', '#45b7d1'];

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: fixed;
            width: ${Math.random() * 10 + 5}px;
            height: ${Math.random() * 10 + 5}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            left: ${Math.random() * 100}vw;
            top: 50vh;
            pointer-events: none;
            z-index: 1000;
            box-shadow: 0 0 10px currentColor;
        `;
        document.body.appendChild(particle);

        const angle = (Math.random() - 0.5) * Math.PI;
        const velocity = Math.random() * 300 + 200;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity - 200;

        animateParticle(particle, vx, vy);
    }
}

function animateParticle(particle, vx, vy) {
    let x = parseFloat(particle.style.left);
    let y = parseFloat(particle.style.top);
    const gravity = 500;
    const startTime = Date.now();

    function update() {
        const elapsed = (Date.now() - startTime) / 1000;
        const newX = x + vx * elapsed;
        const newY = y + vy * elapsed + 0.5 * gravity * elapsed * elapsed;

        particle.style.left = newX + 'px';
        particle.style.top = newY + 'px';
        particle.style.opacity = Math.max(0, 1 - elapsed / 2);

        if (elapsed < 2) {
            requestAnimationFrame(update);
        } else {
            particle.remove();
        }
    }

    update();
}

// Get dynamic symbol height based on screen size
function getSymbolHeight() {
    const slotWindow = document.querySelector('.slot-window');
    return slotWindow ? slotWindow.offsetHeight : 120;
}

// Spin animation function
function spinReel(reelElement, reelIndex, duration) {
    return new Promise((resolve) => {
        const symbols = reelData[reelIndex];
        const symbolHeight = getSymbolHeight(); // Dynamic height based on screen size
        const totalSymbols = symbols.length;

        // Add spinning class
        reelElement.classList.add('spinning');

        // Random final position
        const randomIndex = Math.floor(Math.random() * totalSymbols);
        const extraSpins = 3; // Number of full rotations
        const finalPosition = -(randomIndex * symbolHeight + (extraSpins * totalSymbols * symbolHeight));

        // Reset position
        reelElement.style.transition = 'none';
        reelElement.style.transform = 'translateY(0)';

        // Force reflow
        reelElement.offsetHeight;

        // Start spinning animation
        setTimeout(() => {
            reelElement.style.transition = `transform ${duration}ms cubic-bezier(0.25, 0.1, 0.25, 1)`;
            reelElement.style.transform = `translateY(${finalPosition}px)`;
        }, 50);

        // Store result
        results[reelIndex] = symbols[randomIndex];

        // Resolve when animation completes
        setTimeout(() => {
            reelElement.classList.remove('spinning');
            resolve();
        }, duration);
    });
}

// Main spin function
async function spin() {
    if (isSpinning) return;

    isSpinning = true;
    spinButton.disabled = true;
    resultDisplay.classList.remove('show');
    results = [];

    // Add spinning class to slot windows
    slotWindows.forEach(window => window.classList.add('spinning'));

    // Spin each reel with increasing duration
    const durations = [2000, 2500, 3000];

    const spinPromises = reels.map((reel, index) => {
        return spinReel(reel, index, durations[index]);
    });

    // Wait for all reels to stop
    await Promise.all(spinPromises);

    // Remove spinning class from slot windows
    slotWindows.forEach(window => window.classList.remove('spinning'));

    // Create particle celebration
    createParticles(40);

    // Display results
    displayResults();

    isSpinning = false;
    spinButton.disabled = false;
}

// Display the results in modal
function displayResults() {
    resultDisplay.innerHTML = `
        <h2>Your Coding Challenge:</h2>
        <p><strong>Project:</strong> ${results[0]}</p>
        <p><strong>Theme:</strong> ${results[1]}</p>
        <p><strong>Twist:</strong> ${results[2]}</p>
    `;

    // Show modal with animation
    modalBackdrop.classList.add('show');
    resultModal.classList.add('show');
}

// Close modal function
function closeModal() {
    modalBackdrop.classList.remove('show');
    resultModal.classList.remove('show');
}

// Lever pull animation and spin trigger
function pullLever() {
    if (isSpinning) return;

    lever.classList.add('pulled');

    setTimeout(() => {
        lever.classList.remove('pulled');
        spin();
    }, 300);
}

// Event listeners
spinButton.addEventListener('click', spin);
lever.addEventListener('click', pullLever);

// Touch support for mobile
lever.addEventListener('touchstart', (e) => {
    e.preventDefault();
    pullLever();
});

// Modal close event listeners
modalClose.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', closeModal);

// Keyboard support - ESC to close modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && resultModal.classList.contains('show')) {
        closeModal();
    }
});

// Initialize
initializeReels();
