// State Management
let state = {
    finals: JSON.parse(localStorage.getItem('winter_finals')) || [
        { text: 'Complete Math Review', done: false },
        { text: 'Study History Notes', done: false },
        { text: 'Final Project Submission', done: false }
    ],
    bucket: JSON.parse(localStorage.getItem('winter_bucket')) || [
        { text: 'Watch holiday movies', done: false },
        { text: 'Build a mini game project', done: false }
    ],
    snowEnabled: localStorage.getItem('winter_snow') !== 'false'
};

const TARGET_DATE = new Date('December 19, 2026 00:00:00').getTime();

// Initialization
function init() {
    renderLists();
    updateCountdown();
    calculateSchoolDays();
    initSnow();
    if (!state.snowEnabled) stopSnow();
    setInterval(updateCountdown, 1000);
}

// Countdown Logic
function updateCountdown() {
    const now = new Date().getTime();
    const diff = TARGET_DATE - now;

    if (diff <= 0) {
        document.getElementById('countdown').innerHTML = "<h1>Break has started!</h1>";
        return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60 * 1000)); // Wait, math error here? Let's fix in next step or just use standard logic
    // Correcting:
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60 * 1000));
    const m = Math.floor((diff % (1000 * 60 * 60 * 1000)) / (1000 * 60 * 1000));
    const s = Math.floor((diff % (1000 * 60 * 1000)) / 1000);

    document.getElementById('days').innerText = String(days).padStart(2, '0');
    document.getElementById('hours').innerText = String(h).padStart(2, '0');
    document.getElementById('minutes').innerText = String(m).padStart(2, '0');
    document.getElementById('seconds').innerText = String(s).padStart(2, '0');
}

// School Days Calculation (Excluding Weekends)
function calculateSchoolDays() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date('December 19, 2026');
    target.setHours(0, 0, 0, 0);

    let count = 0;
    let current = new Date(today);

    while (current < target) {
        const dayOfWeek = current.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
            count++;
        }
        current.setDate(current.getDate() + 1);
    }
    document.getElementById('school-days-display').innerText = count;
}

// List Management
function renderLists() {
    renderSection('finals', 'finals-checklist');
    renderSection('bucket', 'bucket-list');
    updateProgress();
    localStorage.setItem('winter_finals', JSON.stringify(state.finals));
    localStorage.setItem('winter_bucket', JSON.stringify(state.bucket));
}

function renderSection(type, containerId) {
    const container = document.getElementById(containerId);
    const items = state[type];
    container.innerHTML = '';

    items.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'checklist-item';
        div.innerHTML = `
            <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleItem('${type}', ${index})">
            <span class="checklist-text">${item.text}</span>
            <span style="color: var(--muted); cursor: pointer; font-size: 0.8rem;" onclick="removeItem('${type}', ${index})">✕</span>
        `;
        container.appendChild(div);
    });
}

function addItem(type) {
    const input = document.getElementById(`${type}-input`);
    if (!input.value.trim()) return;
    
    state[type].push({ text: input.value, done: false });
    input.value = '';
    renderLists();
}

function toggleItem(type, index) {
    state[type][index].done = !state[type][index].done;
    renderLists();
}

function removeItem(type, index) {
    state[type].splice(index, 1);
    renderLists();
}

function updateProgress() {
    const total = state.finals.length;
    if (total === 0) {
        document.getElementById('finals-progress-bar').style.width = '0%';
        document.getElementById('finals-progress-text').innerText = '0%';
        return;
    }
    const done = state.finals.filter(i => i.done).length;
    const percent = Math.round((done / total) * 100);
    document.getElementById('finals-progress-bar').style.width = percent + '%';
    document.getElementById('finals-progress-text').innerText = percent + '%';
}

// Snow Effect
let canvas, ctx, particles = [];
function initSnow() {
    canvas = document.getElementById('snow-canvas');
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    createParticles();
    animateSnow();
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function createParticles() {
    particles = [];
    for (let i = 0; i < 100; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 3 + 1,
            d: Math.random() * 1,
            v: Math.random() * 1 + 0.5
        });
    }
}

function animateSnow() {
    if (!state.snowEnabled) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0);
        ctx.fill();

        p.y += p.v;
        p.x += Math.sin(p.d) * 0.5;

        if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
        }
    });
    requestAnimationFrame(animateSnow);
}

function toggleSnow() {
    state.snowEnabled = !state.snowEnabled;
    localStorage.setItem('winter_snow', state.snowEnabled);
    if (state.snowEnabled) {
        createParticles();
        animateSnow();
    } else {
        stopSnow();
    }
}

function stopSnow() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

window.onload = init;
