import * as DOM from './dom.js';
import * as CONFIG from './config.js';
import { state } from './state.js';
import * as Actions from './actions.js';
import { loadRandomTestSet, loadCriticalQuestionsSet } from './api.js';
import * as Storage from './storage.js';
import { renderHistory } from './history.js';
import { isSoundEnabled } from './settings.js';

const mainViews = [
    DOM.infoSection,
    DOM.personalizationContainer,
    DOM.strategyGuideContainer,
    DOM.commitmentContainer,
    DOM.goalSettingContainer,
    DOM.historyContainer,
    DOM.guideBox,
    DOM.searchContainer,
    DOM.testSelectionWrapper,
    DOM.quizWrapper,
    DOM.resultWrapper,
    DOM.ratingWidget,
    DOM.achievementsContainer,
    DOM.donateBox,
    DOM.extraFeaturesBox,
    DOM.fbCommentsWrapper,
    DOM.floatingBar
];

export function switchView(viewToShow) {
    mainViews.forEach(view => {
        if(view) view.classList.add('hidden')
    });

    switch (viewToShow) {
        case 'home':
            DOM.infoSection.classList.remove('hidden');
            DOM.personalizationContainer.classList.remove('hidden');
            DOM.strategyGuideContainer.classList.remove('hidden');
            DOM.commitmentContainer.classList.remove('hidden');
            DOM.goalSettingContainer.classList.remove('hidden');
            DOM.historyContainer.classList.remove('hidden');
            DOM.guideBox.classList.remove('hidden');
            DOM.searchContainer.classList.remove('hidden');
            DOM.testSelectionWrapper.classList.remove('hidden');
            DOM.ratingWidget.classList.remove('hidden');
            DOM.achievementsContainer.classList.remove('hidden');
            DOM.donateBox.classList.remove('hidden');
            DOM.extraFeaturesBox.classList.remove('hidden');
            DOM.fbCommentsWrapper.classList.remove('hidden');
            DOM.floatingBar.classList.remove('hidden');
            break;
        case 'quiz':
            DOM.quizWrapper.classList.remove('hidden');
            break;
        case 'results':
            DOM.resultWrapper.classList.remove('hidden');
            DOM.ratingWidget.classList.remove('hidden');
            break;
    }
}

export function returnToSelectionAndScroll() {
    switchView('home');
    DOM.timerEl.classList.remove('hidden');
    DOM.submitBtn.classList.remove('hidden');
    state.isLearnMode = false;

    setTimeout(() => {
        renderTestSelection();
        renderHistory();
        DOM.testSelectionWrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const firstTestButton = DOM.testSelectionWrapper.querySelector('.test-select-btn');
        if (firstTestButton) {
            firstTestButton.focus({ preventScroll: false });
        }
    }, 150);
}

export function showTestSelectionScreen() {
    switchView('home');
    DOM.timerEl.classList.remove('hidden');
    DOM.submitBtn.classList.remove('hidden');
    state.isLearnMode = false;
    renderTestSelection();
    renderHistory();
}

const LOTTIE_INDEX_KEY = 'currentLottieIndex';
const TOTAL_LOTTIES = 10;
let currentAnimation = null;

function loadLottieAnimation() {
    const currentIndex = localStorage.getItem(LOTTIE_INDEX_KEY) || 1;
    let nextIndex = parseInt(currentIndex, 10) + 1;
    if (nextIndex > TOTAL_LOTTIES) {
        nextIndex = 1;
    }
    localStorage.setItem(LOTTIE_INDEX_KEY, nextIndex);

    const lottieUrl = `lottie/${currentIndex}.json`;
    if (currentAnimation) {
        currentAnimation.destroy();
    }
    currentAnimation = lottie.loadAnimation({
        container: DOM.lottieAnimation,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: lottieUrl
    });
}

function createTestItem(config) {
    const itemContainer = document.createElement('div');
    itemContainer.className = 'test-set-item';

    const testButton = document.createElement('button');
    testButton.className = 'test-select-btn';
    testButton.textContent = config.testText;
    testButton.disabled = !!config.disabled;
    testButton.onclick = config.onTestClick;

    const learnButton = document.createElement('button');
    learnButton.className = 'learn-btn';
    learnButton.textContent = 'Học';
    learnButton.disabled = !!config.disabled;
    learnButton.onclick = config.onLearnClick;

    itemContainer.appendChild(testButton);
    itemContainer.appendChild(learnButton);
    return itemContainer;
}

