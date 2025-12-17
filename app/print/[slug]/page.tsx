import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'

// Layout print tidak butuh navbar/footer, jadi kita pakai root layout default nextjs
// atau kita force CSS inject langsung disini.

type Params = Promise<{ slug: string }>

export default async function PrintLayoutPage({ params }: { params: Params }) {
  const { slug } = await params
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

  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!project) return notFound()

  return (
    <div className="bg-white min-h-screen text-black font-sans p-[10mm] max-w-[210mm] mx-auto">
      {/* CSS Khusus Print (Inline agar terjamin) */}
      <style>{`
        @page { margin: 0; size: A4; }
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
        .page-break { page-break-after: always; }
      `}</style>

      {/* Cover Page */}
      <div className="h-[270mm] flex flex-col justify-end border-b-4 border-black pb-10 mb-10 relative page-break">
        {project.hero_image_url && (
            <div className="absolute top-0 left-0 w-full h-[50%] overflow-hidden border-2 border-black">
                 {/* Gunakan img tag biasa agar puppeteer tidak bingung loading next/image */}
                 <img src={project.hero_image_url} className="w-full h-full object-cover" />
            </div>
        )}
        
        <div className="mt-auto">
            <h1 className="text-6xl font-black uppercase tracking-tighter mb-4 leading-none">{project.title}</h1>
            <div className="flex gap-8 border-t-2 border-black pt-4">
                <div>
                    <span className="block text-xs uppercase text-gray-500">Client</span>
                    <span className="font-bold text-xl">{project.client_name}</span>
                </div>
                <div>
                    <span className="block text-xs uppercase text-gray-500">Year</span>
                    <span className="font-bold text-xl">{project.year_completed}</span>
                </div>
            </div>
        </div>
      </div>

      {/* Content Page */}
      <div className="prose prose-xl max-w-none">
         {/* Render HTML Content */}
         <div dangerouslySetInnerHTML={{ __html: project.content_html }} />
      </div>

      {/* Footer Branding di setiap halaman (Opsional, sulit dikontrol di HTML biasa, biasanya via header/footer puppeteer) */}
      <div className="fixed bottom-0 left-0 w-full text-center text-[10px] text-gray-400 py-2 border-t border-gray-100">
        Generated from MyPortfolio • {new Date().getFullYear()}
      </div>
    </div>
  )
}