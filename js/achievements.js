// js/achievements.js

import { state } from './state.js';
import { getHistory } from './history.js';

const ACHIEVEMENT_KEY = 'gplxA1Achievements';

let allAchievements = [
    { id: "PASSED_FIRST_TEST", title: "Lần Đầu Vượt Ải", description: "Chúc mừng bạn đã vượt qua bài thi đầu tiên!", icon: "🎓", unlocked: false },
    { id: "PERFECT_SCORE", title: "Điểm Tuyệt Đối", description: "Đạt điểm tuyệt đối trong một bài thi.", icon: "🎯", unlocked: false },
    { id: "SPEED_RUNNER", title: "Tốc Độ Bàn Thờ", description: "Hoàn thành một bài thi bất kỳ trong vòng 5 phút.", icon: "⚡", unlocked: false },
    { id: "COMEBACK_KID", title: "Học Từ Lỗi Sai", description: "Vượt qua bài thi ôn tập các câu bạn đã trả lời sai.", icon: "🧠", unlocked: false },
    { id: "VUA_BIEN_BAO", title: "Vua Biển Báo", description: "Trả lời đúng 100% các câu hỏi về biển báo trong một bài thi đã ĐẠT.", icon: "🏆", unlocked: false },
    { id: "CHUYEN_GIA_SA_HINH", title: "Chuyên Gia Sa Hình", description: "Vượt qua bài thi về sa hình với điểm tuyệt đối.", icon: "🗺️", unlocked: false },
    { id: "CU_DEM", title: "Cú Đêm", description: "Hoàn thành một bài thi trong khoảng thời gian từ 0-4h sáng.", icon: "🦉", unlocked: false },
    { id: "THROTTLING_MASTER", title: "Chuyên Gia Điểm Liệt", description: "Vượt qua bài thi 20 câu điểm liệt.", icon: "🚦", unlocked: false },
    { id: "HARD_WORKER", title: "Ong Chăm Chỉ", description: "Vượt qua tất cả các bộ đề thi cố định.", icon: "🐝", unlocked: false },
    { id: "STREAK_3", title: "Bắt Đầu Nóng Máy", description: "Vượt qua 3 bài thi gần nhất liên tiếp.", icon: "🔥", unlocked: false },
];

function loadAchievements() {
    const saved = localStorage.getItem(ACHIEVEMENT_KEY);
    if (saved) {
        const savedAchievements = JSON.parse(saved);
        allAchievements.forEach(ach => {
            const savedAch = savedAchievements.find(sa => sa.id === ach.id);
            if (savedAch) {
                ach.unlocked = savedAch.unlocked;
            }
        });
    }
}

function saveAchievements() {
    localStorage.setItem(ACHIEVEMENT_KEY, JSON.stringify(allAchievements));
}

export function unlockAchievement(id) {
    const achievement = allAchievements.find(ach => ach.id === id);
    if (achievement && !achievement.unlocked) {
        achievement.unlocked = true;
        saveAchievements();

        // --- GỬI SỰ KIỆN CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'unlock_achievement', {
                'achievement_id': achievement.id,
                'achievement_title': achievement.title
            });
        }
        // --- KẾT THÚC ---

        try {
            const audio = new Audio('/sounds/achievement.mp3');
            audio.play();
        } catch (error) {
            console.error("Không thể phát âm thanh achievement:", error);
        }

        if (typeof confetti === 'function') {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }

        Swal.fire({
            toast: false,
            iconHtml: `<div style="font-size: 4rem; margin-bottom: 0.5rem;">${achievement.icon}</div>`,
            title: `ĐÃ MỞ KHÓA THÀNH TÍCH!`,
            html: `<div style="font-size: 1.5rem; font-weight: bold; margin-bottom: 0.5rem; color: #ffc107;">${achievement.title}</div>
                   <div style="font-size: 1.1rem; opacity: 0.9;">${achievement.description}</div>`,
            position: 'center',
            showConfirmButton: false,
            timer: 5000,
            timerProgressBar: true,
            customClass: {
                popup: 'achievement-popup',
                title: 'achievement-popup-title',
                htmlContainer: 'achievement-popup-html'
            }
        });

        renderAchievements();
    }
}

