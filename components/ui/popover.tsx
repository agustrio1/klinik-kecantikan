"use client"

import { useState, useRef, useEffect, ReactNode, MouseEvent } from "react"

interface PopoverContextType {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLDivElement>
  contentRef: React.RefObject<HTMLDivElement>
}

const PopoverContext = React.createContext<PopoverContextType | null>(null)

interface PopoverProps {
  children: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function Popover({ children, open: controlledOpen, onOpenChange }: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const triggerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen

  const setOpen = (newOpen: boolean) => {
    if (!isControlled) {
      setInternalOpen(newOpen)
    }
    onOpenChange?.(newOpen)
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        open &&
        triggerRef.current &&
        contentRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside as any)
      return () => document.removeEventListener("mousedown", handleClickOutside as any)
    }
  }, [open])

  return (
    <PopoverContext.Provider value={{ open, setOpen, triggerRef, contentRef }}>
      <div className="relative inline-block">{children}</div>
    </PopoverContext.Provider>
  )
}

interface PopoverTriggerProps {
  children: ReactNode
  asChild?: boolean
}

export function PopoverTrigger({ children, asChild = false }: PopoverTriggerProps) {
  const context = React.useContext(PopoverContext)
  if (!context) throw new Error("PopoverTrigger must be used within Popover")

  const handleClick = () => {
    context.setOpen(!context.open)
  }

  return (
    <div ref={context.triggerRef} onClick={handleClick}>
      {children}
    </div>
  )
}

interface PopoverContentProps {
  children: ReactNode
  className?: string
  align?: "start" | "center" | "end"
  sideOffset?: number
}

export function PopoverContent({ children, className = "", align = "center", sideOffset = 4 }: PopoverContentProps) {
  const context = React.useContext(PopoverContext)
  if (!context) throw new Error("PopoverContent must be used within Popover")

  if (!context.open) return null

  const alignClass = 
    align === "start" ? "left-0" : 
    align === "end" ? "right-0" : 
    "left-1/2 -translate-x-1/2"

  return (
    <div 
      ref={context.contentRef}
      className={`absolute z-50 w-72 rounded-md border border-gray-200 bg-white p-4 shadow-lg outline-none ${alignClass} ${className}`}
      style={{ top: `calc(100% + ${sideOffset}px)` }}
    >
      {children}
    </div>
  )
}

import * as React from "react"