// app/(public)/page.tsx
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'

// Helper function khusus Server Component
async function getProjects() {
  // PERBAIKAN DISINI: Tambahkan 'await' sebelum cookies()
  const cookieStore = await cookies() 
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return cookieStore.get(name)?.value },
      },
    }
  )
  
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })
  
  return data || []
}

export default async function HomePage() {
  const projects = await getProjects()

  // ... (Sisa kode return JSX tetap sama, tidak perlu diubah) ...
  return (
    <div className="bg-[#fdfbf7]">
      {/* HERO SECTION */}
      <section className="py-20 md:py-32 px-4 border-b-2 border-black bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-6xl md:text-9xl font-black tracking-tighter leading-[0.9] mb-8">
            VISUAL<br />
            DESIGNER<span className="text-red-600">.</span>
          </h1>
          <p className="text-xl md:text-2xl font-medium max-w-2xl border-l-4 border-black pl-6 py-2">
            Crafting digital experiences with bold typography, meaningful interactions, and clean code.
          </p>
        </div>
      </section>

      {/* PORTFOLIO GRID */}
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <h2 className="text-4xl font-extrabold uppercase tracking-tight">Selected Works</h2>
          <span className="font-mono text-xs bg-black text-white px-2 py-1">{projects.length} PROJECTS</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {projects.map((project: any) => (
            <Link 
              href={`/project/${project.slug}`} 
              key={project.id}
              className="group block"
            >
              {/* Card Image Wrapper */}
              <div className="relative aspect-[4/3] border-2 border-black overflow-hidden shadow-hard transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-gray-100">
                {project.hero_image_url ? (
                  <Image 
                    src={project.hero_image_url} 
                    alt={project.title} 
                    fill
                    className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400 font-mono">NO IMAGE</div>
                )}
                
                {/* Overlay Badge */}
                <div className="absolute top-4 left-4 bg-white border-2 border-black px-3 py-1 text-xs font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                  {project.client_name || 'Personal'}
                </div>
              </div>

              {/* Card Text */}
              <div className="mt-4 flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold leading-tight group-hover:underline decoration-2 underline-offset-4">{project.title}</h3>
                  <p className="text-sm text-gray-500 font-mono mt-1">{project.year_completed} — {project.short_description}</p>
                </div>
                <ArrowUpRight className="opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </Link>
          ))}
        </div>
        
        {projects.length === 0 && (
           <div className="text-center py-20 border-2 border-dashed border-gray-300">
             <p className="text-gray-400 text-lg">No projects published yet.</p>
             <Link href="/login" className="text-blue-600 underline">Login to add projects</Link>
           </div>
        )}
      </section>
    </div>
  )
}