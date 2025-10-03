'use client'

import { MenuButtonProps } from '@/types/editor.types'

export const MenuButton = ({ 
  onClick, 
  isActive = false, 
  disabled = false, 
  title, 
  children 
}: MenuButtonProps) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`
        p-2 rounded-md transition-all duration-200
        ${isActive 
          ? 'bg-blue-100 text-blue-700' 
          : 'text-gray-700 hover:bg-gray-100'
        }
        ${disabled 
          ? 'opacity-40 cursor-not-allowed' 
          : 'hover:shadow-sm'
        }
      `}
    >
      {children}
    </button>
  )
}