// app/(public)/layout.tsx
import Link from 'next/link'
import { Box } from 'lucide-react'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Navbar Brutalist */}
      <header className="border-b-2 border-black bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 hover:opacity-70 transition-opacity">
            <div className="bg-black text-white p-1">
              <Box size={20} strokeWidth={3} />
            </div>
            <span className="text-xl font-extrabold tracking-tighter">PORTFOLIO</span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-bold uppercase tracking-wide hover:underline decoration-2 underline-offset-4">Work</Link>
            <Link href="/about" className="text-sm font-bold uppercase tracking-wide hover:underline decoration-2 underline-offset-4">About</Link>
            <Link href="/contact" className="btn-brutal text-xs py-2 px-4">
              Get in Touch
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer Simple */}
      <footer className="border-t-2 border-black py-12 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-bold text-lg mb-2">Let's create something iconic.</p>
          <p className="text-sm text-gray-500 font-mono">© {new Date().getFullYear()} All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  )
}