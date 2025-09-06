// js/info-popups.js

function showCentersPopup() {
    Swal.fire({
        title: 'Trung Tâm Đào Tạo Lái Xe Tân Sơn',
        html: `
            <style>
                .swal2-html-container { text-align: left; }
                .center-info-list { list-style: none; padding: 0; margin: 1.5rem 0 0 0; }
                .center-info-list li { display: flex; align-items: flex-start; gap: 0.75rem; margin-bottom: 1.25rem; }
                .center-info-list svg { width: 1.25rem; height: 1.25rem; flex-shrink: 0; margin-top: 3px; color: var(--primary-color); }
                .center-info-list a {
                    color: inherit;
                    text-decoration: none;
                    transition: color 0.2s;
                }
                .center-info-list a:hover {
                    color: var(--primary-color);
                    text-decoration: underline;
                }
            </style>
            <ul class="center-info-list">
                <li><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> <span><b>CN Quận 10:</b> 525/18 Tô Hiến Thành, Phường 14, Quận 10, TPHCM</span></li>
                <li><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> <span><b>CN Gò Vấp:</b> 260, Phạm Văn Đồng, Phường 1, Quận Gò Vấp, TPHCM</span></li>
                <li><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> <span><b>CN Quận 11:</b> 299/2/15 Lý Thường Kiệt, P.15, Quận 11, TP.HCM</span></li>
                <li><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> <span><b>CN Quận 12:</b> 106 An Phú Đông 25, Phường An Phú Đông, Quận 12, TP.HCM</span></li>
                <li><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg> <span><b>HOTLINE:</b> <a href="tel:0932696911">0932 69 69 11 – THẦY TRƯỜNG</a></span></li>
                <li><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg> <span><b>Email:</b> <a href="mailto:thaytruong.dtlx@gmail.com">thaytruong.dtlx@gmail.com</a></span></li>
                <li><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0Zm3.352 14.032c-.32.192-.736.32-1.12.32a2.95 2.95 0 0 1-1.184-.256c-.32-.192-.704-.448-1.12-.8a8.12 8.12 0 0 1-2.4-2.432c-.352-.416-.608-.768-.8-1.12a2.925 2.925 0 0 1-.256-1.184c0-.384.128-.8.32-1.12.224-.352.544-.64.928-.864.416-.256.896-.416 1.408-.416.544 0 1.056.16 1.472.448.384.256.672.576.864.928.192.32.32.736.32 1.12 0 .416-.128.8-.32 1.12-.192.352-.48.64-.832.864-.16.1-.32.2-.48.3-.192-.2-.384-.3-.544-.5-.192-.1-.384-.2-.544-.3-.192-.1-.352-.2-.544-.3-.32-.2-.64-.3-.928-.5-.2-.1-.4-.2-.6-.4-.3-.2-.6-.4-.9-.6-.2-.2-.5-.5-.7-.7-.2-.3-.4-.5-.6-.8-.2-.3-.3-.6-.5-.9-.1-.2-.2-.4-.3-.6-.1-.2-.2-.4-.3-.5-.1-.2-.2-.4-.2-.6 0-.2.1-.4.2-.6l.3-.5.3-.5c.2-.3.4-.6.7-.8.2-.2.5-.5.8-.7.2-.2.5-.4.8-.6.2-.2.5-.4.7-.6.3-.2.6-.4.9-.6.3-.2.7-.3-1-.5.3-.1.7-.2-1-.3.4-.1.7-.1 1-.1.4 0 .7.1 1 .1.3 0 .7.1 1 .2.3.1.6.2.9.4.3.2.6.4.8.6.2.2.5.5.7.7.2.3.4.6.6.9.2.3.3.6.5.9.1-.2.2-.4.3-.6.1-.2.2-.4.3-.5.1-.2.2-.4.2-.6s-.1-.4-.2-.6l-.3-.5c0-.1-.1-.1-.1-.2Z" /></svg> <span><b>Zalo:</b> <a href="https://zalo.me/0932696911" target="_blank" rel="noopener noreferrer">0932 69 69 11</a></span></li>
            </ul>
        `,
        icon: 'info',
        confirmButtonText: 'Đóng'
    });
}

function showAndroidGuidePopup() {
    Swal.fire({
        title: 'Hướng dẫn cài đặt cho Android',
        html: `
            <style>
                .guide-steps { text-align: left; padding: 0 1rem; }
                .guide-steps p { margin-bottom: 1rem; line-height: 1.6; }
                .guide-steps b { color: var(--text-color-dark); }
                .guide-image { max-width: 100%; height: auto; border-radius: 0.5rem; margin-top: 1.5rem; border: 1px solid var(--border-color); }
            </style>
            <div class="guide-steps">
                <p><b>Bước 1: Mở trình duyệt Chrome</b><br>Khởi động ứng dụng Chrome trên điện thoại Android của bạn.</p>
                <p><b>Bước 2: Mở menu của Chrome</b><br>Nhấn vào biểu tượng menu ba chấm (⋮) ở góc trên cùng bên phải màn hình.</p>
                <p><b>Bước 3: Chọn "Thêm vào Màn hình chính"</b><br>Trong menu thả xuống, tìm và chọn tùy chọn "Thêm vào Màn hình chính" (Add to Home screen).</p>
                <p><b>Bước 4: Tùy chỉnh và Thêm</b><br>Một cửa sổ bật lên sẽ xuất hiện, cho phép bạn đặt tên cho lối tắt này. Nhấn nút "Thêm" (Add) để hoàn tất.</p>
                <p>Sau khi hoàn tất, bạn sẽ thấy biểu tượng của trang web xuất hiện trên màn hình chính, giống như một ứng dụng thông thường.</p>
                <hr>
                <p><b>Lưu ý:</b> Hầu hết các trình duyệt khác trên Android (Firefox, Samsung Internet) cũng có tính năng tương tự với tên gọi như "Thêm lối tắt trang" hoặc "Add page to".</p>
                <img src="https://hoclaixehcm.vn/thi-bang-lai-xe-may-a1-online/assets-thi-a1/images/add-to-home-screen-android.jpg" alt="Hướng dẫn cài đặt trên Android" class="guide-image">
            </div>
        `,
        confirmButtonText: 'Đã hiểu'
    });
}

