// js/history.js

import * as DOM from './dom.js';

const HISTORY_KEY = 'gplxA1TestHistory';
const USER_NAME_KEY = 'gplxA1UserName';
const INITIAL_ITEMS_TO_SHOW = 5;

let allHistory = [];
let isExpanded = false;

/**
 * Lấy lịch sử từ localStorage
 * @returns {Array} Mảng các mục lịch sử
 */
export function getHistory() {
    const historyJson = localStorage.getItem(HISTORY_KEY);
    return historyJson ? JSON.parse(historyJson) : [];
}

/**
 * Lưu lịch sử vào localStorage
 * @param {Array} historyArray Mảng lịch sử để lưu
 */
function saveHistory(historyArray) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(historyArray));
}

/**
 * Hiển thị các mục lịch sử ra danh sách
 */
function renderList() {
    DOM.historyList.innerHTML = '';
    const itemsToShow = isExpanded ? allHistory.length : Math.min(allHistory.length, INITIAL_ITEMS_TO_SHOW);
    const historySlice = allHistory.slice(0, itemsToShow);

    if (historySlice.length === 0) {
        DOM.historyContainer.classList.add('hidden');
        return;
    }

    historySlice.forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';
        const resultClass = item.passed ? 'pass' : 'fail';
        const resultText = item.passed ? 'ĐẠT' : 'TRƯỢT';

        li.innerHTML = `
            <span>${item.dateString} - ${item.testName} (${item.totalQuestions} câu)</span>
            <span class="history-result ${resultClass}">${item.score}/${item.totalQuestions} - ${resultText}</span>
        `;
        DOM.historyList.appendChild(li);
    });

    if (allHistory.length <= INITIAL_ITEMS_TO_SHOW) {
        DOM.viewMoreHistoryBtn.classList.add('hidden');
    } else {
        DOM.viewMoreHistoryBtn.classList.remove('hidden');
        DOM.viewMoreHistoryBtn.innerHTML = isExpanded ? '▲ Thu gọn' : '▼ Xem thêm';
    }
}

/**
 * Hiển thị toàn bộ khu vực lịch sử
 */
export function renderHistory() {
    allHistory = getHistory();

    if (allHistory.length === 0) {
        DOM.historyContainer.classList.add('hidden');
        return;
    }

    DOM.historyContainer.classList.remove('hidden');

    const savedName = localStorage.getItem(USER_NAME_KEY);
    if (savedName) {
        DOM.historyTitle.textContent = `Lịch sử thi của ${savedName}`;
    } else {
        DOM.historyTitle.textContent = 'Lịch sử thi gần đây';
    }
    
    isExpanded = false; // Luôn bắt đầu ở trạng thái thu gọn
    renderList();
}


/**
 * Thêm một kết quả mới vào lịch sử
 * @param {Object} resultData - Dữ liệu kết quả thi
 */
export function addHistoryEntry(resultData) {
    const history = getHistory();
    history.unshift(resultData);
    saveHistory(history);
}

/**
 * Xóa toàn bộ lịch sử
 */
async function clearHistory() {
    const result = await Swal.fire({
        title: 'Xác nhận xóa?',
        text: "Toàn bộ lịch sử thi của bạn sẽ bị xóa vĩnh viễn. Bạn có chắc chắn không?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Đồng ý, xóa hết!',
        cancelButtonText: 'Hủy'
    });

    if (result.isConfirmed) {
        localStorage.removeItem(HISTORY_KEY);
        allHistory = [];
        renderHistory();
        Swal.fire('Đã xóa!', 'Lịch sử thi của bạn đã được xóa.', 'success');
    }
}

/**
 * Khởi tạo các sự kiện và hiển thị ban đầu
 */
export function initHistory() {
    renderHistory();
    
    DOM.viewMoreHistoryBtn.addEventListener('click', () => {
        isExpanded = !isExpanded;
        renderList();
    });

    DOM.clearHistoryBtn.addEventListener('click', clearHistory);
}