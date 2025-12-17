'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Plus, LogOut, Layers, Box } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils' // Pastikan library ini ada (standard nextjs install), atau hapus cn dan pakai string biasa

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  // Helper untuk styling link aktif
  const NavLink = ({ href, icon: Icon, label }: { href: string; icon: any; label: string }) => {
    const isActive = pathname === href
    return (
      <Link 
        href={href} 
        className={`flex items-center gap-3 px-4 py-3 text-sm font-medium border-2 transition-all 
        ${isActive 
          ? 'bg-black text-white border-black shadow-hard-sm translate-x-1 -translate-y-1' 
          : 'bg-white text-gray-600 border-transparent hover:border-black hover:bg-gray-50'
        }`}
      >
        <Icon size={18} />
        {label}
      </Link>
    )
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar Fixed */}
      <aside className="w-72 bg-white border-r-2 border-black fixed h-full z-10 hidden md:flex flex-col justify-between">
        <div>
          {/* Logo Area */}
          <div className="p-8 border-b-2 border-black bg-yellow-50">
            <div className="flex items-center gap-2">
              <Box strokeWidth={2.5} className="w-8 h-8" />
              <h1 className="text-xl font-extrabold tracking-tighter">PORTFOLIO<span className="text-xs align-top">©</span></h1>
            </div>
            <p className="font-mono text-[10px] text-gray-500 mt-1">MANAGEMENT SYSTEM V1.0</p>
          </div>

          {/* Navigation */}
          <nav className="p-6 space-y-2">
            <div className="font-mono text-xs text-gray-400 mb-4 px-2 uppercase">Menu</div>
            <NavLink href="/admin/dashboard" icon={LayoutDashboard} label="Overview" />
            <NavLink href="/admin/projects/create" icon={Plus} label="New Project" />
            {/* Tambahan dummy menu biar aesthetic */}
            <div className="opacity-50 pointer-events-none">
                <NavLink href="#" icon={Layers} label="Categories (Soon)" />
            </div>
          </nav>
        </div>

        {/* Footer Sidebar */}
        <div className="p-6 border-t-2 border-black">
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-2 text-sm font-bold text-red-600 hover:text-red-700 hover:underline"
          >
            <LogOut size={16} /> Logout Session
          </button>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <main className="flex-1 md:ml-72 p-8 md:p-12 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}