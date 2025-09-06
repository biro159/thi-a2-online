import * as DOM from './dom.js';
import * as CONFIG from './config.js';
import { state } from './state.js';
import * as Render from './render.js';
import { calculateResults } from './scoring.js';
import { loadRandomTestSet, loadCriticalQuestionsSet } from './api.js';
import * as Storage from './storage.js';
import { addHistoryEntry } from './history.js';
import { isSoundEnabled } from './settings.js';
import { checkAchievements } from './achievements.js';

// Hàm xử lý sự kiện bấm phím
function handleKeyPress(e) {
    // Nếu không trong màn hình thi hoặc đang ở chế độ học thì không làm gì cả
    if (DOM.quizWrapper.classList.contains('hidden') || state.isLearnMode) {
        return;
    }

    // Chặn hành vi mặc định của phím Enter (thường là submit form)
    if (e.key === 'Enter') {
        e.preventDefault();
    }

    switch (e.key) {
        // Chọn đáp án 1, 2, 3, 4
        case '1':
        case '2':
        case '3':
        case '4':
            const answerIndex = parseInt(e.key, 10) - 1; 
            const currentQuestion = state.currentTestQuestions[state.currentQuestionIndex];
            if (currentQuestion && currentQuestion.options[answerIndex]) {
                selectAnswer(answerIndex);
            }
            break;
        
        // Chuyển câu tiếp theo
        case 'ArrowRight':
        case 'ArrowUp':
        case 'Enter':
            nextQuestion();
            break;
        
        // Quay lại câu trước
        case 'ArrowLeft':
        case 'ArrowDown':
            prevQuestion();
            break;
    }
}

function showCorrectAnswerPopup(question, isComplete = false, isSingleQuestionSession = false) {
    const correctAnswerText = question.options[question.correctAnswer];
    Swal.fire({
        title: 'Đúng rồi!',
        html: `<div style="text-align: left; margin-top: 1rem;"><p><b>Đáp án đúng:</b> ${Number(question.correctAnswer) + 1}. ${correctAnswerText}</p>${question.giaithich ? `<p><b>Giải thích:</b> ${question.giaithich}</p>` : ''}</div>`,
        icon: 'success',
        confirmButtonText: 'Tiếp Tục',
        customClass: { popup: 'correct-popup', confirmButton: 'correct-btn' }
    }).then(() => {
        if (isSingleQuestionSession) {
            Render.returnToSelectionAndScroll();
        } else if (isComplete) {
            showLearnModeCompletionPopup();
        } else {
            nextQuestion();
        }
    });
}

function showIncorrectAnswerPopup(question) {
    const correctAnswerText = question.options[question.correctAnswer];
    return Swal.fire({
        title: 'Sai rồi!',
        html: `<div style="text-align: left; margin-top: 1rem;"><p><b>Đáp án đúng:</b> ${Number(question.correctAnswer) + 1}. ${correctAnswerText}</p>${question.giaithich ? `<p><b>Giải thích:</b> ${question.giaithich}</p>` : ''}</div>`,
        icon: 'error',
        confirmButtonText: 'OK, tôi đã hiểu',
        customClass: { popup: 'incorrect-popup', confirmButton: 'incorrect-btn' }
    });
}

function showLearnModeCompletionPopup() {
    Swal.fire({
        title: 'Hoàn thành!',
        text: "Chúc mừng bạn đã học xong bộ đề này. Bạn muốn làm gì tiếp theo?",
        icon: 'success',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#aaa',
        denyButtonColor: '#16a34a',
        confirmButtonText: 'Chọn bộ đề khác',
        cancelButtonText: 'Ở lại xem',
        showDenyButton: true,
        denyButtonText: 'Học lại bộ đề này'
    }).then((result) => {
        if (result.isConfirmed) {
            Render.returnToSelectionAndScroll();
        } else if (result.isDenied) {
            startLearnMode(state.currentTestQuestions, state.currentTestIndex);
        }
    });
}

function checkAndShowEarlyExitButton() {
    if (!state.isLearnMode) return;
    
    if (state.currentTestIndex === 'Câu hỏi được chia sẻ') return;

    const answeredCount = state.userAnswers.filter(a => a !== null).length;
    const totalQuestions = state.currentTestQuestions.length;

    const MIN_QUESTIONS = 10;
    const MIN_PERCENTAGE = 0.20; 

    if (answeredCount >= MIN_QUESTIONS && (answeredCount / totalQuestions) >= MIN_PERCENTAGE) {
        DOM.earlyExitLearnBtn.classList.remove('hidden');
    }
}

