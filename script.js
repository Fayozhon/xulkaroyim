// ==========================================================================
// Canvas Starfield Background
// ==========================================================================

const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');

let stars = [];
const numStars = 100;
let mouseX = null;
let mouseY = null;
const mouseRadius = 150;

// Set canvas dimensions
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Star Class
class Star {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.5;
        this.baseAlpha = Math.random() * 0.5 + 0.3;
        this.alpha = this.baseAlpha;
        this.speedAlpha = 0.01 + Math.random() * 0.015;
        this.dir = Math.random() > 0.5 ? 1 : -1;
        this.speedX = (Math.random() - 0.5) * 0.15;
        this.speedY = (Math.random() - 0.5) * 0.15;
    }

    update() {
        // Move stars slightly
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around screen boundaries
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        // Twinkle effect
        this.alpha += this.speedAlpha * this.dir;
        if (this.alpha > 0.95 || this.alpha < 0.15) {
            this.dir *= -1;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        ctx.shadowBlur = this.size * 3;
        ctx.shadowColor = '#ffffff';
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow
    }
}

// Initialize stars
function initStars() {
    stars = [];
    for (let i = 0; i < numStars; i++) {
        stars.push(new Star());
    }
}
initStars();

// Track mouse position
window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

window.addEventListener('mouseleave', () => {
    mouseX = null;
    mouseY = null;
});

