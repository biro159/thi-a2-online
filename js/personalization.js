// js/personalization.js

import * as DOM from './dom.js';

const USER_NAME_KEY = 'gplxA2UserName';

/**
 * Hiển thị lời chào cho người dùng cũ
 * @param {string} name - Tên của người dùng
 */
function displayWelcomeMessage(name) {
    DOM.userNameDisplay.textContent = name;
    DOM.userPrompt.classList.add('hidden');
    DOM.welcomeBackBanner.classList.remove('hidden');
    DOM.personalizationContainer.classList.remove('hidden');
}

/**
 * Lưu tên và hiển thị lời chào
 */
function saveNameAndWelcome() {
    const userName = DOM.nameInput.value.trim();
    if (userName) {
        // --- GỬI SỰ KIỆN CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'save_name', {
                'character_length': userName.length
            });
        }
        // --- KẾT THÚC ---
        localStorage.setItem(USER_NAME_KEY, userName);
        displayWelcomeMessage(userName);
        document.dispatchEvent(new Event('usernameChanged'));
    } else {
        DOM.nameInput.focus();
    }
}

/**
 * Khởi tạo tính năng cá nhân hóa
 */
export function initPersonalization() {
    const savedName = localStorage.getItem(USER_NAME_KEY);

    if (savedName) {
        displayWelcomeMessage(savedName);
    } else {
        DOM.welcomeBackBanner.classList.add('hidden');
        DOM.userPrompt.classList.remove('hidden');
        DOM.personalizationContainer.classList.remove('hidden');
    }

    DOM.saveNameBtn.addEventListener('click', saveNameAndWelcome);
    
    DOM.nameInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            saveNameAndWelcome();
        }
    });
}