export function shareCurrentQuestion() {
    if (state.currentTestQuestions.length === 0) return;

    const currentQuestion = state.currentTestQuestions[state.currentQuestionIndex];
    const shareId = currentQuestion.id;

    if (shareId === undefined || shareId === null) {
        Swal.fire('Lỗi', 'Không thể tìm thấy ID câu hỏi để tạo link.', 'error');
        return;
    }

    const baseUrl = window.location.origin + window.location.pathname;
    const shareUrl = `${baseUrl}?share_question=${shareId}`;

    navigator.clipboard.writeText(shareUrl).then(() => {
        // --- GỬI SỰ KIỆN CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'share_question', {
                'question_id': shareId
            });
        }
        // --- KẾT THÚC ---
        Swal.fire({
            title: 'Đã sao chép link câu hỏi!',
            text: 'Hãy chia sẻ nó với bạn bè',
            icon: 'success'
        });
    });
}

export function selectTest(questionsForThisTest, testIndex, timeLimit, questionCount) {
    state.isLearnMode = false;
    Render.switchView('quiz');
    
    const testTitle = getTestTitle(testIndex, questionCount, timeLimit);

    // --- GỬI SỰ KIỆN BẮT ĐẦU THI CHO GA4 ---
    if (typeof gtag === 'function') {
        gtag('event', 'start_quiz', {
            'quiz_type': 'Thi Thử',
            'quiz_name': testTitle
        });
    }
    // --- KẾT THÚC ---

    startQuiz(questionsForThisTest, testTitle, timeLimit, questionCount, testIndex);
}

export function startLearnMode(questions, learnIndex) {
    state.isLearnMode = true;
    Render.switchView('quiz');
    
    const learnTitle = `Học Bộ đề ${learnIndex}`;
    
    // --- GỬI SỰ KIỆN BẮT ĐẦU HỌC CHO GA4 ---
    if (typeof gtag === 'function') {
        gtag('event', 'start_learn', { // Đổi tên sự kiện thành start_learn cho rõ ràng
            'quiz_name': learnTitle
        });
    }
    // --- KẾT THÚC ---
    
    DOM.quizTitleEl.textContent = learnTitle;
    DOM.quizWrapper.querySelector('.subtitle').textContent = `${questions.length} câu / Không giới hạn thời gian`;
    DOM.timerEl.classList.add('hidden');
    DOM.submitBtn.classList.add('hidden');
    DOM.earlyExitLearnBtn.classList.add('hidden');
    DOM.shareQuestionBtn.classList.remove('hidden');
    state.currentTestQuestions = questions;
    state.currentQuestionIndex = 0;
    state.userAnswers = new Array(questions.length).fill(null);
    state.currentTestIndex = learnIndex;
    Render.renderQuestionNav();
    Render.renderQuestion();
    Render.updateProgressBar();
}

function getTestTitle(index, questionCount, timeLimit) {
    if (index === -1) return 'Bộ đề Ngẫu nhiên';
    if (index === -2) return 'Thi Tốc Độ';
    if (index === -3) return '20 Câu Điểm Liệt';
    if (index === -4) return 'Thi Full Bộ Đề';
    if (index === -5) return 'Thi Các Câu Sai';
    if (index === -6) return 'Thi Lý Thuyết';
    if (index === -7) return 'Thi Biển Báo';
    if (index === -8) return 'Thi Sa Hình';
    return `Bộ đề số ${index}`;
}


function startQuiz(questions, title, timeLimit, questionCount, index) {
    let subtitle = `${questionCount} câu / ${Math.round(timeLimit / 60)} phút`;

    DOM.quizTitleEl.textContent = title;
    DOM.quizWrapper.querySelector('.subtitle').textContent = subtitle;
    DOM.earlyExitLearnBtn.classList.add('hidden');
    DOM.shareQuestionBtn.classList.add('hidden');
    state.currentTestQuestions = questions;
    state.currentQuestionIndex = 0;
    state.userAnswers = new Array(questions.length).fill(null);
    state.currentTestIndex = index;
    state.currentTestStartTime = Date.now();
    
    document.addEventListener('keydown', handleKeyPress);

    Render.renderQuestionNav();
    Render.renderQuestion();
    Render.updateProgressBar();

    const hasSeenGuide = localStorage.getItem('hasSeenKeyboardGuide');
    if (!hasSeenGuide) {
        Swal.fire({
            title: '🚀 Mẹo Thi Nhanh Hơn!',
            html: `
                <p style="text-align: left; line-height: 1.8;">Sử dụng bàn phím để thao tác cho tốc độ "bàn thờ":</p>
                <ul style="text-align: left; padding-left: 20px; line-height: 1.8; margin-top: 1rem;">
                    <li><b>Phím 1, 2, 3, 4:</b> Chọn đáp án tương ứng.</li>
                    <li><b>Enter / Mũi tên phải / Mũi tên lên:</b> Chuyển đến câu tiếp theo.</li>
                    <li><b>Mũi tên trái / Mũi tên xuống:</b> Quay lại câu trước đó.</li>
                </ul>
            `,
            icon: 'info',
            confirmButtonText: 'Đã hiểu',
        }).then(() => {
            localStorage.setItem('hasSeenKeyboardGuide', 'true');
            startTimer(timeLimit);
        });
    } else {
        startTimer(timeLimit);
    }
}

