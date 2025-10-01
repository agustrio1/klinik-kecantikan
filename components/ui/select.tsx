'use client';

import * as React from 'react';

interface SelectContextValue {
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled?: boolean;
}

const SelectContext = React.createContext<SelectContextValue | undefined>(undefined);

function useSelectContext() {
  const context = React.useContext(SelectContext);
  if (!context) {
    throw new Error('Select components must be used within a Select');
  }
  return context;
}

interface SelectProps {
  children: React.ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
}

export function Select({ 
  children, 
  value: controlledValue, 
  defaultValue = '', 
  onValueChange,
  name,
  disabled = false 
}: SelectProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  
  const value = controlledValue !== undefined ? controlledValue : internalValue;
  
  const handleValueChange = (newValue: string) => {
    if (controlledValue === undefined) {
      setInternalValue(newValue);
    }
    onValueChange?.(newValue);
    setOpen(false);
  };

  return (
    <SelectContext.Provider value={{ value, onValueChange: handleValueChange, open, setOpen, disabled }}>
      {name && <input type="hidden" name={name} value={value} />}
      {children}
    </SelectContext.Provider>
  );
}

interface SelectTriggerProps {
  children: React.ReactNode;
  className?: string;
}

export function SelectTrigger({ children, className = '' }: SelectTriggerProps) {
  const { open, setOpen, disabled } = useSelectContext();
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  return (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => !disabled && setOpen(!open)}
      disabled={disabled}
      className={`
        flex h-10 w-full items-center justify-between rounded-md border border-gray-300 
        bg-white px-3 py-2 text-sm placeholder:text-gray-400
        focus:outline-none focus:ring-2 focus:ring-pink-600 focus:ring-offset-2
        disabled:cursor-not-allowed disabled:opacity-50
        ${className}
      `}
    >
      {children}
      <svg
        className="h-4 w-4 opacity-50"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </button>
  );
}

interface SelectValueProps {
  placeholder?: string;
}

export function SelectValue({ placeholder = 'Select...' }: SelectValueProps) {
  const { value } = useSelectContext();
  const [displayValue, setDisplayValue] = React.useState<string>(placeholder);

  React.useEffect(() => {
    if (!value) {
      setDisplayValue(placeholder);
    }
  }, [value, placeholder]);

  return (
    <span className={value ? 'text-gray-900' : 'text-gray-400'}>
      {displayValue}
    </span>
  );
}

interface SelectContentProps {
  children: React.ReactNode;
  className?: string;
}

export function SelectContent({ children, className = '' }: SelectContentProps) {
  const { open, setOpen } = useSelectContext();
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (contentRef.current && !contentRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div
      ref={contentRef}
      className={`
        absolute z-50 mt-1 w-full rounded-md border border-gray-200 bg-white 
        shadow-lg max-h-60 overflow-auto
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface SelectItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export function SelectItem({ value, children, className = '' }: SelectItemProps) {
  const { value: selectedValue, onValueChange } = useSelectContext();
  const itemRef = React.useRef<HTMLDivElement>(null);

  const isSelected = selectedValue === value;

  React.useEffect(() => {
    if (isSelected && itemRef.current) {
      const displayElement = itemRef.current.closest('[role="listbox"]')
        ?.closest('button')
        ?.querySelector('[data-select-value]');
      
      if (displayElement) {
        displayElement.textContent = children as string;
      }
    }
  }, [isSelected, children]);

  return (
    <div
      ref={itemRef}
      role="option"
      aria-selected={isSelected}
      onClick={() => onValueChange(value)}
      className={`
        relative flex w-full cursor-pointer select-none items-center rounded-sm 
        px-3 py-2 text-sm outline-none
        hover:bg-gray-100 focus:bg-gray-100
        ${isSelected ? 'bg-gray-50 font-medium' : ''}
        ${className}
      `}
    >
      {isSelected && (
        <svg
          className="mr-2 h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      )}
      {children}
    </div>
  );
}

export function SelectValueUpdater() {
  const { value } = useSelectContext();
  const [, forceUpdate] = React.useReducer(x => x + 1, 0);

  React.useEffect(() => {
    forceUpdate();
  }, [value]);

  return null;
}

interface SelectRootProps {
  children: React.ReactNode;
  className?: string;
}

export function SelectRoot({ children, className = '' }: SelectRootProps) {
  return (
    <div className={`relative ${className}`}>
      {children}
    </div>
  );
}