export function checkAchievements(eventData) {
    if (eventData.event !== 'submitted_quiz' || !eventData.result.isPass) {
        return;
    }

    const { result, testIndex, duration } = eventData;
    const history = getHistory();
    const passedHistory = history.filter(h => h.passed);

    if (passedHistory.length === 1) {
        unlockAchievement("PASSED_FIRST_TEST");
    }

    if (result.score === result.totalQuestions) {
        unlockAchievement("PERFECT_SCORE");
    }

    if (duration < 300) {
        unlockAchievement("SPEED_RUNNER");
    }
    
    if (testIndex === -5) {
        unlockAchievement("COMEBACK_KID");
    }

    const signQuestionsInTest = state.currentTestQuestions.filter(q => q.category === 'bien_bao');
    if (signQuestionsInTest.length > 0) {
        const allSignsCorrect = signQuestionsInTest.every(q => {
            const questionIndex = state.currentTestQuestions.findIndex(tq => tq.id === q.id);
            return state.userAnswers[questionIndex] === Number(q.correctAnswer);
        });
        if (allSignsCorrect) {
            unlockAchievement("VUA_BIEN_BAO");
        }
    }

    if (testIndex === -8 && result.score === result.totalQuestions) {
        unlockAchievement("CHUYEN_GIA_SA_HINH");
    }

    const currentHour = new Date().getHours();
    if (currentHour >= 0 && currentHour < 4) {
        unlockAchievement("CU_DEM");
    }
    
    if (testIndex === -3) {
        unlockAchievement("THROTTLING_MASTER");
    }
    
    const passedFixedTests = new Set(passedHistory.filter(h => h.testName.includes("Bộ đề số")).map(h => h.testName));
    if (state.allQuestionSets.length > 0 && passedFixedTests.size === state.allQuestionSets.length) {
        unlockAchievement("HARD_WORKER");
    }

    const recentHistory = history.slice(0, 3);
    if (recentHistory.length === 3 && recentHistory.every(h => h.passed)) {
        unlockAchievement("STREAK_3");
    }
}

export function renderAchievements() {
    const container = document.getElementById('achievements-container');
    if (!container) return;

    const savedName = localStorage.getItem('gplxA1UserName');
    let titleHTML = savedName 
        ? `<h2>Thành Tích và Huy Hiệu Của ${savedName} 🏆</h2>` 
        : '<h2>Thành tích & Huy hiệu 🏆</h2>';
    
    container.innerHTML = titleHTML;

    const grid = document.createElement('div');
    grid.className = 'achievements-grid';

    allAchievements.forEach(ach => {
        const item = document.createElement('div');
        item.className = 'achievement-item';
        if (ach.unlocked) {
            item.classList.add('unlocked');
        }

        item.innerHTML = `
            <div class="achievement-icon">${ach.icon}</div>
            <div class="achievement-tooltip">
                <h3>${ach.title}</h3>
                <p>${ach.description}</p>
            </div>
        `;
        grid.appendChild(item);
    });

    container.appendChild(grid);
}

export function initAchievements() {
    loadAchievements();
    renderAchievements();

    const allAchievementItems = document.querySelectorAll('.achievement-item');

    allAchievementItems.forEach(item => {
        item.addEventListener('mouseenter', () => item.classList.add('show-tooltip'));
        item.addEventListener('mouseleave', () => item.classList.remove('show-tooltip'));
        
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            allAchievementItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('show-tooltip');
                }
            });
            item.classList.toggle('show-tooltip');
        });
    });

    document.addEventListener('click', () => {
        allAchievementItems.forEach(item => item.classList.remove('show-tooltip'));
    });
}