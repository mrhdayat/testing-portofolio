'use client'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Bold, Italic, List, ListOrdered, Heading2 } from 'lucide-react'

type TiptapProps = {
  value: string
  onChange: (richText: string) => void
}

export default function TiptapEditor({ value, onChange }: TiptapProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    editorProps: {
      attributes: {
        // Class untuk area ketik (Brutalist Style)
        class: 'prose max-w-none focus:outline-none min-h-[200px] p-4 text-sm',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  if (!editor) return null

  // Helper untuk tombol toolbar active state
  const toggleBtn = (isActive: boolean) => 
    `p-2 border-r-2 border-black hover:bg-yellow-200 transition-colors ${isActive ? 'bg-black text-white' : 'bg-white text-black'}`

  return (
    <div className="border-2 border-black shadow-hard-sm">
      {/* Toolbar */}
      <div className="flex border-b-2 border-black bg-gray-50 flex-wrap">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={toggleBtn(editor.isActive('bold'))}
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={toggleBtn(editor.isActive('italic'))}
        >
          <Italic size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={toggleBtn(editor.isActive('heading', { level: 2 }))}
        >
          <Heading2 size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={toggleBtn(editor.isActive('bulletList'))}
        >
          <List size={16} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={toggleBtn(editor.isActive('orderedList'))}
        >
          <ListOrdered size={16} />
        </button>
      </div>

      {/* Area Ketik */}
      <EditorContent editor={editor} className="bg-white" />
    </div>
  )
}