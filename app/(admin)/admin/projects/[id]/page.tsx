// app/(admin)/admin/projects/[id]/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Upload, ArrowLeft, Loader2, Save } from 'lucide-react'
import Link from 'next/link'
import TiptapEditor from '@/components/admin/TiptapEditor'
import React from 'react' // Import React untuk fix use()

type FormData = {
  title: string;
  slug: string;
  client_name: string;
  year_completed: string;
  short_description: string;
}

// Fix params untuk Next.js 15
export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  // Unwrapping params dengan React.use()
  const { id } = React.use(params)
  
  const { register, handleSubmit, setValue, watch } = useForm<FormData>()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [content, setContent] = useState('')
  
  const router = useRouter()
  const supabase = createClient()

  // 1. Fetch Data Lama saat halaman dibuka
  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error || !data) {
        alert('Project not found!')
        router.push('/admin/dashboard')
        return
      }

      // Isi form dengan data database
      setValue('title', data.title)
      setValue('slug', data.slug)
      setValue('client_name', data.client_name)
      setValue('year_completed', data.year_completed)
      setValue('short_description', data.short_description)
      setPreviewUrl(data.hero_image_url)
      setContent(data.content_html || '')
      
      setFetching(false)
    }

    fetchData()
  }, [id, supabase, router, setValue])

  // 2. Handle Update
  const onSubmit = async (data: FormData) => {
    setLoading(true)
    let heroImageUrl = previewUrl // Default pakai URL lama

    try {
      // Jika user upload gambar baru, replace URL lama
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${data.slug}-${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('portfolio-assets')
          .upload(fileName, imageFile)
        
        if (uploadError) throw uploadError
        
        const { data: publicUrlData } = supabase.storage
          .from('portfolio-assets')
          .getPublicUrl(fileName)
        
        heroImageUrl = publicUrlData.publicUrl
      }

      // Update Database
      const { error: updateError } = await supabase
        .from('projects')
        .update({
          title: data.title,
          slug: data.slug,
          client_name: data.client_name,
          year_completed: data.year_completed,
          short_description: data.short_description,
          hero_image_url: heroImageUrl,
          content_html: content,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)

      if (updateError) throw updateError

      alert('Project updated successfully!')
      router.push('/admin/dashboard')
    } catch (error: any) {
      alert('Error updating: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  if (fetching) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <Link href="/admin/dashboard" className="inline-flex items-center text-sm font-bold mb-6 hover:underline">
        <ArrowLeft size={16} className="mr-2" /> Back to Dashboard
      </Link>

      <div className="card-brutal border-yellow-400"> {/* Aksen kuning untuk mode edit */}
        <div className="mb-8 border-b-2 border-gray-100 pb-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Edit Project</h1>
            <p className="text-gray-500 mt-1">Editing: {watch('title')}</p>
          </div>
          <div className="bg-yellow-100 px-3 py-1 rounded border-2 border-black font-mono text-xs font-bold">
            EDIT MODE
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 font-mono">Project Title</label>
                <input {...register('title')} className="input-brutal" required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 font-mono">Slug (URL)</label>
                <input {...register('slug')} className="input-brutal bg-gray-100 text-gray-500" readOnly title="Slug cannot be changed directly to prevent broken links" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 font-mono">Client</label>
                  <input {...register('client_name')} className="input-brutal" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1 font-mono">Year</label>
                  <input {...register('year_completed')} className="input-brutal" />
                </div>
              </div>
            </div>

            {/* Image Preview & Change */}
            <div>
              <label className="block text-xs font-bold uppercase mb-1 font-mono">Cover Image</label>
              <div className="relative border-2 border-black p-2 h-full min-h-[200px] flex flex-col items-center justify-center bg-gray-50 group">
                <img src={previewUrl || ''} className="w-full h-48 object-cover border border-black mb-2" alt="Cover" />
                
                <label className="btn-brutal-white text-xs cursor-pointer relative z-10">
                  Change Image
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1 font-mono">Short Description</label>
              <textarea {...register('short_description')} className="input-brutal min-h-[80px]"></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1 font-mono">Case Study Content</label>
              <TiptapEditor value={content} onChange={(newContent) => setContent(newContent)} />
            </div>
          </div>

          <div className="pt-4 border-t-2 border-gray-100">
            <button type="submit" disabled={loading} className="btn-brutal w-full flex justify-center items-center gap-2 py-3 text-base">
              {loading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
              {loading ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}