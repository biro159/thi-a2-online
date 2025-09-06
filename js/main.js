import * as DOM from './dom.js';
import * as Render from './render.js';
import * as Actions from './actions.js';
import { loadAllData } from './api.js';
import { initSettings } from './settings.js';
import { initPersonalization } from './personalization.js';
import { initGoalSetting } from './goal-setting.js';
import { initHistory } from './history.js';
import { initRating } from './rating.js';
import { state } from './state.js';
import { initAchievements } from './achievements.js';
import { initDonate } from './donate.js';
import { initSocialFeatures } from './social.js';
import { initInfoPopups } from './info-popups.js';
import { initFloatingBar } from './floating-bar.js';

/**
 * Gắn các sự kiện click cho các nút tĩnh trên trang và ảnh
 */
function setupEventListeners() {
    // Các nút điều khiển bài thi
    DOM.prevBtn.addEventListener('click', Actions.prevQuestion);
    DOM.nextBtn.addEventListener('click', Actions.nextQuestion);
    DOM.submitBtn.addEventListener('click', () => Actions.submitQuiz(false));
    DOM.earlyExitLearnBtn.addEventListener('click', Render.returnToSelectionAndScroll);
    DOM.shareQuestionBtn.addEventListener('click', Actions.shareCurrentQuestion);
    
    // Các nút ở màn hình kết quả
    DOM.retakeBtn.addEventListener('click', Actions.retakeQuiz);
    DOM.backToSelectionBtn.addEventListener('click', () => {
        // --- GỬI SỰ KIỆN CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'choose_other_quiz');
        }
        // --- KẾT THÚC ---
        Render.returnToSelectionAndScroll();
    });
    
    // --- Bắt đầu code cho popup Tính năng ---
    const showFeaturesBtn = document.getElementById('show-features-btn');
    if (showFeaturesBtn) {
        showFeaturesBtn.addEventListener('click', () => {
            Swal.fire({
                title: 'Các Tính Năng Vượt Trội',
                confirmButtonText: 'Đã hiểu',
                width: '90%',
                customClass: {
                    htmlContainer: 'features-popup-container'
                },
                html: `
                <style>
                    .features-popup-container { 
                        font-size: 0.95rem; 
                        text-align: left;
                    }
                    .features-grid {
                        display: grid;
                        grid-template-columns: 1fr;
                        gap: 1rem;
                        margin-top: 1.5rem;
                    }
                    @media (min-width: 768px) {
                        .features-grid {
                            grid-template-columns: 1fr 1fr;
                        }
                    }
                    .feature-card {
                        background-color: var(--bg-light);
                        padding: 1rem;
                        border-radius: 0.5rem;
                        border: 1px solid var(--border-color);
                    }
                    .feature-card h3 {
                        font-size: 1.1rem;
                        color: var(--primary-color);
                        margin: 0 0 0.75rem 0;
                    }
                    .feature-card ul {
                        list-style-type: none;
                        padding: 0;
                        margin: 0;
                        line-height: 1.7;
                    }
                    .feature-card li {
                        padding-left: 1.75em;
                        text-indent: -1.75em;
                        margin-bottom: 0.5rem;
                    }
                    .feature-card li::before {
                        content: '✓';
                        color: var(--success-color);
                        margin-right: 0.75em;
                        font-weight: bold;
                    }
                </style>

                <div class="features-grid">
                    <div class="feature-card">
                        <h3>🎯 Ôn Luyện Thông Minh & Toàn Diện</h3>
                        <ul>
                            <li><b>Học theo chủ đề:</b> Dễ dàng tập trung vào các điểm yếu như Biển báo, Sa hình...</li>
                            <li><b>Luyện tập các câu sai:</b> Hệ thống tự động tổng hợp các câu bạn đã sai để ôn luyện lại.</li>
                            <li><b>Tìm kiếm câu hỏi:</b> Dễ dàng tìm kiếm bất kỳ câu hỏi nào theo từ khóa.</li>
                        </ul>
                    </div>

                    <div class="feature-card">
                        <h3>🚀 Thi Thử Sát Với Thực Tế</h3>
                        <ul>
                            <li><b>Bộ đề chuẩn 2025:</b> Luôn cập nhật đầy đủ và chính xác bộ câu hỏi mới nhất.</li>
                            <li><b>Đề thi ngẫu nhiên:</b> Cấu trúc đề thi bao gồm cả câu hỏi điểm liệt, mô phỏng chính xác kỳ thi thật.</li>
                            <li><b>Thời gian và áp lực:</b> Đồng hồ đếm ngược và chế độ “Thi Tốc Độ” giúp rèn luyện tâm lý phòng thi.</li>
                        </ul>
                    </div>

                    <div class="feature-card">
                        <h3>💻 Trải Nghiệm Hiện Đại & Tiện Lợi</h3>
                        <ul>
                            <li><b>Thiết kế hiện đại:</b> Hỗ trợ cả chế độ Sáng (Light) và Tối (Dark).</li>
                            <li><b>Tương thích mọi thiết bị:</b> Hoạt động mượt mà trên máy tính, điện thoại, tablet.</li>
                            <li><b>Điều khiển linh hoạt:</b> Dùng phím số và mũi tên trên máy tính, hoặc vuốt nhẹ trên di động.</li>
                        </ul>
                    </div>

                    <div class="feature-card">
                        <h3>🏆 Theo Dõi Tiến Độ & Tạo Động Lực</h3>
                        <ul>
                            <li><b>Lịch sử thi chi tiết:</b> Dễ dàng xem lại kết quả để thấy rõ sự tiến bộ của bản thân.</li>
                            <li><b>Hệ thống Huy hiệu & Thành tích:</b> Ghi nhận và khen thưởng nỗ lực của bạn bằng các huy hiệu độc đáo.</li>
                        </ul>
                    </div>
                </div>
                `
            });
        });
    }
    // --- Kết thúc code cho popup Tính năng ---
    
    // Sự kiện cho nút in kết quả
    DOM.printBtn.addEventListener('click', () => {
        // --- GỬI SỰ KIỆN CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'print_results');
        }
        // --- KẾT THÚC ---
        window.print();
    });

    DOM.reviewBtn.addEventListener('click', () => {
        const isHidden = DOM.reviewContainer.classList.toggle('hidden');
        DOM.reviewBtn.textContent = isHidden ? 'Xem lại đáp án' : 'Ẩn đáp án';
    });
    
    // Menu mobile
    if (DOM.hamburgerBtn && DOM.mobileMenu) {
        DOM.hamburgerBtn.addEventListener('click', () => {
            DOM.mobileMenu.classList.toggle('hidden');
        });
    }

    // Chức năng zoom ảnh
    function closeImageOverlay() {
        DOM.imageFullscreenOverlay.classList.remove('visible'); 
    }
    
    DOM.questionImageContainer.addEventListener('click', () => {
        if (DOM.questionImageEl.src && DOM.questionImageEl.style.display !== 'none') {
            DOM.fullscreenImage.src = DOM.questionImageEl.src;
            DOM.imageFullscreenOverlay.classList.add('visible');
        }
    });

    DOM.closeImageOverlayBtn.addEventListener('click', closeImageOverlay);

    DOM.imageFullscreenOverlay.addEventListener('click', (event) => {
        if (event.target === DOM.imageFullscreenOverlay) {
            closeImageOverlay();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && DOM.imageFullscreenOverlay.classList.contains('visible')) {
            closeImageOverlay();
        }
    });
}

