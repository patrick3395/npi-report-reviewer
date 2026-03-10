import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NPI Report Reviewer",
  description: "AI-powered inspection report quality grader",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
        />
      </head>
      <body className="bg-[#f5f7f8] antialiased">
        {children}
      </body>
    </html>
  );
}
