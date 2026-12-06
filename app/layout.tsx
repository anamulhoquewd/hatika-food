import { Analytics } from "@vercel/analytics/next"
import { MetaPixel } from "@/components/meta-pixel"
import type { Metadata, Viewport } from "next"
import { Fraunces, Hind_Siliguri } from "next/font/google"
import { Toaster } from "sonner"
import "./globals.css"

const hind = Hind_Siliguri({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
})
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["700"],
  style: ["italic"],
  variable: "--font-fraunces",
})
export const metadata: Metadata = {
  title: "Hatika — স্বাস্থ্যকর খাবার, প্রতিদিন",
  description:
    "বিশুদ্ধ মধু, বাদাম, ঘি আর বীজ—আপনার পরিবারের জন্য যত্ন করে বাছাই করা স্বাস্থ্যকর খাবার।",
  generator: "Dev ~ Anam",
}
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5EDE0" },
    { media: "(prefers-color-scheme: dark)", color: "#2c1d15" },
  ],
  userScalable: false,
}
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body className={`${hind.variable} ${fraunces.variable} antialiased`}>
        {children}
        <Toaster position="bottom-center" richColors />
        <MetaPixel />
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
