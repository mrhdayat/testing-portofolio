'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { Project } from '@/types'
import { Plus, ArrowUpRight, Loader2, Trash2, Pencil } from 'lucide-react'

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  // Fungsi Fetch Data
  const fetchProjects = async () => {
    setLoading(true)
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
    if (data) setProjects(data as any)
    setLoading(false)
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  // Fungsi Hapus Project
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      const { error } = await supabase.from('projects').delete().eq('id', id)
      if (error) {
        alert('Error deleting: ' + error.message)
      } else {
        // Refresh data tanpa reload page
        setProjects(projects.filter(p => p.id !== id))
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header Section */}
      <div className="flex justify-between items-end mb-10 border-b-2 border-black pb-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">Dashboard</h1>
          <p className="text-gray-500 max-w-md">Manage your portfolio items.</p>
        </div>
        <Link href="/admin/projects/create" className="btn-brutal flex items-center gap-2">
          <Plus size={18} /> Create New
        </Link>
      </div>

      {/* Project Table */}
      <div className="card-brutal p-0 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-black text-white">
            <tr>
              <th className="p-4 font-mono text-xs uppercase tracking-wider w-1/2">Project Name</th>
              <th className="p-4 font-mono text-xs uppercase tracking-wider">Client</th>
              <th className="p-4 font-mono text-xs uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={3} className="p-12 text-center text-gray-500">
                   <Loader2 className="animate-spin mx-auto mb-2" /> Loading...
                </td>
              </tr>
            ) : projects.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-12 text-center text-gray-500 bg-gray-50">
                  No projects yet.
                </td>
              </tr>
            ) : (
              projects.map((project) => (
                <tr key={project.id} className="group hover:bg-yellow-50 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-lg">{project.title}</div>
                    <div className="text-xs text-gray-400 font-mono mt-1">/{project.slug}</div>
                  </td>
                  <td className="p-4 text-sm">{project.client_name}</td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    {/* View Button */}
                    <Link 
                      href={`/project/${project.slug}`} 
                      target='_blank'
                      title="View Live"
                      className="p-2 border-2 border-transparent hover:border-black hover:bg-white rounded transition-all"
                    >
                      <ArrowUpRight size={16} />
                    </Link>

                    {/* Edit Button */}
                    <Link 
                      href={`/admin/projects/${project.id}`} 
                      title="Edit"
                      className="p-2 border-2 border-transparent hover:border-black hover:bg-white rounded transition-all text-blue-600"
                    >
                      <Pencil size={16} />
                    </Link>

                    {/* Delete Button */}
                    <button 
                      onClick={() => handleDelete(project.id)}
                      title="Delete"
                      className="p-2 border-2 border-transparent hover:border-black hover:bg-red-50 rounded transition-all text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}