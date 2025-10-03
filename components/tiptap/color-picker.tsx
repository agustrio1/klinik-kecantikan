'use client'

import { ColorPickerProps } from '@/types/editor.types'

export const ColorPicker = ({ value, onChange, onClose, label }: ColorPickerProps) => {
  const colors = [
    '#000000', '#ffffff', '#ef4444', '#f97316', '#f59e0b', '#eab308',
    '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
    '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
    '#f43f5e', '#64748b'
  ]

  return (
    <div className="absolute top-full left-0 mt-1 p-3 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[200px]">
      <div className="text-xs font-medium text-gray-700 mb-2">{label}</div>
      <div className="grid grid-cols-5 gap-2 mb-3">
        {colors.map((color) => (
          <button
            key={color}
            onClick={() => {
              onChange(color)
              onClose()
            }}
            className={`w-8 h-8 rounded border-2 transition-all hover:scale-110 ${
              value === color ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300'
            }`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-8 rounded border border-gray-300 cursor-pointer"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="#000000"
        />
      </div>
      <button
        onClick={onClose}
        className="w-full mt-2 px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
      >
        Close
      </button>
    </div>
  )
}