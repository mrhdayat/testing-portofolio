import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import DownloadPdfButton from '@/components/project/DownloadPdfButton'

// TypeScript Fix untuk Next.js 15+
type Params = Promise<{ slug: string }>

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { slug } = await params // Await params dulu!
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

  // Fetch Data
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!project) return notFound()

  return (
    <article className="min-h-screen bg-[#fdfbf7] pb-20">
      
      {/* 1. Header Navigation */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider hover:underline decoration-2 underline-offset-4">
          <ArrowLeft size={16} /> Back to Works
        </Link>
      </div>

      {/* 2. Hero Image Big */}
      <div className="w-full h-[50vh] md:h-[70vh] relative border-y-2 border-black bg-gray-200 overflow-hidden">
        {project.hero_image_url ? (
          <Image 
            src={project.hero_image_url} 
            alt={project.title} 
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="flex items-center justify-center h-full font-mono text-gray-400">NO HERO IMAGE</div>
        )}
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-10 relative z-10">
        <div className="card-brutal bg-white p-8 md:p-12">
          
          {/* 3. Title & Meta Grid */}
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-8 leading-[0.9] uppercase">
            {project.title}
          </h1>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t-2 border-black pt-6 mb-10">
            <div>
              <span className="block font-mono text-xs text-gray-500 uppercase mb-1">Client</span>
              <span className="font-bold text-lg">{project.client_name}</span>
            </div>
            <div>
              <span className="block font-mono text-xs text-gray-500 uppercase mb-1">Year</span>
              <span className="font-bold text-lg">{project.year_completed}</span>
            </div>
            <div>
              <span className="block font-mono text-xs text-gray-500 uppercase mb-1">Role</span>
              <span className="font-bold text-lg">Visual Design</span> 
              {/* Bisa diupdate dinamis jika ada kolom role di DB */}
            </div>
            <div>
              <span className="block font-mono text-xs text-gray-500 uppercase mb-1">Category</span>
              <span className="font-bold text-lg">Branding</span>
            </div>
          </div>

          {/* 4. Content Area */}
          <div className="prose prose-lg prose-headings:font-bold prose-headings:font-sans prose-p:font-sans prose-img:border-2 prose-img:border-black prose-img:shadow-hard max-w-none">
             <div dangerouslySetInnerHTML={{ __html: project.content_html || '<p>No content details yet.</p>' }} />
          </div>
        </div>
      </div>

      {/* 5. Floating Download Button */}
      <DownloadPdfButton slug={project.slug} title={project.title} />

    </article>
  )
}