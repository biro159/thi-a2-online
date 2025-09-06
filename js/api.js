import { state } from './state.js';
import * as CONFIG from './config.js';

// Hằng số API_BASE_URL không còn cần thiết nữa vì chúng ta gọi API ngay trong dự án.

/**
 * Tải toàn bộ câu hỏi từ API serverless (/api/questions)
 */
export async function loadAllData() {
    // Tối ưu: Nếu các câu hỏi đã được tải trước đó thì không cần tải lại
    if (state.allQuestions && state.allQuestions.length > 0) {
        return state.allQuestionSets;
    }

    try {
        // Gọi đến API nội bộ mà chúng ta đã tạo ở Bước 2
        const response = await fetch('/api/questions');

        if (!response.ok) {
            throw new Error('Không thể tải dữ liệu câu hỏi từ serverless function.');
        }
        const questions = await response.json();
        
        // Lưu toàn bộ câu hỏi vào state để tái sử dụng
        state.allQuestions = questions;

        // Chia bộ câu hỏi lớn thành các bộ đề thi cố định (mỗi bộ 25 câu)
        const questionSets = [];
        for (let i = 0; i < questions.length; i += CONFIG.QUESTIONS_PER_TEST) {
            const set = questions.slice(i, i + CONFIG.QUESTIONS_PER_TEST);
            if (set.length === CONFIG.QUESTIONS_PER_TEST) {
                questionSets.push(set);
            }
        }
        state.allQuestionSets = questionSets;
        
        return questionSets;

    } catch (error) {
        console.error('Lỗi khi tải toàn bộ dữ liệu:', error);
        return []; // Trả về mảng rỗng nếu có lỗi
    }
}

/**
 * Tạo một bộ đề 25 câu ngẫu nhiên từ dữ liệu đã tải về.
 * Logic xáo trộn được thực hiện ở phía frontend.
 */
export async function loadRandomTestSet() {
    try {
        // Bước 1: Đảm bảo rằng chúng ta đã có dữ liệu của tất cả câu hỏi.
        // Nếu chưa có, gọi hàm loadAllData() để tải về.
        if (!state.allQuestions || state.allQuestions.length === 0) {
            await loadAllData();
        }

        // Bước 2: Xáo trộn mảng câu hỏi (sử dụng thuật toán Fisher-Yates)
        const shuffled = [...state.allQuestions]; // Tạo một bản sao để không làm thay đổi mảng gốc
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        // Bước 3: Lấy 25 câu hỏi đầu tiên từ mảng đã xáo trộn
        return shuffled.slice(0, CONFIG.QUESTIONS_PER_TEST);
    } catch (error) {
        console.error('Lỗi khi tạo bộ đề ngẫu nhiên:', error);
        return [];
    }
}

/**
 * Lọc và xáo trộn các câu hỏi điểm liệt từ dữ liệu đã tải trong state.
 * Hàm này không cần thay đổi vì nó hoạt động trên dữ liệu sẵn có.
 */
export function loadCriticalQuestionsSet() {
    try {
        const allCriticalQuestions = state.allQuestions.filter(
            q => q.isThrottlingQuestion === true
        );

        // Xáo trộn các câu điểm liệt để mỗi lần thi là khác nhau
        for (let i = allCriticalQuestions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allCriticalQuestions[i], allCriticalQuestions[j]] = [allCriticalQuestions[j], allCriticalQuestions[i]];
        }

        return allCriticalQuestions.slice(0, CONFIG.CRITICAL_QUESTIONS_COUNT);
    } catch (error) {
        console.error('Lỗi khi lọc câu hỏi điểm liệt:', error);
        return [];
    }
}