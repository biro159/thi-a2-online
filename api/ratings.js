// File: /api/ratings.js

import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  // ⭐ Thêm dòng này để sửa lỗi CORS mà chúng ta gặp lúc đầu
  // Nó cho phép trang web ở localhost gọi được API này
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Vercel yêu cầu xử lý preflight request cho CORS
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // --- XỬ LÝ KHI NGƯỜI DÙNG TẢI TRANG (LẤY ĐÁNH GIÁ TRUNG BÌNH) ---
  if (req.method === 'GET') {
    try {
      const keys = ['rating:1', 'rating:2', 'rating:3', 'rating:4', 'rating:5'];
      // mget: lấy giá trị của nhiều key cùng một lúc
      const counts = await kv.mget(...keys);

      let totalVotes = 0;
      let totalScore = 0;

      counts.forEach((count, index) => {
        const voteCount = count || 0;
        totalVotes += voteCount;
        totalScore += voteCount * (index + 1); // index 0 là 1 sao, index 1 là 2 sao...
      });

      const average = totalVotes > 0 ? (totalScore / totalVotes) : 0;

      return res.status(200).json({
        average: average.toFixed(1),
        count: totalVotes,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Lỗi khi lấy dữ liệu đánh giá.' });
    }
  }

  // --- XỬ LÝ KHI NGƯỜI DÙNG BẤM VÀO MỘT NGÔI SAO (GỬI ĐÁNH GIÁ MỚI) ---
  if (req.method === 'POST') {
    try {
      // Lấy số sao người dùng gửi lên
      const { rating } = JSON.parse(req.body);

      // Kiểm tra dữ liệu có hợp lệ không
      if (![1, 2, 3, 4, 5].includes(rating)) {
        return res.status(400).json({ message: 'Đánh giá không hợp lệ.' });
      }

      // Dùng lệnh "incr" để tăng số đếm cho ngôi sao tương ứng lên 1
      // Ví dụ, nếu rating là 5, nó sẽ tăng giá trị của key "rating:5"
      const key = `rating:${rating}`;
      await kv.incr(key);

      return res.status(200).json({ message: 'Cảm ơn bạn đã đánh giá!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Lỗi khi lưu đánh giá.' });
    }
  }

  // Nếu không phải GET hoặc POST
  return res.status(405).json({ message: 'Phương thức không được hỗ trợ.' });
}