export function renderTestSelection() {
    loadLottieAnimation();

    const fixedTestGrid = document.getElementById('fixed-test-grid');
    const specialTestGrid = document.getElementById('special-test-grid');
    const viewMoreFixedBtn = document.getElementById('view-more-fixed-btn');
    const viewMoreSpecialBtn = document.getElementById('view-more-special-btn');

    fixedTestGrid.innerHTML = '';
    specialTestGrid.innerHTML = '';
    
    const INITIAL_FIXED_SHOW = 4;
    let isFixedExpanded = false;

    const allFixedTestItems = state.allQuestionSets.map((questionSet, index) => {
        return createTestItem({
            testText: `Thi Bộ đề số ${index + 1}`,
            onTestClick: () => Actions.selectTest(questionSet, index + 1, CONFIG.TIME_LIMIT, CONFIG.QUESTIONS_PER_TEST),
            onLearnClick: () => Actions.startLearnMode(questionSet, index + 1)
        });
    });
    
    function renderFixedTests() {
        fixedTestGrid.innerHTML = '';
        const itemsToShow = isFixedExpanded ? allFixedTestItems.length : INITIAL_FIXED_SHOW;
        allFixedTestItems.slice(0, itemsToShow).forEach(item => fixedTestGrid.appendChild(item));
        
        if (allFixedTestItems.length <= INITIAL_FIXED_SHOW) {
            viewMoreFixedBtn.classList.add('hidden');
        } else {
            viewMoreFixedBtn.classList.remove('hidden');
            viewMoreFixedBtn.innerHTML = isFixedExpanded ? '▲ Thu gọn' : '▼ Xem thêm';
        }
    }
    viewMoreFixedBtn.onclick = () => { isFixedExpanded = !isFixedExpanded; renderFixedTests(); };
    renderFixedTests();

    const INITIAL_SPECIAL_SHOW = 4;
    let isSpecialExpanded = false;

    const theoryQuestions = state.allQuestions.filter(q => ['khai_niem_va_quy_tac', 'van_hoa_giao_thong', 'ky_thuat_lai_xe'].includes(q.category));
    const signQuestions = state.allQuestions.filter(q => q.category === 'bien_bao');
    const situationQuestions = state.allQuestions.filter(q => q.category === 'sa_hinh');
    const incorrectIds = Storage.getIncorrectQuestionIds();
    const allSpecialTestItems = [];

    const randomItem = createTestItem({
        testText: 'Bộ Đề Ngẫu Nhiên',
        onTestClick: async () => {
            const randomQuestions = await loadRandomTestSet();
            if (randomQuestions?.length > 0) {
                Actions.selectTest(randomQuestions, -1, CONFIG.TIME_LIMIT, CONFIG.QUESTIONS_PER_TEST);
            }
        },
        onLearnClick: async () => {
            const randomQuestions = await loadRandomTestSet();
            if (randomQuestions?.length > 0) {
                Actions.startLearnMode(randomQuestions, 'Ngẫu Nhiên');
            }
        }
    });
    allSpecialTestItems.push(randomItem);

    allSpecialTestItems.push(createTestItem({
        testText: `Thi Lý Thuyết (${theoryQuestions.length} câu)`,
        onTestClick: () => Actions.selectTest(theoryQuestions, -6, theoryQuestions.length * 45, theoryQuestions.length),
        onLearnClick: () => Actions.startLearnMode(theoryQuestions, 'Lý Thuyết')
    }));

    allSpecialTestItems.push(createTestItem({
        testText: `Thi Biển Báo (${signQuestions.length} câu)`,
        onTestClick: () => Actions.selectTest(signQuestions, -7, signQuestions.length * 45, signQuestions.length),
        onLearnClick: () => Actions.startLearnMode(signQuestions, 'Biển Báo')
    }));

    allSpecialTestItems.push(createTestItem({
        testText: `Thi Sa Hình (${situationQuestions.length} câu)`,
        onTestClick: () => Actions.selectTest(situationQuestions, -8, situationQuestions.length * 45, situationQuestions.length),
        onLearnClick: () => Actions.startLearnMode(situationQuestions, 'Sa Hình')
    }));
    
    allSpecialTestItems.push(createTestItem({
        testText: '20 Câu Điểm Liệt',
        onTestClick: () => {
            const criticalQuestions = loadCriticalQuestionsSet();
            if (criticalQuestions?.length > 0) {
                Actions.selectTest(criticalQuestions, -3, CONFIG.CRITICAL_QUESTIONS_TIME_LIMIT, CONFIG.CRITICAL_QUESTIONS_COUNT);
            }
        },
        onLearnClick: () => {
            const criticalQuestions = loadCriticalQuestionsSet();
            if (criticalQuestions?.length > 0) {
                Actions.startLearnMode(criticalQuestions, 'Điểm Liệt');
            }
        }
    }));
    
    allSpecialTestItems.push(createTestItem({
        testText: `Thi Các Câu Sai (${incorrectIds.size} câu)`,
        disabled: incorrectIds.size === 0,
        onTestClick: () => {
            const currentIncorrectIds = Storage.getIncorrectQuestionIds();
            const incorrectQuestions = Array.from(currentIncorrectIds).map(id => state.allQuestions.find(q => q.id === id)).filter(q => q);
            if (incorrectQuestions.length > 0) {
                Actions.selectTest(incorrectQuestions, -5, incorrectQuestions.length * 45, incorrectQuestions.length);
            } else {
                Swal.fire('Hoàn tất!', 'Bạn đã trả lời đúng hết các câu đã từng sai.', 'success');
            }
        },
        onLearnClick: () => {
            const currentIncorrectIds = Storage.getIncorrectQuestionIds();
            const incorrectQuestions = Array.from(currentIncorrectIds).map(id => state.allQuestions.find(q => q.id === id)).filter(q => q);
            if (incorrectQuestions.length > 0) {
                Actions.startLearnMode(incorrectQuestions, 'Các Câu Sai');
            } else {
                Swal.fire('Hoàn tất!', 'Bạn đã trả lời đúng hết các câu đã từng sai.', 'success');
            }
        }
    }));

    allSpecialTestItems.push(createTestItem({
        testText: `Thi Full Bộ Đề (${state.allQuestions.length} câu)`,
        onTestClick: async () => {
            const result = await Swal.fire({ title: 'Xác nhận thi Full Bộ Đề?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Bắt đầu thi!', cancelButtonText: 'Để sau' });
            if (result.isConfirmed) {
                Actions.selectTest(state.allQuestions, -4, CONFIG.FULL_TEST_TIME_LIMIT, state.allQuestions.length);
            }
        },
        onLearnClick: () => Actions.startLearnMode(state.allQuestions, 'Full Bộ Đề')
    }));

    const speedRunBtn = document.createElement('button');
    speedRunBtn.className = 'test-select-btn';
    speedRunBtn.textContent = 'Thi Tốc Độ (25 câu / 5 phút)';
    speedRunBtn.onclick = async () => {
        const randomQuestions = await loadRandomTestSet();
        if (randomQuestions?.length > 0) {
            Actions.selectTest(randomQuestions, -2, CONFIG.SPEED_RUN_TIME_LIMIT, CONFIG.QUESTIONS_PER_TEST);
        }
    };
    allSpecialTestItems.push(speedRunBtn);

    function renderSpecialTests() {
        specialTestGrid.innerHTML = '';
        const itemsToShow = isSpecialExpanded ? allSpecialTestItems.length : INITIAL_SPECIAL_SHOW;
        allSpecialTestItems.slice(0, itemsToShow).forEach(item => specialTestGrid.appendChild(item));

        if (allSpecialTestItems.length <= INITIAL_SPECIAL_SHOW) {
            viewMoreSpecialBtn.classList.add('hidden');
        } else {
            viewMoreSpecialBtn.classList.remove('hidden');
            viewMoreSpecialBtn.innerHTML = isSpecialExpanded ? '▲ Thu gọn' : '▼ Xem thêm';
        }
    }
    viewMoreSpecialBtn.onclick = () => { isSpecialExpanded = !isSpecialExpanded; renderSpecialTests(); };
    renderSpecialTests();
}

