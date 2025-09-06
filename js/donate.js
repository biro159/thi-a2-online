// js/donate.js

function showDonatePopup() {
    Swal.fire({
        title: '☕ Tặng tôi một cốc cà phê',
        width: 'auto', 
        html: `
          <p style="text-align: left; color: var(--text-color-dark);">Cảm ơn sự ủng hộ của bạn! Vui lòng nhập số tiền bạn muốn tặng.</p>
          <input type="text" id="donation-amount-input" class="swal2-input" placeholder="Nhập số tiền, ví dụ: 20.000" style="margin-top: 10px; background-color: var(--card-bg); color: var(--text-color-dark);">
          
          <div style="background-color: var(--bg-light); padding: 10px; border-radius: 8px; margin-top: 20px; text-align: center; color: var(--text-color-dark);">
              <strong>Ngân hàng: VIETCOMBANK</strong><br>
              <strong>STK: 9909907073</strong><br>
              <strong>Tên: TRAN QUANG NAM</strong>
          </div>
          
          <div id="qr-code-display" style="margin-top: 20px; min-height: 250px; display: flex; flex-direction: column; justify-content: center; align-items: center;"></div>
        `,
        confirmButtonText: 'Tạo mã QR',
        showCancelButton: true,
        cancelButtonText: 'Đóng',
        customClass: {
          popup: 'donate-popup'
        },
        didOpen: () => {
          const amountInput = document.getElementById('donation-amount-input');
          if (amountInput) {
            amountInput.style.transition = 'all 0.3s ease';
            amountInput.addEventListener('input', (e) => {
              let rawValue = e.target.value.replace(/[^0-9]/g, '');
              const numericAmount = Number(rawValue);

              // Logic thay đổi style
              if (numericAmount >= 100000) {
                e.target.style.color = '';
                e.target.style.background = 'linear-gradient(45deg, #f39c12, #dc3545)';
                e.target.style.webkitBackgroundClip = 'text';
                e.target.style.webkitTextFillColor = 'transparent';
                e.target.style.fontWeight = '900';
                e.target.style.fontSize = '1.3em';
              } else if (numericAmount >= 50000) {
                e.target.style.background = '';
                e.target.style.webkitTextFillColor = '';
                e.target.style.color = 'var(--primary-color)';
                e.target.style.fontWeight = '700';
                e.target.style.fontSize = '1.2em';
              } else if (numericAmount >= 20000) {
                e.target.style.background = '';
                e.target.style.webkitTextFillColor = '';
                e.target.style.color = 'var(--success-color)';
                e.target.style.fontWeight = '600';
                e.target.style.fontSize = '1.1em';
              } else {
                e.target.style.background = '';
                e.target.style.webkitTextFillColor = '';
                e.target.style.color = 'var(--text-color-dark)';
                e.target.style.fontWeight = 'normal';
                e.target.style.fontSize = '1em';
              }
              
              // Định dạng số tiền
              let formattedValue = '';
              if (rawValue) {
                formattedValue = new Intl.NumberFormat('vi-VN').format(numericAmount);
              }
              e.target.value = formattedValue;
            });
          }
        },
        preConfirm: () => {
          const amountInput = document.getElementById('donation-amount-input');
          const qrCodeDisplay = document.getElementById('qr-code-display');
          const amount = parseInt(amountInput.value.replace(/[^0-9]/g, ''), 10);

          if (!amount || amount < 10000) {
            Swal.showValidationMessage('Vui lòng nhập số tiền hợp lệ, tối thiểu là 10.000 VNĐ');
            if(qrCodeDisplay) qrCodeDisplay.innerHTML = ''; 
            return false; 
          }

          const bankId = "970436";
          const accountNumber = "9909907073";
          const accountName = "TRAN QUANG NAM";
          const description = "Ung Ho Nha Phat Trien"; 
          const qrApiUrl = `https://img.vietqr.io/image/${bankId}-${accountNumber}-${accountName.replace(/ /g, '%20')}.png?amount=${amount}&addInfo=${encodeURIComponent(description)}&accountName=${encodeURIComponent(accountName)}`;

          if(qrCodeDisplay) {
              const qrContent = document.createElement('div');
              qrContent.innerHTML = `
                  <p style="color: var(--text-color-dark); margin-bottom: 5px;">Quét mã để ủng hộ <strong>${amount.toLocaleString('vi-VN')} VNĐ</strong></p>
                  <img src="${qrApiUrl}" alt="Mã QR Donate" style="width: 250px; height: 250px; border: 1px solid var(--border-color); border-radius: 8px;" id="qr-code-image">
                  <p style="font-size: 0.9em; margin-top: 10px; color: var(--text-color-light);">Nội dung: <strong>${description}</strong></p>
              `;

              const downloadButton = document.createElement('button');
              downloadButton.textContent = 'Lưu mã QR';
              downloadButton.style.cssText = 'margin-top: 15px; padding: 10px 20px; font-size: 1em; background-color: #28a745; color: #fff; border: none; border-radius: 8px; cursor: pointer;';
              
              downloadButton.onclick = () => {
                  Swal.fire({
                      title: 'Lưu ảnh mã QR',
                      html: 'Vui lòng <b>nhấn giữ vào ảnh</b> và chọn <b>"Lưu hình ảnh"</b> để tải về thiết bị.',
                      imageUrl: qrApiUrl,
                      imageWidth: 250,
                      imageHeight: 250,
                      imageAlt: 'Mã QR để lưu',
                      showConfirmButton: false,
                      showCloseButton: true,
                  });
              };
              
              qrCodeDisplay.innerHTML = '';
              qrCodeDisplay.appendChild(qrContent);
              qrCodeDisplay.appendChild(downloadButton);
          }
          return false; // Ngăn không cho popup đóng lại sau khi nhấn "Tạo mã QR"
        }
    });
}


export function initDonate() {
    const donateBtn = document.getElementById('donate-btn');
    if (donateBtn) {
        donateBtn.addEventListener('click', showDonatePopup);
    }
}