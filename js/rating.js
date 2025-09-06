// js/rating.js

const RATING_WIDGET_KEY = 'gplxUserRated'; // Tên key chung

let ratingWidget, stars, ratingDisplay, thanksMsg, starsContainer;

// Hàm này sẽ xác định loại bài thi dựa trên cấu trúc URL
function getRatingCategory() {
    const path = window.location.pathname;
    // Kiểm tra xem đường dẫn có chứa tên thư mục của A2 trên localhost HOẶC trên web không
    if (path.includes('/thi-a-online') || path.includes('thi-bang-lai-xe-hang-a-online')) {
        return 'A2';
    }
    return 'A1'; // Mặc định là A1
}

async function submitRating(score) {
    try {
        if (starsContainer.classList.contains('rated')) return;
        starsContainer.classList.add('rated');
        
        const category = getRatingCategory();

        if (typeof gtag === 'function') {
            gtag('event', 'rate_website', {
                'rating_score': parseInt(score, 10),
                'quiz_category': category
            });
        }

        // Gửi thông tin đánh giá KÈM THEO LOẠI BÀI THI
        await fetch('https://a1-backend-vercel.vercel.app/api/ratings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                rating: parseInt(score, 10),
                category: category 
            })
        });

        // Lưu key riêng cho từng loại, ví dụ: 'gplxUserRatedA1' hoặc 'gplxUserRatedA2'
        localStorage.setItem(RATING_WIDGET_KEY + category, score);
        thanksMsg.classList.remove('hidden');
        updateStars(score, true);
        fetchAverageRating();
        
    } catch (error) {
        console.error("Lỗi khi gửi đánh giá:", error);
        starsContainer.classList.remove('rated');
    }
}

async function fetchAverageRating() {
    try {
        const category = getRatingCategory();
        // Lấy đánh giá theo đúng loại bài thi
        const response = await fetch(`https://a1-backend-vercel.vercel.app/api/ratings?category=${category}`);
        if (!response.ok) {
            throw new Error('Không thể tải đánh giá');
        }
        const data = await response.json();
        
        ratingDisplay.textContent = `${data.average}/5 - (${data.count} lượt đánh giá)`;

    } catch (error) {
        console.error("Lỗi khi tải đánh giá:", error);
        ratingDisplay.textContent = "Không thể tải đánh giá.";
    }
}

function updateStars(value, isPermanent = false) {
    stars.forEach(star => {
        const starValue = parseInt(star.dataset.value, 10);
        star.classList.toggle('selected', starValue <= value);
    });
    if (isPermanent) {
        starsContainer.classList.add('rated');
    }
}

export function initRating() {
    ratingWidget = document.getElementById('rating-widget');
    if (!ratingWidget) return;

    stars = ratingWidget.querySelectorAll('.star-icon');
    ratingDisplay = document.getElementById('rating-display');
    thanksMsg = document.getElementById('rating-thanks');
    starsContainer = ratingWidget.querySelector('.stars-container');
    
    fetchAverageRating();

    const category = getRatingCategory();
    // Đọc key riêng cho từng loại
    const userHasRated = localStorage.getItem(RATING_WIDGET_KEY + category);

    if (userHasRated) {
        thanksMsg.classList.remove('hidden');
        updateStars(userHasRated, true);
    } else {
        stars.forEach(star => {
            star.addEventListener('mouseover', () => {
                if (!starsContainer.classList.contains('rated')) {
                    updateStars(star.dataset.value);
                }
            });
            
            star.addEventListener('click', () => {
                submitRating(star.dataset.value);
            });
        });

        starsContainer.addEventListener('mouseleave', () => {
            if (!starsContainer.classList.contains('rated')) {
                updateStars(0);
            }
        });
    }
}