export function renderQuestion() {
    const question = state.currentTestQuestions[state.currentQuestionIndex];
    if (!question) {
        DOM.questionTextEl.innerHTML = "Lỗi: Không thể tải câu hỏi.";
        DOM.answersGridEl.innerHTML = '';
        return;
    };
    const isAnsweredInLearnMode = state.isLearnMode && state.userAnswers[state.currentQuestionIndex] !== null;
    DOM.currentQNumEl.textContent = state.currentQuestionIndex + 1;
    let questionHTML = question.question;
    if (question.isThrottlingQuestion === true) {
        questionHTML += `<span class="critical-question-marker">Điểm liệt</span>`;
    }
    DOM.questionTextEl.innerHTML = questionHTML;

    const hasImage = question.image && question.image !== "0.jpg";
    if (hasImage) {
        DOM.questionImageEl.src = `images/${question.image}`;
        DOM.questionImageContainer.style.display = 'block';
    } else {
        DOM.questionImageContainer.style.display = 'none';
    }

    DOM.answersGridEl.innerHTML = '';
    const answers = question.options || [];
    answers.forEach((answer, answerIndex) => {
        if (!answer) return;
        const button = document.createElement('button');
        button.className = 'answer-btn';
        button.innerHTML = `<div class="option-circle"></div><span class="option-text"><b>${answerIndex + 1}.</b> ${answer}</span>`;
        button.onclick = () => Actions.selectAnswer(answerIndex);
        if (isAnsweredInLearnMode) {
            const correctIndex = Number(question.correctAnswer);
            const userChoice = state.userAnswers[state.currentQuestionIndex];
            if (answerIndex === correctIndex) {
                button.classList.add('correct');
            }
            if (answerIndex === userChoice && answerIndex !== correctIndex) {
                button.classList.add('incorrect');
            }
            button.disabled = true;
        } else {
            if (state.userAnswers[state.currentQuestionIndex] === answerIndex) {
                button.classList.add('selected');
            }
        }
        DOM.answersGridEl.appendChild(button);
    });
    
    updateNavButtons();
    updateQuestionNav();
}

