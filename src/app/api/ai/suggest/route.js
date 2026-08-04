import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { description } = await req.json();

    if (!description || !description.trim()) {
      return NextResponse.json(
        { error: 'Vui lòng cung cấp mô tả kỹ năng' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ' },
        { status: 500 }
      );
    }

    const promptText = `Bạn là một nhà thiết kế và biên soạn linh kỹ tiên hiệp cho dòng game phòng thủ tháp (Tower Defense).
Dựa vào mô tả chi tiết của linh kỹ phòng ngự sau đây:
"${description}"

Hãy thực hiện hai yêu cầu sau:
1. Đặt một tên linh kỹ Hán Việt cổ trang phù hợp (2-4 từ, ví dụ: "Ngưng Tụ Trấn Linh Trụ", "Cổ Trận Sát Thương", "Phú Cường Linh Thạch"). Tên linh kỹ phải phản ánh đúng tác dụng trong mô tả.
2. Chọn đúng 1 biểu tượng cảm xúc (emoji) đại diện phù hợp nhất cho linh kỹ này (ví dụ: 🏰, 🌸, ⚔️, 🌀, 💨, 🔥, ⚡, 🛡️, 🏹).

Trả về kết quả duy nhất ở định dạng JSON thô trùng khớp hoàn toàn với cấu trúc sau:
{
  "title": "Tên linh kỹ đề xuất",
  "icon": "Biểu tượng emoji đại diện"
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: promptText
          }]
        }],
        generationConfig: {
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API Error: ${response.status} - ${errText}`);
    }

    const resData = await response.json();
    const outputText = resData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!outputText) {
      throw new Error('Không nhận được câu trả lời hợp lệ từ Gemini');
    }

    let cleanText = outputText.trim();
    if (cleanText.startsWith('```')) {
      cleanText = cleanText.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    }

    const parsed = JSON.parse(cleanText);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Lỗi khi gợi ý bằng AI:', error);
    return NextResponse.json(
      { error: `Lỗi gợi ý tên AI: ${error.message}` },
      { status: 500 }
    );
  }
}
