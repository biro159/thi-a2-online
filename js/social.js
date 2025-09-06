// js/social.js

function lazyLoadFacebookSDK() {
    // Thêm thẻ div#fb-root cần thiết cho SDK
    if (!document.getElementById('fb-root')) {
        const fbRoot = document.createElement('div');
        fbRoot.id = 'fb-root';
        document.body.appendChild(fbRoot);
    }

    // Cấu hình cơ bản cho SDK
    window.fbAsyncInit = function() {
        FB.init({
            appId: '2606829222971732',
            xfbml: true,
            version: 'v18.0'
        });
    };

    // Tải SDK
    const script = document.createElement('script');
    script.src = 'https://connect.facebook.net/vi_VN/sdk.js';
    script.crossOrigin = 'anonymous';
    script.defer = true;
    script.async = true;
    document.body.appendChild(script);
}

function setupCopyLinkButton() {
    const copyBtn = document.getElementById('copy-link-btn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(window.location.href).then(() => {
                // --- GỬI SỰ KIỆN CHO GA4 ---
                if (typeof gtag === 'function') {
                    gtag('event', 'copy_link_button_click');
                }
                // --- KẾT THÚC ---
                Swal.fire({
                    title: 'Đã sao chép link!',
                    text: 'Bạn có thể dán và chia sẻ ngay.',
                    icon: 'success',
                    confirmButtonText: 'Đã hiểu'
                });
            }).catch(err => {
                console.error('Không thể sao chép link: ', err);
            });
        });
    }
}

export function initSocialFeatures() {
    const commentsWrapper = document.getElementById('fb-comments-wrapper');
    if (!commentsWrapper) return;

    // Chỉ tải SDK khi người dùng cuộn chuột đến gần khu vực bình luận
    const observer = new IntersectionObserver((entries, obs) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                lazyLoadFacebookSDK();
                obs.unobserve(entry.target); // Ngừng theo dõi sau khi đã tải
                break;
            }
        }
    }, { rootMargin: '250px' }); // Bắt đầu tải khi còn cách 250px

    observer.observe(commentsWrapper);

    setupCopyLinkButton();
}