export function showResults(score, criticalFail, isPass, requiredScore, testTitle) {
    if (isSoundEnabled) {
        const soundToPlay = isPass ? '/sounds/correct.mp3' : '/sounds/incorrect.mp3';
        try {
            new Audio(soundToPlay).play();
        } catch (error) {
            console.error("Không thể phát âm thanh kết quả:", error);
        }
    }

    switchView('results');
    const failIcon = `<svg class="fail" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    const passIcon = `<svg class="pass" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    
    DOM.resultTitle.classList.remove('pass', 'fail');
    DOM.resultCriticalInfo.textContent = '';

    if (isPass) {
        DOM.resultIcon.innerHTML = passIcon;
        DOM.resultTitle.textContent = "CHÚC MỪNG, BẠN ĐÃ ĐẠT!";
        DOM.resultTitle.classList.add('pass');
        DOM.resultDetails.textContent = `Điểm số của bạn: ${score}/${state.currentTestQuestions.length}.`;
    } else {
        DOM.resultIcon.innerHTML = failIcon;
        DOM.resultTitle.textContent = "KHÔNG ĐẠT";
        DOM.resultTitle.classList.add('fail');
        DOM.resultDetails.textContent = `Điểm của bạn: ${score}/${state.currentTestQuestions.length}.`;
        
        let failReason = '';
        if (criticalFail) {
            failReason = "Lý do: Trả lời sai câu hỏi điểm liệt.";
        } else {
            failReason = `Bạn cần đạt tối thiểu ${requiredScore}/${state.currentTestQuestions.length}.`;
        }
        DOM.resultCriticalInfo.textContent = failReason;
    }

    if (testTitle) {
        DOM.backToSelectionBtn.innerHTML = `Chọn bộ đề khác <br><small>(Vừa thi: ${testTitle})</small>`;
    } else {
        DOM.backToSelectionBtn.textContent = 'Chọn bộ đề khác';
    }
    
    renderReview();

    const allFeedbackContainers = DOM.reviewSection.querySelectorAll('.explanation-feedback');
    allFeedbackContainers.forEach(container => {
        const feedbackText = container.querySelector('.feedback-text');
        const buttons = container.querySelectorAll('.feedback-btn');

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                container.classList.add('rated');
                feedbackText.textContent = 'Cảm ơn bạn đã phản hồi!';
                buttons.forEach(btn => btn.disabled = true);
            }, { once: true });
        });
    });

    const originalActions = DOM.resultWrapper.querySelector('.result-actions');
    const clonedActions = originalActions.cloneNode(true);
    
    clonedActions.querySelector('#print-btn').addEventListener('click', () => window.print());
    clonedActions.querySelector('#review-btn').style.display = 'none';
    clonedActions.querySelector('#retake-btn').addEventListener('click', Actions.retakeQuiz);
    clonedActions.querySelector('#back-to-selection-btn').addEventListener('click', () => {
        // --- GỬI SỰ KIỆN CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'choose_other_quiz');
        }
        // --- KẾT THÚC ---
        returnToSelectionAndScroll();
    });

    clonedActions.classList.add('cloned-actions');
    DOM.reviewContainer.appendChild(clonedActions);
    
    DOM.reviewContainer.classList.remove('hidden');
    DOM.reviewBtn.textContent = 'Ẩn đáp án';
    DOM.reviewContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function renderReview() {
    const oldCloned = DOM.reviewContainer.querySelector('.cloned-actions');
    if(oldCloned) {
        oldCloned.remove();
    }

    DOM.reviewSection.innerHTML = '';
    state.currentTestQuestions.forEach((q, index) => {
        const userAnswerIndex = state.userAnswers[index];
        const correctIndex = q.correctAnswer;
        const reviewItem = document.createElement('div');
        reviewItem.className = 'review-item';
        const isCritical = q.isThrottlingQuestion === true;
        let questionHTML = `<div class="review-question"><p><b>Câu ${index + 1}:</b> ${q.question} ${isCritical ? `<span class="critical-question-marker">Điểm liệt</span>` : ''}</p>${q.image && q.image !== '0.jpg' ? `<img src="images/${q.image}" class="review-image" alt="Hình minh họa câu ${index+1}">` : ''}</div>`;
        let answersHTML = '<div class="review-answers">';
        const answers = q.options || [];
        answers.forEach((answer, ansIndex) => {
            if (!answer) return;
            const isCorrect = ansIndex === Number(correctIndex);
            const isUserChoice = ansIndex === userAnswerIndex;
            let answerClass = 'answer-btn';
            let iconHTML = '';
            if (isCorrect) {
                answerClass += ' correct';
                iconHTML = '✓';
            }
            if (isUserChoice && !isCorrect) {
                answerClass += ' incorrect';
                iconHTML = '✗';
            }
            answersHTML += `<div class="${answerClass}"><div class="option-circle">${iconHTML}</div><span class="option-text">${answer}</span></div>`;
        });
        answersHTML += '</div>';
        
        let extraInfoHTML = '';
        if (q.giaithich) {
            const shareIconSvg = `<svg style="width: 1em; height: 1em;" fill="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"></path></svg>`;

            extraInfoHTML += `
                <div class="explanation">
                    <p><b>Giải thích:</b> ${q.giaithich}</p>
                    <div class="explanation-actions">
                        <div class="explanation-feedback">
                            <span class="feedback-text">Giải thích này có hữu ích?</span>
                            <button class="feedback-btn" aria-label="Hữu ích">👍</button>
                            <button class="feedback-btn" aria-label="Không hữu ích">👎</button>
                        </div>
                        <button class="share-explanation-btn" onclick="window.shareQuestionById(${q.id})">
                            ${shareIconSvg}
                            <span>Chia sẻ</span>
                        </button>
                    </div>
                </div>`;
        }
        if (userAnswerIndex === undefined || userAnswerIndex === null) {
             extraInfoHTML += `<p class="unanswered">Bạn chưa trả lời câu này.</p>`;
        }
        reviewItem.innerHTML = questionHTML + answersHTML + extraInfoHTML;
        DOM.reviewSection.appendChild(reviewItem);
    });
}

