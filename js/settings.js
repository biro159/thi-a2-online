// js/settings.js

// Lấy các phần tử DOM cần thiết
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const decreaseFontBtn = document.getElementById('decrease-font-btn');
const increaseFontBtn = document.getElementById('increase-font-btn');
const soundToggleBtn = document.getElementById('sound-toggle-btn'); // Nút mới
const body = document.body;

// Icons
const sunIcon = document.getElementById('theme-icon-sun');
const moonIcon = document.getElementById('theme-icon-moon');
const soundOnIcon = document.getElementById('sound-icon-on');
const soundOffIcon = document.getElementById('sound-icon-off');

// -- State (Trạng thái) --
const FONT_CLASSES = ['font-small', 'font-normal', 'font-large'];
let currentFontIndex = 1; 
export let isSoundEnabled = true; // ⭐ Trạng thái âm thanh (mặc định bật)


// --- Quản lý Âm thanh ---
function applySoundSetting(isEnabled) {
    isSoundEnabled = isEnabled;
    if (isEnabled) {
        soundOnIcon.classList.remove('hidden');
        soundOffIcon.classList.add('hidden');
    } else {
        soundOnIcon.classList.add('hidden');
        soundOffIcon.classList.remove('hidden');
    }
    localStorage.setItem('soundEnabled', isSoundEnabled); // Lưu lựa chọn
}

function toggleSound() {
    applySoundSetting(!isSoundEnabled);
}


// --- Quản lý Giao diện (Theme) ---
function applyTheme(theme) {
    if (theme === 'dark') {
        body.classList.add('dark-mode');
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    } else {
        body.classList.remove('dark-mode');
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    }
}

function toggleTheme() {
    const isDarkMode = body.classList.contains('dark-mode');
    const newTheme = isDarkMode ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
}

// --- Quản lý Cỡ chữ ---
function applyFontSize(sizeIndex) {
    FONT_CLASSES.forEach(cls => body.classList.remove(cls));
    
    if (FONT_CLASSES[sizeIndex] !== 'font-normal') {
        body.classList.add(FONT_CLASSES[sizeIndex]);
    }

    currentFontIndex = sizeIndex;
    localStorage.setItem('fontSize', FONT_CLASSES[sizeIndex]);

    decreaseFontBtn.disabled = (sizeIndex === 0);
    increaseFontBtn.disabled = (sizeIndex === FONT_CLASSES.length - 1);
}

function changeFontSize(direction) {
    const newIndex = currentFontIndex + direction;
    if (newIndex >= 0 && newIndex < FONT_CLASSES.length) {
        applyFontSize(newIndex);
    }
}

// --- Hàm Khởi tạo ---
export function initSettings() {
    // 1. Tải giao diện đã lưu
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);

    // 2. Tải cỡ chữ đã lưu
    const savedFontSize = localStorage.getItem('fontSize') || 'font-normal';
    const savedIndex = FONT_CLASSES.indexOf(savedFontSize);
    applyFontSize(savedIndex !== -1 ? savedIndex : 1);
    
    // 3. Tải cài đặt âm thanh đã lưu
    const savedSoundSetting = localStorage.getItem('soundEnabled');
    // Mặc định bật âm thanh nếu chưa có lựa chọn nào được lưu
    applySoundSetting(savedSoundSetting === null ? true : savedSoundSetting === 'true');

    // 4. Gắn sự kiện click cho các nút
    themeToggleBtn.addEventListener('click', toggleTheme);
    decreaseFontBtn.addEventListener('click', () => changeFontSize(-1));
    increaseFontBtn.addEventListener('click', () => changeFontSize(1));
    soundToggleBtn.addEventListener('click', toggleSound); // Gắn sự kiện cho nút mới
}