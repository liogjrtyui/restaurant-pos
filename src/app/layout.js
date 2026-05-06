import '@/app/globals.css';

export const metadata = {
  title: '智慧餐馆 - 点餐与库存管理系统',
  description: '中小餐馆智能点餐与库存管理系统',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-50 text-gray-900 min-h-screen">{children}</body>
    </html>
  );
}
