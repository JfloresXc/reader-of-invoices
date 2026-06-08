import './globals.css';
import { UI_TEXTS } from '../constants/Constants';

export const metadata = {
  title: UI_TEXTS.title,
  description: UI_TEXTS.subtitle,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
