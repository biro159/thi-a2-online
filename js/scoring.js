import { state } from './state.js';
import * as CONFIG from './config.js';

/**
 * Tính toán điểm số, kiểm tra câu điểm liệt, và xác định điểm chuẩn để ĐẠT.
 * @returns {Object} Trả về { score, criticalFail, isPass, requiredScore }
 */
export function calculateResults() {
    let score = 0;
    let criticalFail = false;
    
    state.currentTestQuestions.forEach((q, i) => {
        const userAnswerIndex = state.userAnswers[i];
        if (userAnswerIndex === Number(q.correctAnswer)) {
            score++;
        } else if (q.isThrottlingQuestion === true && userAnswerIndex !== null) {
            criticalFail = true;
        }
    });

    let isPass = false;
    let requiredScore = 0;
    const totalQuestions = state.currentTestQuestions.length;
    const testIndex = state.currentTestIndex;

    // Logic chấm điểm mới
    if (testIndex >= -8 && testIndex <= -6) { // Các bài thi theo chuyên mục (Lý thuyết, Biển báo, Sa hình)
        requiredScore = Math.ceil(totalQuestions * 0.9);
        isPass = score >= requiredScore && !criticalFail;
    } else if (testIndex === -3) { // Đề điểm liệt
        requiredScore = CONFIG.CRITICAL_QUESTIONS_PASS_SCORE;
        isPass = (score === requiredScore);
    } else if (testIndex === -4) { // Đề full
        requiredScore = CONFIG.FULL_TEST_PASS_SCORE;
        isPass = (score >= requiredScore && !criticalFail);
    } else if (testIndex === -5) { // Đề các câu sai
        requiredScore = totalQuestions;
        isPass = (score === requiredScore);
    } else { // Các đề còn lại (đề cố định, ngẫu nhiên...)
        requiredScore = 23;
        isPass = (score >= requiredScore && !criticalFail);
    }

    return { score, criticalFail, isPass, requiredScore };
}