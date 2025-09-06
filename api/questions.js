// File: /api/questions.js

import path from 'path';
import fs from 'fs/promises';

/**
 * Đây là một Vercel Serverless Function.
 * Nó sẽ được chạy mỗi khi có ai đó truy cập vào URL /api/questions
 */
export default async function handler(req, res) {
  try {
    // 1. Xác định đường dẫn tuyệt đối đến file JSON
    // process.cwd() trỏ về thư mục gốc của dự án khi chạy trên server Vercel
    const jsonFilePath = path.join(process.cwd(), 'api', 'all_questions.json');

    // 2. Đọc nội dung của file JSON
    const fileContents = await fs.readFile(jsonFilePath, 'utf8');

    // 3. Chuyển nội dung từ dạng text sang dạng JSON mà JavaScript hiểu được
    const data = JSON.parse(fileContents);

    // 4. (Tối ưu) Thêm header để Vercel cache lại kết quả trong 1 ngày
    // Giúp các lần tải sau nhanh hơn và tiết kiệm tài nguyên.
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');

    // 5. Gửi dữ liệu JSON về cho frontend với status 200 (Thành công)
    res.status(200).json(data);
    
  } catch (error) {
    // Nếu có lỗi xảy ra (ví dụ: không tìm thấy file), gửi thông báo lỗi
    console.error(error);
    res.status(500).json({ message: 'Lỗi không thể đọc dữ liệu câu hỏi.' });
  }
}