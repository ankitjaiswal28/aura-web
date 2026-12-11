import "./globals.css";

export const metadata = {
  title: "AURA — Personal AI Assistant",
  description: "Web dashboard for the AURA personal AI assistant",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
