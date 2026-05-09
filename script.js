/* ================================================================
   BIRTHDAY QUEST — script.js
   Interactive logic for the Birthday Quest experience
   ================================================================ */

// ==================== STATE ====================
let currentSlide = 1;
const TOTAL_SLIDES = 9;
const BIRTHDAY = new Date('2026-05-10T00:00:00+05:30');
const openedGifts = new Set(); // track which gifts have been opened

// ==================== COUNTDOWN TIMER ====================
const BIRTHDAY_END = new Date('2026-05-11T00:00:00+05:30'); // end of birthday

function updateCountdown() {
    const now = new Date();
    const diffToBday = BIRTHDAY - now;
    const diffToEnd = BIRTHDAY_END - now;

    const labelEl = document.querySelector('.countdown-label');
    const forEl = document.querySelector('.countdown-for');
    const countdownEl = document.getElementById('countdown');

    if (diffToBday > 0) {
        // BEFORE birthday — count DOWN
        const days = Math.floor(diffToBday / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffToBday % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diffToBday % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diffToBday % (1000 * 60)) / 1000);

        document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');

        labelEl.textContent = '✨ Something special is coming... ✨';
        forEl.textContent = "until Jaya Priya's birthday! 🎂";

    } else if (diffToEnd > 0) {
        // ON birthday — count UP (time since birthday started)
        const elapsed = now - BIRTHDAY;
        const hours = Math.floor(elapsed / (1000 * 60 * 60));
        const mins = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((elapsed % (1000 * 60)) / 1000);

        document.getElementById('cd-days').textContent = '🎉';
        document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');

        // Update labels for count-up mode
        document.querySelector('.countdown__unit:first-child .countdown__text').textContent = '';
        document.querySelector('.countdown__unit:nth-child(3) .countdown__text').textContent = 'HRS';
        document.querySelector('.countdown__unit:nth-child(5) .countdown__text').textContent = 'MIN';
        document.querySelector('.countdown__unit:nth-child(7) .countdown__text').textContent = 'SEC';

        labelEl.textContent = '🎉 The day is HERE! 🎉';
        forEl.textContent = "It's Jaya Priya's birthday! 🎂🥳";

    } else {
        // AFTER birthday — hide countdown
        countdownEl.style.display = 'none';
        labelEl.textContent = '🎉 Happy Birthday Jaya Priya! 🎉';
        forEl.textContent = 'Hope you had the best day ever! 🥳💖';
    }
}

setInterval(updateCountdown, 1000);
updateCountdown();

// ==================== SLIDE NAVIGATION ====================
function goToSlide(n) {
    if (n < 1 || n > TOTAL_SLIDES || n === currentSlide) return;

    // Intercept letter slide — require quiz first
    if (n === 6 && !quizPassed) {
        openQuiz();
        return;
    }

    const current = document.getElementById(`slide-${currentSlide}`);
    const next = document.getElementById(`slide-${n}`);

    // Exit current
    current.classList.remove('slide--active');
    current.classList.add('slide--exit');

    // Enter next
    next.classList.add('slide--active');

    // Cleanup old exit after transition
    setTimeout(() => {
        current.classList.remove('slide--exit');
    }, 800);

    currentSlide = n;
    onSlideEnter(n);
}

function onSlideEnter(n) {
    if (n === 2) spawnFloatingEmojis('emojis-2', ['💖', '🎈', '🎉', '✨', '🎂', '🥳', '💕', '🌟']);
    if (n === 9) spawnFloatingEmojis('emojis-9', ['💖', '❤️', '💕', '💗', '💓', '💘', '💝', '🩷']);
    if (n === 1) createSparkles();

    // When returning to gifts hub, restore gift boxes that aren't opened
    if (n === 4) updateGiftsHub();
}

// ==================== SPARKLE PARTICLES ====================
function createSparkles() {
    const container = document.querySelector('.sparkles');
    if (!container || container.children.length > 0) return;

    for (let i = 0; i < 20; i++) {
        const spark = document.createElement('div');
        spark.className = 'sparkle';
        spark.style.left = Math.random() * 100 + '%';
        spark.style.top = Math.random() * 100 + '%';
        spark.style.animationDelay = Math.random() * 3 + 's';
        spark.style.animationDuration = (2 + Math.random() * 2) + 's';
        spark.style.width = (4 + Math.random() * 6) + 'px';
        spark.style.height = spark.style.width;
        container.appendChild(spark);
    }
}

