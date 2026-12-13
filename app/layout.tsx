import "./globals.css";
import KetFooter from "./components/KetFooter";
export const metadata = {
  title: "KET CRÊPERIE",
  description: "Commander, Déguster, Partager",
  icons: {
    icon: "/plats/favicon.png",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        {children}
        <KetFooter />
      </body>
    </html>
  );
}