import type { Metadata } from "next"
import { Inter, Playfair_Display } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/Navbar"
import { CartProvider } from "@/context/CartContext"
import { MenuSearchProvider } from "@/context/MenuSearchContext"
import { ToastProvider } from "@/components/ToastProvider"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["700", "800"],
})

export const metadata: Metadata = {
  title: "SOOF CAFÉ | A Little Sip of Happiness",
  description: "Handcrafted coffee, irresistible desserts, and beautiful moments at SOOF CAFÉ.",
  icons: { icon: "/images/soof-emblem-espresso.png" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-bg text-text-on-page">
        <ToastProvider>
          <CartProvider>
            <MenuSearchProvider>
              <Navbar />
              <main className="flex-1 w-full">{children}</main>
            </MenuSearchProvider>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  )
}

