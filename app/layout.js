import "./globals.css";

export const metadata = {
  title: "AURA — Personal AI Assistant",
  description: "Web dashboard for the AURA personal AI assistant",
};

// Keep themeColor in step with --color-bg; a meta tag cannot read a CSS variable.
export const viewport = {
  colorScheme: "dark",
  themeColor: "#121212",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      {/* Extensions such as Grammarly add attributes to <body> before React loads. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
