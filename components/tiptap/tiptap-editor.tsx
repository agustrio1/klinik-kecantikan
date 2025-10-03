'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import { MenuBar } from './MenuBar'
import { EditorStyles } from './EditorStyles'
import { editorExtensions, editorContent, editorProps } from '@/lib/editor-config'

export const TiptapEditor = () => {
  const editor = useEditor({
    extensions: editorExtensions,
    content: editorContent,
    immediatelyRender: false,
    editorProps,
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-2 sm:p-4 lg:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-4 sm:mb-6">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Advanced Tiptap Editor v3
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Full-featured rich text editor with mobile-responsive design
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-xl overflow-hidden border border-gray-200">
          <MenuBar editor={editor} />
          
          <div className="p-3 sm:p-4 lg:p-6 min-h-[300px] sm:min-h-[400px] overflow-auto">
            <EditorContent editor={editor} />
          </div>
        </div>

        <div className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500 text-center px-2">
          <p className="mb-2">
            <strong>Features:</strong> H1-H6 • Alignment • Colors • Highlight • Tables • Images • Links • Code Blocks
          </p>
          <p>Built with Tiptap v3 • Next.js • TypeScript • Tailwind CSS</p>
        </div>
      </div>

      <EditorStyles />
    </div>
  )
}