// Draw connections (constellations)
function drawConnections() {
    if (mouseX === null || mouseY === null) return;

    for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const dist = Math.hypot(mouseX - star.x, mouseY - star.y);

        if (dist < mouseRadius) {
            const alpha = (1 - dist / mouseRadius) * 0.18;
            ctx.beginPath();
            ctx.moveTo(mouseX, mouseY);
            ctx.lineTo(star.x, star.y);
            ctx.strokeStyle = `rgba(162, 210, 255, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
        }
    }
}

// Animation loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw space background gradient (just in case body isn't fully covering)
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#0a0813');
    grad.addColorStop(1, '#120e25');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw and update stars
    stars.forEach(star => {
        star.update();
        star.draw();
    });

    drawConnections();
    requestAnimationFrame(animate);
}
animate();


// ==========================================================================
// Custom Music Player
// ==========================================================================

const tracks = [
    {
        title: "Shinjuku Gyoen",
        artist: "猫 シ Corp.",
        url: "music/track1.mp3",
        cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=60"
    },
    {
        title: "Late Breakfast",
        artist: "猫 シ Corp.",
        url: "music/track2.mp3",
        cover: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=300&auto=format&fit=crop&q=60"
    },
    {
        title: "Campus Coffee",
        artist: "猫 シ Corp.",
        url: "music/track3.mp3",
        cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&auto=format&fit=crop&q=60"
    }
];

let currentTrackIndex = 0;
const audio = new Audio();
audio.volume = 0.8;

const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const vinylImg = document.getElementById('vinylImg');
const progressContainer = document.getElementById('progressContainer');
const progressBar = document.getElementById('progressBar');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volumeSlider');
const volumeIcon = document.getElementById('volumeIcon');
const floatingMusicIndicator = document.getElementById('floatingMusicIndicator');

// Load Track
function loadTrack(index) {
    const track = tracks[index];
    audio.src = track.url;
    trackTitle.textContent = track.title;
    trackArtist.textContent = track.artist;
    vinylImg.src = track.cover;
    progressBar.style.width = '0%';
}
loadTrack(currentTrackIndex);

// Play / Pause Track
function togglePlay() {
    if (audio.paused) {
        audio.play().then(() => {
            playIcon.className = "fa-solid fa-pause";
            vinylImg.classList.add('playing');
            floatingMusicIndicator.classList.add('show', 'active');
        }).catch(err => {
            console.log("Audio play failed, user interaction required first.", err);
        });
    } else {
        audio.pause();
        playIcon.className = "fa-solid fa-play";
        vinylImg.classList.remove('playing');
        floatingMusicIndicator.classList.remove('active');
    }
}

playBtn.addEventListener('click', togglePlay);

// Prev Track
prevBtn.addEventListener('click', () => {
    currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    loadTrack(currentTrackIndex);
    audio.play().then(() => {
        playIcon.className = "fa-solid fa-pause";
        vinylImg.classList.add('playing');
        floatingMusicIndicator.classList.add('show', 'active');
    });
});

// Next Track
function playNextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
    loadTrack(currentTrackIndex);
    audio.play().then(() => {
        playIcon.className = "fa-solid fa-pause";
        vinylImg.classList.add('playing');
        floatingMusicIndicator.classList.add('show', 'active');
    });
}
nextBtn.addEventListener('click', playNextTrack);

// Track ends
audio.addEventListener('ended', playNextTrack);

// Update progress bar & time
audio.addEventListener('timeupdate', () => {
    const { duration, currentTime } = audio;
    if (!isNaN(duration)) {
        const progressPercent = (currentTime / duration) * 100;
        progressBar.style.width = `${progressPercent}%`;

        // Format times
        const formatTime = (time) => {
            const min = Math.floor(time / 60);
            const sec = Math.floor(time % 60);
            return `${min}:${sec < 10 ? '0' : ''}${sec}`;
        };

        currentTimeEl.textContent = formatTime(currentTime);
        durationEl.textContent = formatTime(duration);
    }
});

// Set Progress on click
progressContainer.addEventListener('click', (e) => {
    const width = progressContainer.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    if (duration) {
        audio.currentTime = (clickX / width) * duration;
    }
});

// Volume Control
volumeSlider.addEventListener('input', (e) => {
    const vol = e.target.value / 100;
    audio.volume = vol;

    if (vol === 0) {
        volumeIcon.className = "fa-solid fa-volume-xmark";
    } else if (vol < 0.4) {
        volumeIcon.className = "fa-solid fa-volume-low";
    } else {
        volumeIcon.className = "fa-solid fa-volume-high";
    }
});

// Scroll to player when clicking floating indicator
window.scrollToPlayer = function () {
    document.getElementById('musicPlayerSection').scrollIntoView({ behavior: 'smooth' });
};


// ==========================================================================
// Compliments Flipping Logic (Mobile-Friendly)
// ==========================================================================

const flipCards = document.querySelectorAll('.flip-card');
flipCards.forEach(card => {
    card.addEventListener('click', () => {
        card.classList.toggle('flipped');
    });
});


// ==========================================================================
// Daily Wish Generator
// ==========================================================================

const wishes = [
    "Пусть сегодняшний день принесет тебе повод для искренней улыбки! 😊",
    "Ты — уникальный и интересный человек. Никогда не забывай об этом! ✨",
    "Желаю тебе продуктивного дня без лишней суеты и с чашкой отличного кофе. ☕",
    "Пусть всё запланированное на сегодня сложится легко и именно так, как ты хочешь! 🍀",
    "Помни, что даже после самого пасмурного дня на небе всегда появляются звёзды. 🌟",
    "Пусть сегодня тебя окружают только добрые люди и хорошая музыка! 🎵",
    "Маленькие шаги ведут к большим целям. Хорошего и вдохновляющего дня! 🚀",
    "Твоя улыбка имеет суперсилу делать этот мир немного ярче. Поделись ей сегодня! 😉"
];

const wishBtn = document.getElementById('wishBtn');
const wishBox = document.getElementById('wishBox');
const wishText = document.getElementById('wishText');

wishBtn.addEventListener('click', () => {
    // Generate a random wish different from the current one
    let currentWish = wishText.textContent;
    let availableWishes = wishes.filter(w => w !== currentWish);
    let randomWish = availableWishes[Math.floor(Math.random() * availableWishes.length)];

    // Trigger visual animation
    wishBox.classList.remove('active');

    // Tiny timeout to reset animation
    setTimeout(() => {
        wishText.textContent = randomWish;
        wishBox.classList.add('active');
    }, 100);
});


// ==========================================================================
// Coffee / Walk Date Invitation (Escaping "No" Button)
// ==========================================================================

const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const successMessage = document.getElementById('successMessage');
const inviteCard = document.getElementById('inviteCard');

// YES button logic
yesBtn.addEventListener('click', () => {
    // Hide standard buttons & questions
    yesBtn.style.display = 'none';
    noBtn.style.display = 'none';

    // Show positive card result
    successMessage.style.display = 'block';

    // Trigger confetti from canvas-confetti library
    confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.75 },
        colors: ['#00f0ff', '#9d4edd', '#ff007f', '#ffb703', '#ffffff']
    });
});

// ESCAPING NO button logic
function escapeNoButton() {
    // If it is not fixed already, make it fixed
    if (!noBtn.classList.contains('moving')) {
        noBtn.classList.add('moving');
    }

    const btnWidth = noBtn.offsetWidth;
    const btnHeight = noBtn.offsetHeight;

    // Get max limits within screen
    const padding = 30;
    const maxX = window.innerWidth - btnWidth - padding;
    const maxY = window.innerHeight - btnHeight - padding;

    // Calculate a random new position
    let newX = Math.random() * (maxX - padding) + padding;
    let newY = Math.random() * (maxY - padding) + padding;

    // Ensure it doesn't overlap with the YES button if possible
    const yesRect = yesBtn.getBoundingClientRect();
    const overlapPadding = 50;

    // If the random point is inside the Yes button bounding box, move it away
    if (newX > yesRect.left - overlapPadding && newX < yesRect.right + overlapPadding &&
        newY > yesRect.top - overlapPadding && newY < yesRect.bottom + overlapPadding) {
        newX = (newX + 150) % maxX;
        newY = (newY + 150) % maxY;
    }

    noBtn.style.left = `${newX}px`;
    noBtn.style.top = `${newY}px`;
}

// Escape on mouseenter/hover (desktop)
noBtn.addEventListener('mouseenter', escapeNoButton);

// Escape on touch/click (mobile/tablet)
noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevents click triggering
    escapeNoButton();
});


// ==========================================================================
// Intersection Observer for scroll animations
// ==========================================================================

const sections = document.querySelectorAll('.section');
const observerOptions = {
    root: null,
    threshold: 0.15,
    rootMargin: "0px"
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

sections.forEach(section => {
    observer.observe(section);
});


// ==========================================================================
// Polaroid Slider Logic
// ==========================================================================

const slides = document.querySelectorAll('.polaroid-slide');
const dots = document.querySelectorAll('.dot');
const prevSlideBtn = document.getElementById('prevSlide');
const nextSlideBtn = document.getElementById('nextSlide');
let currentSlideIndex = 0;

function showSlide(index) {
    // Remove active class from all slides and dots
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    // Set new active slide and dot
    slides[index].classList.add('active');
    dots[index].classList.add('active');
}

prevSlideBtn.addEventListener('click', () => {
    currentSlideIndex = (currentSlideIndex - 1 + slides.length) % slides.length;
    showSlide(currentSlideIndex);
});

nextSlideBtn.addEventListener('click', () => {
    currentSlideIndex = (currentSlideIndex + 1) % slides.length;
    showSlide(currentSlideIndex);
});

// Dot controls
dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        currentSlideIndex = index;
        showSlide(currentSlideIndex);
    });
});


// ==========================================================================
// Telegram Note Sender Logic
// ==========================================================================

const sendNoteBtn = document.getElementById('sendNoteBtn');
const telegramNote = document.getElementById('telegramNote');

// !!! Внимание !!! 
// Замени username ниже на свой настоящий юзернейм в Telegram (без знака @), 
// чтобы сообщения отправлялись прямо тебе! Например: 'your_username'.
const MY_TELEGRAM_USERNAME = 'Fayyozxon07';

sendNoteBtn.addEventListener('click', () => {
    const text = telegramNote.value.trim();
    if (text === '') {
        alert('Пожалуйста, напиши что-нибудь перед отправкой в космос! 😊');
        return;
    }

    // Redirect to Telegram message link with prefilled text
    const encodedText = encodeURIComponent(text);
    const telegramUrl = `https://t.me/${MY_TELEGRAM_USERNAME}?text=${encodedText}`;

    // Open Telegram link in a new tab
    window.open(telegramUrl, '_blank');
});