function showIOSGuidePopup() {
    Swal.fire({
        title: 'Hướng dẫn cài đặt cho iPhone/iPad',
        html: `
            <style>
                .guide-steps { text-align: left; padding: 0 1rem; }
                .guide-steps p { margin-bottom: 1rem; line-height: 1.6; }
                .guide-steps b { color: var(--text-color-dark); }
                .guide-image { max-width: 100%; height: auto; border-radius: 0.5rem; margin-top: 1.5rem; border: 1px solid var(--border-color); }
            </style>
            <div class="guide-steps">
                <p><b>Bước 1: Mở trình duyệt Safari</b><br>Hãy chắc chắn rằng bạn đang truy cập trang web bằng trình duyệt Safari (không phải Chrome, Cốc Cốc hay trình duyệt khác). Đây là yêu cầu bắt buộc của Apple.</p>
                <p><b>Bước 2: Nhấn vào nút "Chia sẻ"</b><br>Đây là nút có biểu tượng hình vuông với mũi tên chỉ lên trên, nằm ở thanh công cụ phía dưới màn hình.</p>
                <p><b>Bước 3: Chọn "Thêm vào MH chính" (Add to Home Screen)</b><br>Sau khi nhấn nút Chia sẻ, một menu sẽ hiện ra. Bạn hãy cuộn xuống và tìm tùy chọn có tên là "Thêm vào MH chính" rồi nhấn vào đó.</p>
                <p><b>Bước 4: Xác nhận</b><br>Bạn có thể chỉnh sửa lại tên của biểu tượng nếu muốn, sau đó nhấn nút "Thêm" (Add) ở góc trên bên phải.</p>
                <p>Sau khi hoàn tất, bạn sẽ thấy biểu tượng của trang web xuất hiện trên màn hình chính của iPhone, giống hệt như một ứng dụng thông thường.</p>
                <img src="https://hoclaixehcm.vn/thi-bang-lai-xe-may-a1-online/assets-thi-a1/images/add-to-home-screen-ios.jpg" alt="Hướng dẫn cài đặt trên iOS" class="guide-image">
            </div>
        `,
        confirmButtonText: 'Đã hiểu'
    });
}

function showVideoPopup(videoId, title) {
    if (typeof gtag === 'function') {
        gtag('event', 'show_video_popup', {
            'video_title': title,
            'video_id': videoId
        });
    }

    Swal.fire({
        html: `
            <div class="plyr__video-embed" id="plyr-video-player">
                <iframe
                    src="https://www.youtube.com/embed/${videoId}?origin=https://plyr.io&amp;iv_load_policy=3&amp;modestbranding=1&amp;playsinline=1&amp;showinfo=0&amp;rel=0&amp;enablejsapi=1"
                    allowfullscreen
                    allowtransparency
                    allow="autoplay"
                ></iframe>
            </div>
        `,
        width: '90%',
        padding: '1rem',
        showConfirmButton: false,
        customClass: {
            popup: 'video-popup'
        },
        didOpen: () => {
            new Plyr('#plyr-video-player', {
                controls: ['play-large', 'play', 'progress', 'current-time', 'mute', 'volume', 'fullscreen'],
            });
        }
    });
}


export function initInfoPopups() {
    const centersBtn = document.getElementById('show-centers-btn');
    const androidBtn = document.getElementById('show-android-guide-btn');
    const iosBtn = document.getElementById('show-ios-guide-btn');
    const videoGuideBtn = document.getElementById('show-video-guide-btn');
    const studyVideoBtn = document.getElementById('show-study-video-btn');
    const practiceVideoBtn = document.getElementById('show-practice-video-btn');

    if (centersBtn) centersBtn.addEventListener('click', (e) => { e.preventDefault(); showCentersPopup(); });
    if (androidBtn) androidBtn.addEventListener('click', (e) => { e.preventDefault(); showAndroidGuidePopup(); });
    if (iosBtn) iosBtn.addEventListener('click', (e) => { e.preventDefault(); showIOSGuidePopup(); });

    if (videoGuideBtn) videoGuideBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showVideoPopup('A29dLq2JCG8', 'Video Hướng Dẫn Ôn Thi');
    });
    if (studyVideoBtn) studyVideoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showVideoPopup('A29dLq2JCG8', 'Video Hướng Dẫn Học'); // Dùng chung link
    });
    if (practiceVideoBtn) practiceVideoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showVideoPopup('ISJeeUw_xKs', 'Video Hướng Dẫn Thực Hành');
    });
}