/**
 * Hàm khởi tạo chính của ứng dụng
 */
async function init() {
    console.log("Ứng dụng đang khởi tạo...");

    initPersonalization();
    initGoalSetting();
    initHistory();
    initSettings();
    initRating(); 
    initAchievements();
    initDonate();
    initSocialFeatures();
    initInfoPopups();
    initFloatingBar();
    
    // CODE CHO NÚT XEM THÊM CHỨC NĂNG
    const viewMoreFeaturesBtn = document.getElementById('view-more-features-btn');
    const featuresGrid = document.getElementById('features-grid');
    if (viewMoreFeaturesBtn && featuresGrid) {
        let isFeaturesExpanded = false;
        
        if (featuresGrid.children.length <= 8) {
            viewMoreFeaturesBtn.parentElement.classList.add('hidden');
        }

        viewMoreFeaturesBtn.addEventListener('click', () => {
            isFeaturesExpanded = !isFeaturesExpanded;
            featuresGrid.classList.toggle('expanded');
            viewMoreFeaturesBtn.innerHTML = isFeaturesExpanded ? '▲ Thu gọn' : '▼ Xem thêm';
        });
    }

    // CODE CHO NÚT XEM THÊM CHIẾN LƯỢC THI
    const viewMoreStrategyBtn = document.getElementById('view-more-strategy-btn');
    const strategyStepsList = document.getElementById('strategy-steps-list');
    if (viewMoreStrategyBtn && strategyStepsList) {
        let isStrategyExpanded = false;
        viewMoreStrategyBtn.addEventListener('click', () => {
            isStrategyExpanded = !isStrategyExpanded;
            strategyStepsList.classList.toggle('expanded');
            viewMoreStrategyBtn.innerHTML = isStrategyExpanded ? '▲ Thu gọn' : '▼ Xem thêm';
        });
    }

    // CODE CHO NÚT XEM THÊM CAM KẾT
    const viewMoreCommitmentBtn = document.getElementById('view-more-commitment-btn');
    const commitmentList = document.getElementById('commitment-list');
    if (viewMoreCommitmentBtn && commitmentList) {
        let isCommitmentExpanded = false;
        viewMoreCommitmentBtn.addEventListener('click', () => {
            isCommitmentExpanded = !isCommitmentExpanded;
            commitmentList.classList.toggle('expanded');
            viewMoreCommitmentBtn.innerHTML = isCommitmentExpanded ? '▲ Thu gọn' : '▼ Xem thêm';
        });
    }

    // --- GỬI SỰ KIỆN TẢI FILE PDF CHO GA4 ---
    const pdfLinks = document.querySelectorAll('a[href$=".pdf"]');
    pdfLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (typeof gtag === 'function') {
                const fileName = link.href.split('/').pop();
                gtag('event', 'file_download', {
                    'file_name': fileName,
                    'file_type': 'pdf'
                });
            }
        });
    });
    // --- KẾT THÚC ---

    setupEventListeners();

    // Thêm hàm chia sẻ vào window để có thể gọi từ onclick
    window.shareQuestionById = function(questionId) {
        if (!questionId && questionId !== 0) {
            Swal.fire('Lỗi', 'Không tìm thấy ID câu hỏi để chia sẻ.', 'error');
            return;
        }
        const baseUrl = window.location.origin + window.location.pathname;
        const shareUrl = `${baseUrl}?share_question=${questionId}`;

        navigator.clipboard.writeText(shareUrl).then(() => {
            Swal.fire({
                title: 'Đã sao chép link!',
                text: 'Bạn có thể dán link này để chia sẻ câu hỏi.',
                icon: 'success',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
        });
    }

    // LOGIC TÌM KIẾM CÂU HỎI
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');

    searchForm.addEventListener('submit', async (event) => {
        event.preventDefault(); 
        
        const searchTerm = searchInput.value.trim().toLowerCase();
        if (!searchTerm) return;

        await loadAllData(); 

        const results = state.allQuestions.filter(q => 
            q.question.toLowerCase().includes(searchTerm)
        );

        displaySearchResults(results, searchTerm);
    });

    function displaySearchResults(results, searchTerm) {
        let htmlResult;

        if (results.length === 0) {
            htmlResult = '<p>Không tìm thấy câu hỏi nào phù hợp.</p>';
        } else {
            htmlResult = results.map(q => {
                const optionsHtml = q.options.map((opt, index) => {
                    if (index === Number(q.correctAnswer)) {
                        return `<span class="correct-answer"><b>${index + 1}.</b> ${opt} (Đáp án đúng)</span>`;
                    }
                    return `<span><b>${index + 1}.</b> ${opt}</span>`;
                }).join('');
    
                return `
                    <div class="search-result-item">
                        <p class="search-result-question">${q.question}</p>
                        ${q.image && q.image !== '0.jpg' ? `<img src="images/${q.image}" style="max-width: 150px; border-radius: 4px; margin-bottom: 0.5rem;">` : ''}
                        <div class="search-result-options">${optionsHtml}</div>
                    </div>
                `;
            }).join('');
        }

        Swal.fire({
            title: `Kết quả cho "${searchTerm}" (${results.length})`,
            html: htmlResult,
            width: '80%',
            customClass: {
                htmlContainer: 'search-results-popup'
            },
            confirmButtonText: 'Đóng'
        });
    }

    // Tải toàn bộ dữ liệu câu hỏi sau khi đã thiết lập mọi thứ
    await loadAllData();

    const urlParams = new URLSearchParams(window.location.search);
    const sharedQuestionId = urlParams.get('share_question');

    if (sharedQuestionId !== null) {
        const questionId = parseInt(sharedQuestionId, 10);
        
        // --- GỬI SỰ KIỆN CHO GA4 ---
        if (typeof gtag === 'function') {
            gtag('event', 'visit_from_share', {
                'shared_question_id': questionId
            });
        }
        // --- KẾT THÚC ---

        const questionIndex = state.allQuestions.findIndex(q => Number(q.id) === questionId);

        if (questionIndex !== -1) {
            const sharedQuestionObject = state.allQuestions[questionIndex];
            Actions.startLearnMode([sharedQuestionObject], 'Câu hỏi được chia sẻ');
            history.replaceState({}, document.title, window.location.pathname);
        } else {
            console.warn('Không tìm thấy câu hỏi với ID được chia sẻ.');
            Render.returnToSelectionAndScroll(); 
        }
    } else {
        Render.showTestSelectionScreen(); 
    }

    console.log("Ứng dụng đã sẵn sàng!");
}

// Chờ cho toàn bộ cây DOM được tải xong rồi mới chạy hàm init
document.addEventListener('DOMContentLoaded', init);