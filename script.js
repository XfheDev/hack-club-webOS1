// DOM Elements
const welcomeScreen = document.getElementById('welcome-screen');
const desktop = document.getElementById('desktop');
const enterBtn = document.getElementById('enter-btn');
const clockElement = document.getElementById('clock');
const windows = document.querySelectorAll('.window');

// State
let isDesktopReady = false;
let highestZIndex = 100;

// Initialize
function init() {
    updateClock();
    setInterval(updateClock, 1000);
    setupWindows();
}

// Enter Desktop
enterBtn.addEventListener('click', () => {
    welcomeScreen.style.opacity = '0';
    setTimeout(() => {
        welcomeScreen.classList.add('hidden');
        desktop.classList.remove('hidden');
        isDesktopReady = true;
    }, 500);
});

// Clock Logic
function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    hours = hours ? hours : 12;
    minutes = minutes < 10 ? '0' + minutes : minutes;

    clockElement.textContent = hours + ':' + minutes + ' ' + ampm;
}

// --- Window Management ---
function setupWindows() {
    windows.forEach(win => {
        const titleBar = win.querySelector('.title-bar');
        let isDragging = false;
        let offsetX, offsetY;

        // Bring to front on click
        win.addEventListener('mousedown', () => {
            bringToFront(win);
        });

        // Dragging logic
        titleBar.addEventListener('mousedown', (e) => {
            // Ignore if clicking on controls
            if (e.target.closest('.window-controls')) return;

            isDragging = true;
            win.classList.add('dragging');
            offsetX = e.clientX - win.getBoundingClientRect().left;
            offsetY = e.clientY - win.getBoundingClientRect().top;
            bringToFront(win);
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            let newX = e.clientX - offsetX;
            let newY = e.clientY - offsetY;

            // Prevent dragging above top bar
            if (newY < 30) newY = 30;

            win.style.left = `${newX}px`;
            win.style.top = `${newY}px`;
            // Clear maximized state if dragged
            if (win.dataset.maximized === "true") {
                win.dataset.maximized = "false";
                win.style.width = win.dataset.origWidth;
                win.style.height = win.dataset.origHeight;
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            win.classList.remove('dragging');
        });
    });
}

function bringToFront(win) {
    highestZIndex++;
    win.style.zIndex = highestZIndex;
}

// Global functions for inline handlers
window.openWindow = function (id) {
    const win = document.getElementById(id);
    win.classList.remove('hidden');
    bringToFront(win);
}

window.closeWindow = function (id) {
    document.getElementById(id).classList.add('hidden');
}

window.minimizeWindow = function (id) {
    const win = document.getElementById(id);
    win.style.transform = 'scale(0) translateY(500px)';
    setTimeout(() => {
        win.classList.add('hidden');
        win.style.transform = 'none';
    }, 300);
}

window.maximizeWindow = function (id) {
    const win = document.getElementById(id);
    if (win.dataset.maximized === "true") {
        // Restore
        win.style.width = win.dataset.origWidth;
        win.style.height = win.dataset.origHeight;
        win.style.top = win.dataset.origTop;
        win.style.left = win.dataset.origLeft;
        win.dataset.maximized = "false";
    } else {
        // Maximize
        win.dataset.origWidth = win.style.width || getComputedStyle(win).width;
        win.dataset.origHeight = win.style.height || getComputedStyle(win).height;
        win.dataset.origTop = win.style.top || getComputedStyle(win).top;
        win.dataset.origLeft = win.style.left || getComputedStyle(win).left;

        win.style.width = '100vw';
        win.style.height = 'calc(100vh - 30px)';
        win.style.top = '30px';
        win.style.left = '0';
        win.dataset.maximized = "true";
    }
    bringToFront(win);
}

// --- Calculator Logic ---
let calcExpression = '';
const calcDisplay = document.getElementById('calc-display');

window.appendCalc = function (val) {
    calcExpression += val;
    calcDisplay.textContent = calcExpression;
}

window.clearCalc = function () {
    calcExpression = '';
    calcDisplay.textContent = '0';
}

window.calculate = function () {
    try {
        // Replace visual multiply/divide with JS operators
        let expr = calcExpression.replace(/×/g, '*').replace(/÷/g, '/');
        // Simple safety eval using Function
        const result = new Function('return ' + expr)();
        if (!isFinite(result) || isNaN(result)) throw new Error('Math Error');

        // Round to 8 decimal places to avoid JS float issues
        const finalResult = Math.round(result * 100000000) / 100000000;

        calcDisplay.textContent = finalResult;
        calcExpression = finalResult.toString();
    } catch (e) {
        calcDisplay.textContent = 'Error';
        calcExpression = '';
    }
}

// --- Notes Logic ---
const notesArea = document.getElementById('notes-area');
// Load saved notes
if (localStorage.getItem('xfheos-notes')) {
    notesArea.value = localStorage.getItem('xfheos-notes');
}
// Save notes on typing
notesArea.addEventListener('input', () => {
    localStorage.setItem('xfheos-notes', notesArea.value);
});

// --- Paint Logic ---
const canvas = document.getElementById('paint-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const colorPicker = document.getElementById('paint-color');
const sizeSlider = document.getElementById('paint-size');

let isDrawing = false;
let lastX = 0;
let lastY = 0;

function resizeCanvas() {
    if (canvas) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight - 45; // minus controls
    }
}

// Initial resize on open
const paintIcon = document.querySelector('[onclick="openWindow(\'paint-window\')"]');
if (paintIcon) {
    paintIcon.addEventListener('click', () => {
        setTimeout(resizeCanvas, 100);
    });
}

if (canvas) {
    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        [lastX, lastY] = [e.offsetX, e.offsetY];
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.strokeStyle = colorPicker.value;
        ctx.lineWidth = sizeSlider.value;
        ctx.lineCap = 'round';
        ctx.stroke();
        [lastX, lastY] = [e.offsetX, e.offsetY];
    });

    canvas.addEventListener('mouseup', () => isDrawing = false);
    canvas.addEventListener('mouseout', () => isDrawing = false);
}

window.clearCanvas = function () {
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
};

// Run init
init();
