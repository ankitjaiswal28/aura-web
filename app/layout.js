import "./globals.css";

export const metadata = {
  title: "AURA — Personal AI Assistant",
  description: "Web dashboard for the AURA personal AI assistant",
};

// Keep themeColor in step with --color-bg; a meta tag cannot read a CSS variable.
export const viewport = {
  colorScheme: "dark",
  themeColor: "#0B0F1E",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
