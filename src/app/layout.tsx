import type { Metadata } from "next";
import ThemeRegistry from "./theme/ThemeRegistry"; // client component

export const metadata: Metadata = {
  title: "My App",
  description: "Next.js App Router with MUI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
