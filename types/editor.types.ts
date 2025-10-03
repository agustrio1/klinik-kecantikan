import { Editor } from '@tiptap/react'

export interface MenuBarProps {
  editor: Editor | null
}

export interface MenuButtonProps {
  onClick: () => void
  isActive?: boolean
  disabled?: boolean
  title: string
  children: React.ReactNode
}

export interface LinkInputProps {
  value: string
  onChange: (value: string) => void
  onApply: () => void
  onCancel: () => void
}