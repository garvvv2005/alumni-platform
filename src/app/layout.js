import { Geist, Geist_Mono } from "next/font/google";
import FallingLeaves from "@/components/FallingLeaves";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Shri Vaishnav Vidhyapeeth Vishwavidhalaya | Alumni Platform",
  description: "Official Alumni Platform for Shri Vaishnav Vidhyapeeth Vishwavidhalaya, Indore. Connect, network, and grow together.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {children}
        <FallingLeaves />
      </body>
    </html>
  );
}
