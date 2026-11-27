import type { Metadata } from "next";
import "./globals.css";
import "./category-manager.css";
export const metadata: Metadata = { title: "Penny — Personal Finance", description: "A calm, clear way to manage your money." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