function startTimer(timeLeft) {
    clearInterval(state.timerInterval);
    Render.toggleTimerWarning(false);
    Render.updateTimerDisplay(timeLeft);
    state.timerInterval = setInterval(() => {
        timeLeft--;
        if (timeLeft < 60) { Render.toggleTimerWarning(true); }
        Render.updateTimerDisplay(timeLeft);
        if (timeLeft <= 0) {
            clearInterval(state.timerInterval);
            DOM.timerEl.textContent = "Hết giờ!";
            submitQuiz(true);
        }
    }, 1000);
}

export function selectAnswer(answerIndex) {
    if (state.isLearnMode && state.userAnswers[state.currentQuestionIndex] !== null) { return; }
    state.userAnswers[state.currentQuestionIndex] = answerIndex;
    
    if (state.isLearnMode) {
        const question = state.currentTestQuestions[state.currentQuestionIndex];
        const isCorrect = (answerIndex === Number(question.correctAnswer));
        
        if (isSoundEnabled) {
            try {
                if (isCorrect) {
                    new Audio('/sounds/correct.mp3').play();
                } else {
                    new Audio('/sounds/incorrect.mp3').play();
                }
            } catch (e) { console.error("Sound play failed", e); }
        }

        Render.renderQuestion();
        const allAnswered = state.userAnswers.every(answer => answer !== null);
        
        const isSingleQuestionSession = state.currentTestIndex === 'Câu hỏi được chia sẻ';

        setTimeout(() => {
            if (isCorrect) {
                showCorrectAnswerPopup(question, allAnswered, isSingleQuestionSession);
            } else {
                showIncorrectAnswerPopup(question).then(() => {
                    if (isSingleQuestionSession) {
                        Render.returnToSelectionAndScroll();
                    } 
                    else if (allAnswered) { 
                        showLearnModeCompletionPopup();
                    }
                });
            }
            checkAndShowEarlyExitButton();
        }, 300);
    } else {
        Render.renderQuestion();
        Render.updateProgressBar();
        if (window.innerWidth < 768) {
            setTimeout(() => {
                if (state.currentQuestionIndex < state.currentTestQuestions.length - 1) {
                    nextQuestion();
                }
            }, 200);
        }
    }
}

export function prevQuestion() {
    if (state.currentQuestionIndex > 0) {
        state.currentQuestionIndex--;
        Render.renderQuestion();
    }
}

export function nextQuestion() {
    if (state.currentQuestionIndex < state.currentTestQuestions.length - 1) {
        state.currentQuestionIndex++;
        Render.renderQuestion();
    }
}

export function goToQuestion(index) {
    state.currentQuestionIndex = index;
    Render.renderQuestion();
}

export async function submitQuiz(isAutoSubmit = false) {
    let confirmed = false;
    if (isAutoSubmit) {
        confirmed = true;
        Swal.fire({ title: 'Hết giờ!', text: 'Bài thi của bạn đã được tự động nộp.', icon: 'warning', timer: 2000, showConfirmButton: false });
    } else {
        const result = await Swal.fire({
            title: 'Xác nhận nộp bài', text: "Bạn có chắc chắn muốn nộp bài thi không?",
            icon: 'question', showCancelButton: true, confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33', confirmButtonText: 'Đồng ý, Nộp bài!', cancelButtonText: 'Hủy'
        });
        confirmed = result.isConfirmed;
    }
    if (confirmed) {
        clearInterval(state.timerInterval);
        document.removeEventListener('keydown', handleKeyPress);
        
        const result = calculateResults();
        const durationInSeconds = Math.round((Date.now() - state.currentTestStartTime) / 1000);
        const testTitle = DOM.quizTitleEl.textContent;
        
        // --- GỬI SỰ KIỆN NỘP BÀI CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'submit_quiz', {
                'quiz_name': testTitle,
                'score': result.score,
                'total_questions': state.currentTestQuestions.length,
                'pass_fail': result.isPass ? 'Đạt' : 'Trượt'
            });
        }
        // --- KẾT THÚC ---
        
        const historyEntry = {
            timestamp: new Date().getTime(),
            dateString: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric', year: '2-digit' }).replace(',', ' ngày'),
            testName: testTitle,
            score: result.score,
            totalQuestions: state.currentTestQuestions.length,
            passed: result.isPass,
            duration: durationInSeconds
        };
        addHistoryEntry(historyEntry);

        checkAchievements({ 
            event: 'submitted_quiz', 
            result: result,
            testIndex: state.currentTestIndex,
            duration: durationInSeconds
        });

        const isReviewingIncorrect = state.currentTestIndex === -5;
        state.currentTestQuestions.forEach((question, index) => {
            const userAnswer = state.userAnswers[index];
            const isCorrect = userAnswer === Number(question.correctAnswer);
            const questionId = question.id;
            if (questionId !== undefined) {
                if (isReviewingIncorrect) {
                    if (isCorrect) { Storage.removeIncorrectQuestionId(questionId); }
                } else {
                    if (!isCorrect) { Storage.addIncorrectQuestionId(questionId); }
                }
            }
        });
        
        Render.showResults(result.score, result.criticalFail, result.isPass, result.requiredScore, testTitle);
    }
}

