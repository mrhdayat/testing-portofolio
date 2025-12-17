'use client'
import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'

export default function DownloadPdfButton({ slug, title }: { slug: string, title: string }) {
  const [loading, setLoading] = useState(false)

  const handleDownload = async () => {
    setLoading(true)
    try {
      // Kita akan buat API ini di langkah berikutnya
      const response = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      })

      if (!response.ok) throw new Error('Failed to generate PDF')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${title.replace(/\s+/g, '-')}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      alert('Error generating PDF. Please try again.')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button 
      onClick={handleDownload}
      disabled={loading}
      className="fixed bottom-8 right-8 z-40 btn-brutal flex items-center gap-2 shadow-[4px_4px_0px_0px_white] hover:shadow-[6px_6px_0px_0px_white] bg-black text-white"
    >
      {loading ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
      {loading ? 'GENERATING PDF...' : 'DOWNLOAD PDF'}
    </button>
  )
}