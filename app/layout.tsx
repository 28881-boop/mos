import './globals.css';
import Sidebar from '@/components/Sidebar';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'มายมอสแช่แข็ง - POS System',
  description: 'ระบบจัดการการขายอาหารญี่ปุ่นและสินค้าแช่แข็งระดับมืออาชีพ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        <Providers>
          <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <main style={{ flex: 1, marginLeft: '260px', padding: '32px' }}>
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}