export async function retakeQuiz() {
    const result = await Swal.fire({
        title: 'Làm lại bài thi?', text: "Bạn có muốn bắt đầu làm lại bài thi này không?",
        icon: 'question', showCancelButton: true, confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33', confirmButtonText: 'Làm lại', cancelButtonText: 'Hủy'
    });
    if (result.isConfirmed) {
        // --- GỬI SỰ KIỆN CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'restart_quiz', {
                'quiz_name': DOM.quizTitleEl.textContent || `Đề ${state.currentTestIndex}`
            });
        }
        // --- KẾT THÚC ---

        let questionsForThisTest, timeLimit, questionCount;
        const testIndex = state.currentTestIndex;
        
        if (testIndex >= 1) {
            questionsForThisTest = state.allQuestionSets[testIndex - 1];
            timeLimit = CONFIG.TIME_LIMIT;
            questionCount = CONFIG.QUESTIONS_PER_TEST;
        } else if (testIndex === -1 || testIndex === -2) {
            questionsForThisTest = await loadRandomTestSet();
            timeLimit = (testIndex === -2) ? CONFIG.SPEED_RUN_TIME_LIMIT : CONFIG.TIME_LIMIT;
            questionCount = CONFIG.QUESTIONS_PER_TEST;
        } else if (testIndex === -3) {
            questionsForThisTest = loadCriticalQuestionsSet();
            timeLimit = CONFIG.CRITICAL_QUESTIONS_TIME_LIMIT;
            questionCount = CONFIG.CRITICAL_QUESTIONS_COUNT;
        } else if (testIndex === -4) {
            questionsForThisTest = state.allQuestions;
            timeLimit = CONFIG.FULL_TEST_TIME_LIMIT;
            questionCount = state.allQuestions.length;
        } else if (testIndex === -5) {
            const incorrectIds = Storage.getIncorrectQuestionIds();
            questionsForThisTest = Array.from(incorrectIds).map(id => state.allQuestions.find(q => q.id === id)).filter(q => q);
            if (questionsForThisTest.length > 0) {
                timeLimit = questionsForThisTest.length * 45;
                questionCount = questionsForThisTest.length;
            }
        } else if (testIndex === -6) {
             questionsForThisTest = state.allQuestions.filter(q => ['khai_niem_va_quy_tac', 'van_hoa_giao_thong', 'ky_thuat_lai_xe'].includes(q.category));
             timeLimit = questionsForThisTest.length * 45;
             questionCount = questionsForThisTest.length;
        } else if (testIndex === -7) {
             questionsForThisTest = state.allQuestions.filter(q => q.category === 'bien_bao');
             timeLimit = questionsForThisTest.length * 45;
             questionCount = questionsForThisTest.length;
        } else if (testIndex === -8) {
             questionsForThisTest = state.allQuestions.filter(q => q.category === 'sa_hinh');
             timeLimit = questionsForThisTest.length * 45;
             questionCount = questionsForThisTest.length;
        }

        if (questionsForThisTest && questionsForThisTest.length > 0) {
            selectTest(questionsForThisTest, testIndex, timeLimit, questionCount);
        } else {
            if (testIndex === -5) {
                Swal.fire('Hoàn tất!', 'Bạn đã trả lời đúng hết các câu đã từng sai. Tuyệt vời!', 'success');
                Render.showTestSelectionScreen();
            } else {
                Swal.fire({ icon: 'error', title: 'Có lỗi xảy ra', text: 'Không thể tải lại bộ đề. Vui lòng thử lại!', });
            }
        }
    }
}