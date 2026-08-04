import { Lora, Montserrat } from "next/font/google";
import "./globals.css";

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "Thiên Cơ Bảng - Thiết Kế Cây Nâng Cấp TD Tiên Hiệp",
  description: "Thiết kế, phác thảo và quản lý sơ đồ cây kỹ năng nâng cấp (Upgrade Tree Designer) cho game Tower Defense Tiên Hiệp với giao diện huyền ảo, xuất nhập JSON tiện lợi.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="vi"
      className={`${lora.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[#120626] text-purple-100 selection:bg-[#ffd700] selection:text-black">
        {children}
      </body>
    </html>
  );
}