// ==================== FLOATING EMOJIS ====================
function spawnFloatingEmojis(containerId, emojis) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    function addEmoji() {
        const emoji = document.createElement('span');
        emoji.className = 'float-emoji';
        emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        emoji.style.left = (Math.random() * 90 + 5) + '%';
        emoji.style.bottom = '-20px';
        emoji.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
        emoji.style.animationDuration = (3 + Math.random() * 3) + 's';
        emoji.style.animationDelay = '0s';
        container.appendChild(emoji);
        setTimeout(() => emoji.remove(), 6000);
    }

    const slideNum = containerId === 'emojis-2' ? 2 : 9;
    const interval = setInterval(() => {
        if (!document.getElementById(`slide-${slideNum}`)?.classList.contains('slide--active')) {
            clearInterval(interval);
            return;
        }
        addEmoji();
    }, 400);

    for (let i = 0; i < 6; i++) {
        setTimeout(addEmoji, i * 150);
    }
}

// ==================== SLIDE 3: THE GATE ====================
function handleYes() {
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 60,
            spread: 80,
            origin: { y: 0.7 },
            colors: ['#FFC0CB', '#E6E6FA', '#FFD700', '#ff8fab']
        });
    }
    goToSlide(4);
}

function handleNo() {
    const overlay = document.getElementById('dare-overlay');
    overlay.classList.add('dare-overlay--active');
    document.body.style.animation = 'dare-shake 0.3s ease-in-out 3';
    setTimeout(() => { document.body.style.animation = ''; }, 1000);
}

function handleTryAgain() {
    document.getElementById('dare-overlay').classList.remove('dare-overlay--active');
}

// ==================== SLIDE 4: GIFT BOXES ====================
function handleGift(el) {
    const dest = parseInt(el.getAttribute('data-dest'));

    // Mark as opened
    openedGifts.add(dest);
    el.classList.add('gift-box--opened');

    // Mini confetti from the gift
    if (typeof confetti === 'function') {
        const rect = el.getBoundingClientRect();
        const x = (rect.left + rect.width / 2) / window.innerWidth;
        const y = (rect.top + rect.height / 2) / window.innerHeight;
        confetti({
            particleCount: 40,
            spread: 60,
            origin: { x, y },
            colors: ['#FFC0CB', '#FFD700', '#E6E6FA']
        });
    }

    // Navigate to destination slide
    setTimeout(() => goToSlide(dest), 700);
}

function updateGiftsHub() {
    // Reset gift box animations so they reappear
    const boxes = document.querySelectorAll('.gift-box');
    boxes.forEach(box => {
        const dest = parseInt(box.getAttribute('data-dest'));
        if (openedGifts.has(dest)) {
            box.classList.add('gift-box--visited');
            box.classList.remove('gift-box--opened');
        }
    });

    // Show final button when all 4 gifts opened
    const finalBtn = document.getElementById('btn-final');
    if (openedGifts.size >= 4) {
        finalBtn.classList.add('btn--final-visible');
    }
}

// ==================== SLIDE 5: BLOW THE CANDLES ====================
let hasBlown = false;

function handleBlow() {
    if (hasBlown) return;
    hasBlown = true;

    // Extinguish flames one by one
    const flames = document.querySelectorAll('.flame');
    flames.forEach((flame, i) => {
        setTimeout(() => flame.classList.add('flame--out'), i * 120);
    });

    // Hide blow button
    const btn = document.getElementById('btn-blow');
    btn.style.transition = 'opacity 0.5s ease';
    btn.style.opacity = '0';
    setTimeout(() => btn.style.display = 'none', 500);

    // Massive confetti
    setTimeout(() => fireConfettiExplosion(), 600);

    // Show wish text
    setTimeout(() => {
        const wishText = document.getElementById('cake-wish-text');
        wishText.textContent = '🎉 Happy Birthday Jaya Priya! May all your wishes come true! 🎉';
        wishText.classList.add('cake-wish-text--visible');
    }, 1500);
}

function fireConfettiExplosion() {
    if (typeof confetti !== 'function') return;

    const duration = 3000;
    const end = Date.now() + duration;
    const colors = ['#FFC0CB', '#E6E6FA', '#FFD700', '#ff8fab', '#c3b1e1', '#ff69b4'];

    (function frame() {
        confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors });
        confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors });
        if (Date.now() < end) requestAnimationFrame(frame);
    })();

    confetti({
        particleCount: 150, spread: 100, origin: { y: 0.5 },
        colors, startVelocity: 40, gravity: 0.8
    });
}

// ==================== LIGHTBOX ====================
function openLightbox(polaroidEl) {
    const img = polaroidEl.querySelector('.polaroid__img img');
    const cap = polaroidEl.querySelector('.polaroid__cap');
    if (!img) return;

    document.getElementById('lightbox-img').src = img.src;
    document.getElementById('lightbox-cap').textContent = cap ? cap.textContent : '';
    document.getElementById('lightbox').classList.add('lightbox--open');
}

function closeLightbox(e) {
    // If called from overlay click, only close if clicking the background (not the image)
    if (e && e.target && (e.target.classList.contains('lightbox__img') || e.target.classList.contains('lightbox__cap'))) return;
    document.getElementById('lightbox').classList.remove('lightbox--open');
}

