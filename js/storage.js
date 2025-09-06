// js/storage.js

const INCORRECT_IDS_KEY = 'incorrectQuestionIds';

// Lấy danh sách ID các câu sai từ localStorage
export function getIncorrectQuestionIds() {
    const idsJson = localStorage.getItem(INCORRECT_IDS_KEY);
    return idsJson ? new Set(JSON.parse(idsJson)) : new Set();
}

// Lưu danh sách ID vào localStorage
function saveIncorrectQuestionIds(idSet) {
    localStorage.setItem(INCORRECT_IDS_KEY, JSON.stringify(Array.from(idSet)));
}

// Thêm một ID câu hỏi sai vào danh sách
export function addIncorrectQuestionId(questionId) {
    // Sửa lỗi: Đảm bảo questionId không phải là null/undefined
    if (questionId === null || questionId === undefined) return;
    const idSet = getIncorrectQuestionIds();
    idSet.add(questionId);
    saveIncorrectQuestionIds(idSet);
}

// Xóa một ID khỏi danh sách (khi người dùng trả lời đúng)
export function removeIncorrectQuestionId(questionId) {
    // Sửa lỗi: Đảm bảo questionId không phải là null/undefined và xử lý đúng với số 0
    if (questionId === null || questionId === undefined) return;
    const idSet = getIncorrectQuestionIds();
    idSet.delete(questionId);
    saveIncorrectQuestionIds(idSet);
}