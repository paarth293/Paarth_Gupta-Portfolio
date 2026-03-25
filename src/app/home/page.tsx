import Navbar from '@/components/Navbar'
import dynamic from 'next/dynamic'

const Hero = dynamic(() => import('@/components/hero/Hero'), { ssr: false })

export default function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
    </>
  )
}
