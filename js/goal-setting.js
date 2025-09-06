// js/goal-setting.js

import * as DOM from './dom.js';

const GOAL_DATE_KEY = 'examDateGoalA2';
const USER_NAME_KEY = 'gplxA2UserName';

function render() {
    if (!DOM.goalSettingContainer) return;

    const savedDate = localStorage.getItem(GOAL_DATE_KEY);
    const savedName = localStorage.getItem(USER_NAME_KEY) || 'Bạn';

    if (savedDate) {
        DOM.goalTitle.innerHTML = `🔥 Đếm Ngược Ngày Thi Của ${savedName}`;
        DOM.goalPromptView.classList.add('hidden');
        DOM.goalDisplayView.classList.remove('hidden');

        const goalDate = new Date(savedDate);
        const today = new Date();
        
        goalDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        const diffTime = goalDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let message = '';
        if (diffDays > 1) {
            message = `Còn <strong style="font-size: 1.2em;">${diffDays}</strong> ngày nữa là đến ngày thi của ${savedName}. Ôn luyện ngay!`;
        } else if (diffDays === 1) {
            message = `Chỉ còn <strong>ngày mai</strong> là đến ngày thi của ${savedName}! Cố lên!`;
        } else if (diffDays === 0) {
            message = `<strong>Hôm nay</strong> là ngày thi của ${savedName}! Chúc bạn thi tốt!`;
        } else {
            message = `Ngày thi của ${savedName} đã qua. Bạn có muốn đặt mục tiêu mới không?`;
        }
        DOM.goalCountdownText.innerHTML = message;

    } else {
        DOM.goalTitle.innerHTML = `🎯 Đặt Mục Tiêu Ngày Thi Của ${savedName}`;
        DOM.goalPromptView.classList.remove('hidden');
        DOM.goalDisplayView.classList.add('hidden');
    }
    
    DOM.goalSettingContainer.classList.remove('hidden');
}

async function saveGoal() {
    const dateValue = DOM.goalDateInput.value;
    if (!dateValue) {
        Swal.fire('Lỗi', 'Bạn chưa chọn ngày thi.', 'error');
        return;
    }

    const goalDate = new Date(dateValue);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (goalDate < today) {
        Swal.fire('Lỗi', 'Ngày thi phải là hôm nay hoặc một ngày trong tương lai.', 'error');
        return;
    }

    localStorage.setItem(GOAL_DATE_KEY, dateValue);

    // --- GỬI SỰ KIỆN CHO GA4 ---
    if (typeof gtag === 'function') {
        gtag('event', 'set_exam_goal', {
            'goal_date': dateValue
        });
    }
    // --- KẾT THÚC ---

    await Swal.fire({
        icon: 'success',
        title: 'Thành công!',
        text: 'Đã lưu mục tiêu của bạn. Chúc bạn ôn thi tốt!',
        confirmButtonText: 'OK'
    });

    render();
}

function resetGoal() {
    localStorage.removeItem(GOAL_DATE_KEY);
    // --- GỬI SỰ KIỆN CHO GA4 ---
    if (typeof gtag === 'function') {
        gtag('event', 'reset_exam_goal');
    }
    // --- KẾT THÚC ---
    render();
}

export function initGoalSetting() {
    document.addEventListener('usernameChanged', render);

    if (!DOM.goalSettingContainer) return;

    try {
       const today = new Date().toISOString().split('T')[0];
       DOM.goalDateInput.setAttribute('min', today);
    } catch(e) { console.error(e) }

    DOM.saveGoalBtn.addEventListener('click', saveGoal);
    DOM.resetGoalBtn.addEventListener('click', resetGoal);
    
    render();
}