function updateNavButtons() {
    const totalQuestions = state.currentTestQuestions ? state.currentTestQuestions.length : 0;
    
    if (totalQuestions === 0) {
        DOM.prevBtn.disabled = true;
        DOM.nextBtn.disabled = true;
        return;
    }

    DOM.prevBtn.disabled = (state.currentQuestionIndex === 0);
    DOM.nextBtn.disabled = (state.currentQuestionIndex === totalQuestions - 1);
}

export function renderQuestionNav() {
    const navArea = DOM.questionNavigationArea;
    navArea.innerHTML = ''; 
    const totalQuestions = state.currentTestQuestions.length;
    if (totalQuestions > 50) {
        navArea.innerHTML = `<p class="question-nav-title">Chuyển đến câu:</p>`;
        const accordionContainer = document.createElement('div');
        accordionContainer.className = 'accordion-container';
        const chunkSize = 50;
        for (let i = 0; i < totalQuestions; i += chunkSize) {
            const start = i + 1;
            const end = Math.min(i + chunkSize, totalQuestions);
            const header = document.createElement('button');
            header.className = 'accordion-header';
            header.innerHTML = `Câu ${start} - ${end} <span class="accordion-icon">+</span>`;
            const content = document.createElement('div');
            content.className = 'accordion-content hidden';
            const grid = document.createElement('div');
            grid.className = 'question-nav-grid';
            for (let j = i; j < end; j++) {
                const button = document.createElement('button');
                button.className = 'question-nav-btn';
                button.textContent = j + 1;
                button.onclick = () => Actions.goToQuestion(j);
                grid.appendChild(button);
            }
            content.appendChild(grid);
            accordionContainer.appendChild(header);
            accordionContainer.appendChild(content);
            header.addEventListener('click', () => {
                const isActive = header.classList.contains('active');
                navArea.querySelectorAll('.accordion-header').forEach(h => {
                    h.classList.remove('active');
                    h.querySelector('.accordion-icon').textContent = '+';
                });
                navArea.querySelectorAll('.accordion-content').forEach(c => c.classList.add('hidden'));
                if (!isActive) {
                    header.classList.add('active');
                    content.classList.remove('hidden');
                    header.querySelector('.accordion-icon').textContent = '-';
                }
            });
        }
        navArea.appendChild(accordionContainer);
    } else {
        navArea.innerHTML = `<p class="question-nav-title">Chuyển đến câu:</p><div class="question-nav-grid"></div>`;
        const grid = navArea.querySelector('.question-nav-grid');
        for (let i = 0; i < totalQuestions; i++) {
            const button = document.createElement('button');
            button.className = 'question-nav-btn';
            button.textContent = i + 1;
            button.onclick = () => Actions.goToQuestion(i);
            grid.appendChild(button);
        }
    }
    updateQuestionNav();
}

export function updateQuestionNav() {
    const allNavButtons = DOM.questionNavigationArea.querySelectorAll('.question-nav-btn');
    allNavButtons.forEach(btn => {
        const index = parseInt(btn.textContent, 10) - 1;
        btn.classList.remove('answered', 'current');
        if (state.userAnswers[index] !== null && state.userAnswers[index] !== undefined) {
            btn.classList.add('answered');
        }
        if (index === state.currentQuestionIndex) {
            btn.classList.remove('answered');
            btn.classList.add('current');
        }
    });
}

export function updateTimerDisplay(timeLeft) {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    DOM.timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function toggleTimerWarning(shouldWarn) {
    if (shouldWarn) {
        DOM.timerEl.classList.add('timer-warning');
    } else {
        DOM.timerEl.classList.remove('timer-warning');
    }
}

export function updateProgressBar() {
    const answeredCount = state.userAnswers.filter(answer => answer !== null && answer !== undefined).length;
    const totalCount = state.currentTestQuestions.length;
    const percentage = totalCount > 0 ? (answeredCount / totalCount) * 100 : 0;
    if (DOM.progressBar) {
        DOM.progressBar.style.width = `${percentage}%`;
    }
}