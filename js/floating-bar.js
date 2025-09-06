// js/floating-bar.js

import * as DOM from './dom.js';
import * as Actions from './actions.js';
import * as CONFIG from './config.js';
import * as Storage from './storage.js';
import { state } from './state.js';
import { loadRandomTestSet } from './api.js';

export function initFloatingBar() {
    const bar = document.getElementById('floating-bar');
    if (!bar) return;

    // 1. Logic ẩn/hiện thanh công cụ khi cuộn trang
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) { // Hiện ra sau khi cuộn 400px
            bar.classList.add('visible');
        } else {
            bar.classList.remove('visible');
        }
    });

    // 2. Logic cho các nút bấm
    const selectTestBtn = document.getElementById('fab-select-test');
    const incorrectBtn = document.getElementById('fab-incorrect');
    const randomBtn = document.getElementById('fab-random');

    // Nút "Chọn Đề"
    selectTestBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (DOM.testSelectionWrapper) {
            DOM.testSelectionWrapper.scrollIntoView({ behavior: 'smooth' });
        }
    });

    // Nút "Câu Sai"
    incorrectBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const incorrectIds = Storage.getIncorrectQuestionIds();
        if (incorrectIds.size === 0) {
            Swal.fire('Tuyệt vời!', 'Bạn không có câu nào sai để ôn tập.', 'success');
            return;
        }
        const incorrectQuestions = Array.from(incorrectIds)
            .map(id => state.allQuestions.find(q => q.id === id))
            .filter(q => q);
        
        Actions.selectTest(incorrectQuestions, -5, incorrectQuestions.length * 45, incorrectQuestions.length);
    });

    // Nút "Ngẫu Nhiên"
    randomBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const randomQuestions = await loadRandomTestSet();
        if (randomQuestions?.length > 0) {
            Actions.selectTest(randomQuestions, -1, CONFIG.TIME_LIMIT, CONFIG.QUESTIONS_PER_TEST);
        }
    });
}