'use client'

import { useState } from 'react'
import { 
  Bold, Italic, Strikethrough, Code, Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Undo, Redo, Link2, Link2Off,
  AlignLeft, AlignCenter, AlignRight, AlignJustify, Underline,
  Minus, RemoveFormatting, Image, Table, Subscript, Superscript,
  Palette, Highlighter, ChevronDown, Menu, X
} from 'lucide-react'
import { MenuBarProps } from '@/types/editor.types'
import { MenuButton } from './menu-button'
import { LinkInput } from './link-input'
import { ColorPicker } from './color-picker'

export const MenuBar = ({ editor }: MenuBarProps) => {
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showHighlightPicker, setShowHighlightPicker] = useState(false)
  const [showHeadingMenu, setShowHeadingMenu] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (!editor) return null

  const setLink = () => {
    if (linkUrl === '') {
      editor.chain().focus().unsetLink().run()
      setShowLinkInput(false)
      return
    }
    editor.chain().focus().setLink({ href: linkUrl }).run()
    setShowLinkInput(false)
    setLinkUrl('')
  }

  const toggleLink = () => {
    const previousUrl = editor.getAttributes('link').href
    if (previousUrl) {
      editor.chain().focus().unsetLink().run()
    } else {
      setShowLinkInput(!showLinkInput)
      if (!showLinkInput) {
        setLinkUrl(previousUrl || '')
      }
    }
  }

  const addImage = () => {
    const url = window.prompt('Enter image URL:')
    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }

  const insertTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
  }

  return (
    <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
      {/* Mobile Menu Toggle */}
      <div className="lg:hidden flex items-center justify-between p-2 border-b border-gray-100">
        <span className="text-sm font-medium text-gray-700">Editor Tools</span>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 hover:bg-gray-100 rounded-md"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Menu Bar - Hidden on mobile unless toggled */}
      <div className={`
        ${mobileMenuOpen ? 'block' : 'hidden'} lg:block
        overflow-x-auto
      `}>
        {/* Text Formatting */}
        <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-100">
          <div className="text-xs text-gray-500 w-full lg:w-auto mb-1 lg:mb-0">Text:</div>
          <MenuButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive('bold')}
            title="Bold (Ctrl+B)"
          >
            <Bold className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive('italic')}
            title="Italic (Ctrl+I)"
          >
            <Italic className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            isActive={editor.isActive('underline')}
            title="Underline (Ctrl+U)"
          >
            <Underline className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            isActive={editor.isActive('strike')}
            title="Strikethrough"
          >
            <Strikethrough className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleCode().run()}
            isActive={editor.isActive('code')}
            title="Code"
          >
            <Code className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleSubscript().run()}
            isActive={editor.isActive('subscript')}
            title="Subscript"
          >
            <Subscript className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleSuperscript().run()}
            isActive={editor.isActive('superscript')}
            title="Superscript"
          >
            <Superscript className="w-4 h-4" />
          </MenuButton>

          <div className="w-px h-6 bg-gray-300 mx-1 hidden lg:block" />

          {/* Color Picker */}
          <div className="relative">
            <MenuButton
              onClick={() => setShowColorPicker(!showColorPicker)}
              isActive={showColorPicker}
              title="Text Color"
            >
              <Palette className="w-4 h-4" />
            </MenuButton>
            {showColorPicker && (
              <ColorPicker
                value={editor.getAttributes('textStyle').color || '#000000'}
                onChange={(color) => editor.chain().focus().setColor(color).run()}
                onClose={() => setShowColorPicker(false)}
                label="Text Color"
              />
            )}
          </div>

          {/* Highlight Picker */}
          <div className="relative">
            <MenuButton
              onClick={() => setShowHighlightPicker(!showHighlightPicker)}
              isActive={showHighlightPicker}
              title="Highlight"
            >
              <Highlighter className="w-4 h-4" />
            </MenuButton>
            {showHighlightPicker && (
              <ColorPicker
                value={editor.getAttributes('highlight').color || '#ffff00'}
                onChange={(color) => editor.chain().focus().toggleHighlight({ color }).run()}
                onClose={() => setShowHighlightPicker(false)}
                label="Highlight Color"
              />
            )}
          </div>
        </div>

        {/* Headings */}
        <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-100">
          <div className="text-xs text-gray-500 w-full lg:w-auto mb-1 lg:mb-0">Headings:</div>
          <MenuButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            isActive={editor.isActive('heading', { level: 1 })}
            title="Heading 1"
          >
            <Heading1 className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            isActive={editor.isActive('heading', { level: 2 })}
            title="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            isActive={editor.isActive('heading', { level: 3 })}
            title="Heading 3"
          >
            <Heading3 className="w-4 h-4" />
          </MenuButton>

          <div className="relative">
            <MenuButton
              onClick={() => setShowHeadingMenu(!showHeadingMenu)}
              title="More Headings"
            >
              <span className="text-xs font-semibold">H</span>
              <ChevronDown className="w-3 h-3 ml-1" />
            </MenuButton>
            {showHeadingMenu && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 min-w-[120px]">
                {[4, 5, 6].map((level) => (
                  <button
                    key={level}
                    onClick={() => {
                      editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 | 4 | 5 | 6 }).run()
                      setShowHeadingMenu(false)
                    }}
                    className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-100 ${
                      editor.isActive('heading', { level }) ? 'bg-blue-50 text-blue-700' : ''
                    }`}
                  >
                    Heading {level}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Alignment */}
        <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-100">
          <div className="text-xs text-gray-500 w-full lg:w-auto mb-1 lg:mb-0">Align:</div>
          <MenuButton
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
            isActive={editor.isActive({ textAlign: 'left' })}
            title="Align Left"
          >
            <AlignLeft className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            isActive={editor.isActive({ textAlign: 'center' })}
            title="Align Center"
          >
            <AlignCenter className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
            isActive={editor.isActive({ textAlign: 'right' })}
            title="Align Right"
          >
            <AlignRight className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().setTextAlign('justify').run()}
            isActive={editor.isActive({ textAlign: 'justify' })}
            title="Justify"
          >
            <AlignJustify className="w-4 h-4" />
          </MenuButton>
        </div>

        {/* Lists & Blocks */}
        <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-100">
          <div className="text-xs text-gray-500 w-full lg:w-auto mb-1 lg:mb-0">Lists:</div>
          <MenuButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive('bulletList')}
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive('orderedList')}
            title="Ordered List"
          >
            <ListOrdered className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            isActive={editor.isActive('blockquote')}
            title="Blockquote"
          >
            <Quote className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            isActive={editor.isActive('codeBlock')}
            title="Code Block"
          >
            <Code className="w-4 h-4 font-bold" />
          </MenuButton>
        </div>

        {/* Insert & Actions */}
        <div className="flex flex-wrap items-center gap-1 p-2">
          <div className="text-xs text-gray-500 w-full lg:w-auto mb-1 lg:mb-0">Insert:</div>
          <MenuButton
            onClick={toggleLink}
            isActive={editor.isActive('link')}
            title={editor.isActive('link') ? 'Remove Link' : 'Add Link'}
          >
            {editor.isActive('link') ? <Link2Off className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
          </MenuButton>

          <MenuButton
            onClick={addImage}
            title="Add Image"
          >
            <Image className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={insertTable}
            title="Insert Table"
          >
            <Table className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            title="Horizontal Rule"
          >
            <Minus className="w-4 h-4" />
          </MenuButton>

          <div className="w-px h-6 bg-gray-300 mx-1 hidden lg:block" />

          <MenuButton
            onClick={() => editor.chain().focus().unsetAllMarks().run()}
            title="Clear Formatting"
          >
            <RemoveFormatting className="w-4 h-4" />
          </MenuButton>

          <div className="w-px h-6 bg-gray-300 mx-1 hidden lg:block" />

          <MenuButton
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo (Ctrl+Z)"
          >
            <Undo className="w-4 h-4" />
          </MenuButton>

          <MenuButton
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo (Ctrl+Y)"
          >
            <Redo className="w-4 h-4" />
          </MenuButton>
        </div>
      </div>

      {showLinkInput && (
        <LinkInput
          value={linkUrl}
          onChange={setLinkUrl}
          onApply={setLink}
          onCancel={() => {
            setShowLinkInput(false)
            setLinkUrl('')
          }}
        />
      )}
    </div>
  )
}