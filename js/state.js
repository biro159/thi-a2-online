// js/state.js

export const state = {
    allQuestions: [],           // Ngân hàng chứa tất cả câu hỏi
    allQuestionSets: [],        // Các bộ đề cố định
    currentTestQuestions: [],   // 25 câu hỏi của bài thi hiện tại
    currentQuestionIndex: 0,
    userAnswers: [],            // Mảng lưu câu trả lời của người dùng
    timerInterval: null,        // Biến để kiểm soát bộ đếm giờ
    currentTestStartTime: null, // ⭐ THÊM TRẠNG THÁI MỚI
    currentTestIndex: 0 ,       // Index của bộ đề đang thi
    isLearnMode: false
};