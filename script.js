// =============== DOM ELEMENTS ===============
const canvas = document.getElementById("canvas");
const increaseBtn = document.getElementById("increase");
const decreaseBtn = document.getElementById("decrease");
const sizeEl = document.getElementById("size");
const colorEl = document.getElementById("color");
const clearEl = document.getElementById("clear");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const brushCircle = document.getElementById("brush-circle");
const downloadEl = document.getElementById("download");

// =============== CANVAS SETUP ===============
const ctx = canvas.getContext("2d");

// Drawing state
let isPressed = false;
let size = 20;
let color = "#000000";
let x;
let y;

// Set up canvas for high DPI displays
function setupCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    ctx.scale(dpr, dpr);
    
    // Set canvas display size
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    
    // Configure drawing properties
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}

// =============== THEME MANAGEMENT ===============
function initTheme() {
    const savedTheme = localStorage.getItem('drawing-app-theme') || 'light';
    document.body.classList.toggle('dark-theme', savedTheme === 'dark');
    updateThemeIcon();
}

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('drawing-app-theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
    
    // Add smooth transition effect
    themeToggle.style.transform = 'scale(0.8) rotate(180deg)';
    setTimeout(() => {
        themeToggle.style.transform = 'scale(1) rotate(0deg)';
    }, 200);
}

function updateThemeIcon() {
    const isDark = document.body.classList.contains('dark-theme');
    themeIcon.className = isDark ? 'fas fa-moon' : 'fas fa-sun';
}

// =============== DRAWING FUNCTIONS ===============
function getCanvasPosition(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

function drawCircle(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, size / 2, 0, Math.PI * 2, true);
    ctx.fillStyle = color;
    ctx.fill();
}

function drawLine(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.stroke();
}

function updateSizeOnScreen() {
    sizeEl.innerText = size;
    updateBrushPreview();
    
    // Add scaling animation
    sizeEl.style.transform = "scale(1.2)";
    setTimeout(() => {
        sizeEl.style.transform = "scale(1)";
    }, 150);
}

function updateBrushPreview() {
    brushCircle.style.width = Math.max(10, Math.min(size, 50)) + 'px';
    brushCircle.style.height = Math.max(10, Math.min(size, 50)) + 'px';
    brushCircle.style.backgroundColor = color;
}

function clearCanvas() {
    const confirmClear = confirm("Are you sure you want to clear the canvas?");
    if (confirmClear) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Add flash effect
        canvas.style.opacity = "0.5";
        setTimeout(() => {
            canvas.style.opacity = "1";
        }, 100);
    }
}

// =============== MOUSE EVENTS ===============
canvas.addEventListener("mousedown", (e) => {
    isPressed = true;
    const pos = getCanvasPosition(e);
    x = pos.x;
    y = pos.y;
    
    // Draw initial dot
    drawCircle(x, y);
});

canvas.addEventListener("mouseup", () => {
    isPressed = false;
    x = undefined;
    y = undefined;
});

canvas.addEventListener("mousemove", (e) => {
    if (isPressed) {
        const pos = getCanvasPosition(e);
        const x2 = pos.x;
        const y2 = pos.y;

        drawCircle(x2, y2);
        drawLine(x, y, x2, y2);
        x = x2;
        y = y2;
    }
});

// =============== TOUCH EVENTS ===============
canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const pos = getCanvasPosition(touch);
    
    isPressed = true;
    x = pos.x;
    y = pos.y;
    
    // Draw initial dot
    drawCircle(x, y);
});

canvas.addEventListener("touchend", (e) => {
    e.preventDefault();
    isPressed = false;
    x = undefined;
    y = undefined;
});

canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (isPressed) {
        const touch = e.touches[0];
        const pos = getCanvasPosition(touch);
        const x2 = pos.x;
        const y2 = pos.y;

        drawCircle(x2, y2);
        drawLine(x, y, x2, y2);
        x = x2;
        y = y2;
    }
});

// =============== BUTTON EVENTS ===============
increaseBtn.addEventListener("click", () => {
    if (size < 100) {
        size += 5;
    }
    updateSizeOnScreen();
});

decreaseBtn.addEventListener("click", () => {
    if (size > 5) {
        size -= 5;
    }
    updateSizeOnScreen();
});

colorEl.addEventListener("change", (e) => {
    color = e.target.value;
    updateBrushPreview();
});

clearEl.addEventListener("click", clearCanvas);

themeToggle.addEventListener("click", toggleTheme);

// =============== KEYBOARD SHORTCUTS ===============
document.addEventListener("keydown", (e) => {
    // Clear canvas (Ctrl+C or Cmd+C)
    if ((e.ctrlKey || e.metaKey) && e.key === "c") {
        e.preventDefault();
        clearCanvas();
    }
    
    // Increase brush size
    if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        increaseBtn.click();
    }
    
    // Decrease brush size
    if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        decreaseBtn.click();
    }
    
    // Toggle theme (T key)
    if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        toggleTheme();
    }
    
    // Color shortcuts (1-9 keys for predefined colors)
    const colorMap = {
        '1': '#000000', // Black
        '2': '#ff0000', // Red
        '3': '#00ff00', // Green
        '4': '#0000ff', // Blue
        '5': '#ffff00', // Yellow
        '6': '#ff00ff', // Magenta
        '7': '#00ffff', // Cyan
        '8': '#ffa500', // Orange
        '9': '#800080'  // Purple
    };
    
    if (colorMap[e.key]) {
        e.preventDefault();
        color = colorMap[e.key];
        colorEl.value = color;
        updateBrushPreview();
    }
});

function downloadCanvas() {
    // Create a temporary canvas to ensure white background
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    
    // Fill with white background
    tempCtx.fillStyle = '#ffffff';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    // Draw the original canvas content on top
    tempCtx.drawImage(canvas, 0, 0);
    
    // Create download link
    const link = document.createElement('a');
    link.download = `drawing-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`;
    link.href = tempCanvas.toDataURL('image/png');
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Add download animation effect
    downloadEl.style.transform = "scale(0.8)";
    setTimeout(() => {
        downloadEl.style.transform = "scale(1)";
    }, 150);
}

downloadEl.addEventListener("click", downloadCanvas);

// Download canvas (Ctrl+S or Cmd+S)
if ((e.ctrlKey || e.metaKey) && e.key === "s") {
    e.preventDefault();
    downloadCanvas();
}

// =============== WINDOW EVENTS ===============
window.addEventListener('resize', () => {
    // Debounce resize events
    clearTimeout(window.resizeTimeout);
    window.resizeTimeout = setTimeout(() => {
        setupCanvas();
    }, 250);
});