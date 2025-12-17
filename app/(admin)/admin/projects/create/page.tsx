// app/(admin)/admin/projects/create/page.tsx
'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Upload, ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import TiptapEditor from '@/components/admin/TiptapEditor' // <--- IMPORT INI

type FormData = {
  title: string;
  slug: string;
  client_name: string;
  year_completed: string;
  short_description: string;
  // content_html tidak masuk register form biasa karena dikelola manual state
}

export default function CreateProjectPage() {
  const { register, handleSubmit, watch, setValue } = useForm<FormData>()
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  
  // STATE BARU UNTUK KONTEN
  const [content, setContent] = useState('<p>Write your case study here...</p>')
  
  const router = useRouter()
  const supabase = createClient()

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue('title', e.target.value)
    const slug = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
    setValue('slug', slug)
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    let heroImageUrl = null

    try {
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${data.slug}-${Date.now()}.${fileExt}`
        const { error: uploadError } = await supabase.storage.from('portfolio-assets').upload(fileName, imageFile)
        if (uploadError) throw uploadError
        const { data: publicUrlData } = supabase.storage.from('portfolio-assets').getPublicUrl(fileName)
        heroImageUrl = publicUrlData.publicUrl
      }

      const { error: insertError } = await supabase.from('projects').insert({
        ...data,
        hero_image_url: heroImageUrl,
        is_published: true,
        content_html: content // <--- KIRIM ISI TIPTAP DISINI
      })

      if (insertError) throw insertError

      router.push('/admin/dashboard')
    } catch (error: any) {
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <Link href="/admin/dashboard" className="inline-flex items-center text-sm font-bold mb-6 hover:underline">
        <ArrowLeft size={16} className="mr-2" /> Back to Dashboard
      </Link>

      <div className="card-brutal">
        <div className="mb-8 border-b-2 border-gray-100 pb-4">
          <h1 className="text-3xl font-extrabold tracking-tight">New Project</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* Section 1: Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 font-mono">Project Title</label>
                <input {...register('title')} onChange={handleTitleChange} className="input-brutal" required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 font-mono">Slug</label>
                <input {...register('slug')} className="input-brutal bg-gray-50" readOnly />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 font-mono">Client</label>
                  <input {...register('client_name')} className="input-brutal" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 font-mono">Year</label>
                  <input {...register('year_completed')} type="number" defaultValue={2025} className="input-brutal" />
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 font-mono">Cover Image</label>
              <div className={`relative border-2 border-dashed border-gray-300 hover:border-black transition-colors rounded-none p-4 h-full min-h-[200px] flex flex-col items-center justify-center text-center bg-gray-50 cursor-pointer overflow-hidden group ${previewUrl ? 'border-solid border-black' : ''}`}>
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-10" accept="image/*" onChange={handleImageChange} />
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <>
                    <div className="bg-white p-3 rounded-full border-2 border-gray-200 mb-2 group-hover:border-black transition-all">
                      <Upload className="w-6 h-6 text-gray-400 group-hover:text-black" />
                    </div>
                    <span className="text-sm font-bold text-gray-500 group-hover:text-black">Upload Cover</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Content */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1 font-mono">Short Description</label>
              <textarea {...register('short_description')} className="input-brutal min-h-[80px]" placeholder="Summary used for cards..."></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1 font-mono">Case Study Content</label>
              {/* Panggil Tiptap Disini */}
              <TiptapEditor value={content} onChange={(newContent) => setContent(newContent)} />
            </div>
          </div>

          <div className="pt-4 border-t-2 border-gray-100">
            <button type="submit" disabled={loading} className="btn-brutal w-full flex justify-center items-center gap-2 py-3 text-base">
              {loading ? <Loader2 className="animate-spin" /> : 'Publish Project'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}