import type { Metadata } from 'next'
import './globals.css'
import dynamic from 'next/dynamic'
import { Analytics } from '@vercel/analytics/next'

const GlobalBackground = dynamic(
  () => import('@/components/GlobalBackground'),
  { ssr: false }
)

export const metadata: Metadata = {
  title: 'Paarth Gupta — Full Stack & Web3 Developer',
  description: 'Blockchain-themed interactive portfolio of Paarth Gupta',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <GlobalBackground />
        {children}
        <Analytics />
      </body>
    </html>
  )
}


