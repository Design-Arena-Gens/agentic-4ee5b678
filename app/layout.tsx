import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ISE 2026 Exhibitor Email Extractor',
  description: 'Extract email addresses from ISE 2026 exhibitor gallery',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
