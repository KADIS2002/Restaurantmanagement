import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Fraunces } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/Navbar"
import { CartProvider } from "@/context/CartContext"
import { ToastProvider } from "@/components/ToastProvider"

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
})

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Coffee Shop",
  description: "Hot coffee, cold evenings. Order online.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-bg text-text-on-page">
        <ToastProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1 container max-w-7xl mx-auto px-4 py-6">
              {children}
            </main>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  )
}