// ==================== QUIZ GATE (for Letter) ====================
let quizPassed = false;
let quizCurrent = 0;

const quizQuestions = [
    {
        q: 'Tell me di, what project did we build together? You better remember this one 💻',
        opts: ['College fest app 🎪', 'Smart India Hackathon project 🇮🇳', 'E-commerce website 🛒', 'Library management system 📚'],
        correct: 1
    },
    {
        q: 'Do you even know what made me cry because of you? 😭',
        opts: ['Last day of college 🎓', 'When you called me your bestfriend 💕', 'Watching a sad anime 😢', 'When you scolded me really bad 😤'],
        correct: 1
    },
    {
        q: 'You know I talk about anime a lot — so which character do I want to be like? 🏴‍☠️',
        opts: ['Zoro — the loyal swordsman ⚔️', 'Ace — the big brother 🔥', 'Luffy — the captain 👒', 'Shanks — the mentor 🍶'],
        correct: 2
    },
    {
        q: 'Last one — about whom do WE gossip the most? Be honest 😂',
        opts: ['Sameer 🤔', 'Regis 😏', 'Me (Yogesh) 🙄', 'Baba 🧐'],
        correct: 1
    }
];

function openQuiz() {
    quizCurrent = 0;
    document.getElementById('quiz-overlay').classList.add('quiz-overlay--active');
    renderQuiz();
}

function closeQuiz() {
    document.getElementById('quiz-overlay').classList.remove('quiz-overlay--active');
}

function renderQuiz() {
    const q = quizQuestions[quizCurrent];
    document.getElementById('quiz-question').textContent = q.q;
    document.getElementById('quiz-feedback').textContent = '';

    // Update progress dots
    const dots = document.querySelectorAll('.quiz-dot');
    dots.forEach((dot, i) => {
        dot.classList.remove('quiz-dot--active', 'quiz-dot--done');
        if (i < quizCurrent) dot.classList.add('quiz-dot--done');
        if (i === quizCurrent) dot.classList.add('quiz-dot--active');
    });

    // Render options
    const optContainer = document.getElementById('quiz-options');
    optContainer.innerHTML = '';
    q.opts.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-opt';
        btn.textContent = opt;
        btn.onclick = () => handleQuizAnswer(i, btn);
        optContainer.appendChild(btn);
    });

    // Re-trigger card animation
    const card = document.getElementById('quiz-card');
    card.style.animation = 'none';
    card.offsetHeight; // force reflow
    card.style.animation = 'lb-zoom .3s ease-out';
}

function handleQuizAnswer(selected, btnEl) {
    const q = quizQuestions[quizCurrent];
    const allBtns = document.querySelectorAll('.quiz-opt');
    const feedback = document.getElementById('quiz-feedback');

    if (selected === q.correct) {
        // Correct!
        btnEl.classList.add('quiz-opt--correct');
        allBtns.forEach(b => { if (b !== btnEl) b.classList.add('quiz-opt--disabled'); });

        const msgs = ['Yesss! 🎉', 'Nailed it! 💪', 'Correct bestie! ✨', 'You know it! 😎'];
        feedback.textContent = msgs[quizCurrent] || 'Correct! ✅';
        feedback.style.color = '#66bb6a';

        // Mark dot as done
        const dots = document.querySelectorAll('.quiz-dot');
        dots[quizCurrent].classList.remove('quiz-dot--active');
        dots[quizCurrent].classList.add('quiz-dot--done');

        setTimeout(() => {
            quizCurrent++;
            if (quizCurrent < quizQuestions.length) {
                renderQuiz();
            } else {
                // All questions answered — unlock the letter!
                quizPassed = true;
                feedback.textContent = '🔓 Letter unlocked! Opening...';
                feedback.style.color = '#f0c0ff';

                if (typeof confetti === 'function') {
                    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 },
                        colors: ['#e040fb', '#7c4dff', '#ff4081', '#ffd740'] });
                }

                setTimeout(() => {
                    closeQuiz();
                    goToSlide(6);
                }, 1200);
            }
        }, 900);

    } else {
        // Wrong!
        btnEl.classList.add('quiz-opt--wrong');
        const wrongMsgs = ['Nope! Try again 😤', 'Wrong! Think harder 🤔', 'Not that one! 😅', 'Haha nice try 😂'];
        feedback.textContent = wrongMsgs[Math.floor(Math.random() * wrongMsgs.length)];
        feedback.style.color = '#ef5350';

        // Re-enable after shake animation
        setTimeout(() => {
            btnEl.classList.remove('quiz-opt--wrong');
        }, 600);
    }
}

// ==================== INITIALIZE ====================
document.addEventListener('DOMContentLoaded', () => {
    createSparkles();
});
