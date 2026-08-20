import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'มายมอสแช่แข็ง - POS System',
  description: 'ระบบจัดการการขายอาหารญี่ปุ่นแช่แข็ง',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <Sidebar />
          <main style={{ flex: 1, marginLeft: '260px', padding: '32px' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
