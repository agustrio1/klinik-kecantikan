'use client'

import { LinkInputProps } from '@/types/editor.types'

export const LinkInput = ({ value, onChange, onApply, onCancel }: LinkInputProps) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onApply()
    }
    if (e.key === 'Escape') {
      onCancel()
    }
  }

  return (
    <div className="px-2 pb-2 flex gap-2 items-center">
      <input
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="https://example.com"
        className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        autoFocus
      />
      <button
        onClick={onApply}
        className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
      >
        Apply
      </button>
      <button
        onClick={onCancel}
        className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
      >
        Cancel
      </button>
    </div>
  )
}