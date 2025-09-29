'use client';

import React, { 
  createContext, 
  useContext, 
  useState, 
  useEffect, 
  useRef,
  KeyboardEvent,
  ReactNode,
  forwardRef
} from 'react';
import { Search, Check } from 'lucide-react';

// Types
interface CommandContextType {
  search: string;
  setSearch: (search: string) => void;
  filtered: Set<string>;
  setFiltered: (filtered: Set<string>) => void;
  value: string;
  setValue: (value: string) => void;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  items: string[];
  setItems: (items: string[]) => void;
}

// Context
const CommandContext = createContext<CommandContextType | null>(null);

const useCommand = () => {
  const context = useContext(CommandContext);
  if (!context) {
    throw new Error('useCommand must be used within a Command');
  }
  return context;
};

// Helper function to filter items
const filterItems = (items: string[], search: string): Set<string> => {
  const filtered = new Set<string>();
  const searchLower = search.toLowerCase();
  
  items.forEach(item => {
    if (item.toLowerCase().includes(searchLower)) {
      filtered.add(item);
    }
  });
  
  return filtered;
};

// Main Command Component
interface CommandProps {
  children: ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
  filter?: (value: string, search: string) => boolean;
  className?: string;
}

export const Command = forwardRef<HTMLDivElement, CommandProps>(({
  children,
  value = '',
  onValueChange,
  className = '',
  ...props
}, ref) => {
  const [search, setSearch] = useState('');
  const [filtered, setFiltered] = useState<Set<string>>(new Set());
  const [internalValue, setInternalValue] = useState(value);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [items, setItems] = useState<string[]>([]);

  const actualValue = value || internalValue;
  const setValue = (newValue: string) => {
    if (onValueChange) {
      onValueChange(newValue);
    } else {
      setInternalValue(newValue);
    }
  };

  useEffect(() => {
    const newFiltered = filterItems(items, search);
    setFiltered(newFiltered);
    setActiveIndex(-1);
  }, [items, search]);

  const handleKeyDown = (e: KeyboardEvent) => {
    const filteredItems = Array.from(filtered);
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(prev => 
          prev < filteredItems.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => 
          prev > 0 ? prev - 1 : filteredItems.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && filteredItems[activeIndex]) {
          setValue(filteredItems[activeIndex]);
        }
        break;
      case 'Escape':
        setSearch('');
        setActiveIndex(-1);
        break;
    }
  };

  return (
    <CommandContext.Provider value={{
      search,
      setSearch,
      filtered,
      setFiltered,
      value: actualValue,
      setValue,
      activeIndex,
      setActiveIndex,
      items,
      setItems
    }}>
      <div
        ref={ref}
        className={`flex h-full w-full flex-col overflow-hidden rounded-md bg-white text-gray-950 border border-gray-200 ${className}`}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
});

Command.displayName = 'Command';

// Command Input
interface CommandInputProps {
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

export const CommandInput = forwardRef<HTMLInputElement, CommandInputProps>(({
  placeholder = 'Type a command or search...',
  className = '',
  ...props
}, ref) => {
  const { search, setSearch } = useCommand();

  return (
    <div className="flex items-center border-b border-gray-200 px-3">
      <Search className="mr-2 h-4 w-4 shrink-0 text-gray-500" />
      <input
        ref={ref}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={`flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-gray-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
});

CommandInput.displayName = 'CommandInput';

// Command List
interface CommandListProps {
  children: ReactNode;
  className?: string;
}

export const CommandList = forwardRef<HTMLDivElement, CommandListProps>(({
  children,
  className = '',
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`max-h-[300px] overflow-y-auto overflow-x-hidden ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

CommandList.displayName = 'CommandList';

// Command Empty
interface CommandEmptyProps {
  children?: ReactNode;
  className?: string;
}

export const CommandEmpty = forwardRef<HTMLDivElement, CommandEmptyProps>(({
  children = 'No results found.',
  className = '',
  ...props
}, ref) => {
  const { filtered } = useCommand();

  if (filtered.size > 0) return null;

  return (
    <div
      ref={ref}
      className={`py-6 text-center text-sm text-gray-500 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

CommandEmpty.displayName = 'CommandEmpty';

// Command Group
interface CommandGroupProps {
  children: ReactNode;
  heading?: string;
  className?: string;
}

export const CommandGroup = forwardRef<HTMLDivElement, CommandGroupProps>(({
  children,
  heading,
  className = '',
  ...props
}, ref) => {
  return (
    <div ref={ref} className={`overflow-hidden p-1 ${className}`} {...props}>
      {heading && (
        <div className="px-2 py-1.5 text-xs font-medium text-gray-500">
          {heading}
        </div>
      )}
      {children}
    </div>
  );
});

CommandGroup.displayName = 'CommandGroup';

// Command Item
interface CommandItemProps {
  children: ReactNode;
  value?: string;
  onSelect?: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export const CommandItem = forwardRef<HTMLDivElement, CommandItemProps>(({
  children,
  value = '',
  onSelect,
  disabled = false,
  className = '',
  ...props
}, ref) => {
  const { 
    filtered, 
    setValue, 
    value: selectedValue,
    activeIndex,
    items,
    setItems,
    setActiveIndex
  } = useCommand();

  const itemRef = useRef<HTMLDivElement>(null);
  const filteredArray = Array.from(filtered);
  const isActive = filteredArray[activeIndex] === value;
  const isSelected = selectedValue === value;

  // Register item
  useEffect(() => {
    if (value) {
      setItems(prev => {
        if (!prev.includes(value)) {
          return [...prev, value];
        }
        return prev;
      });
    }
  }, [value, setItems]);

  // Scroll into view when active
  useEffect(() => {
    if (isActive && itemRef.current) {
      itemRef.current.scrollIntoView({ 
        block: 'nearest', 
        behavior: 'smooth' 
      });
    }
  }, [isActive]);

  // Don't render if filtered out
  if (!filtered.has(value)) return null;

  const handleSelect = () => {
    if (disabled) return;
    setValue(value);
    if (onSelect) {
      onSelect(value);
    }
  };

  const handleMouseEnter = () => {
    const index = filteredArray.indexOf(value);
    setActiveIndex(index);
  };

  return (
    <div
      ref={itemRef}
      className={`relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors
        ${isActive 
          ? 'bg-gray-100 text-gray-900' 
          : 'hover:bg-gray-50'
        }
        ${disabled 
          ? 'pointer-events-none opacity-50' 
          : ''
        }
        ${className}`}
      onClick={handleSelect}
      onMouseEnter={handleMouseEnter}
      {...props}
    >
      {isSelected && (
        <Check className="mr-2 h-4 w-4 text-gray-600" />
      )}
      {children}
    </div>
  );
});

CommandItem.displayName = 'CommandItem';

// Command Separator
interface CommandSeparatorProps {
  className?: string;
}

export const CommandSeparator = forwardRef<HTMLDivElement, CommandSeparatorProps>(({
  className = '',
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`-mx-1 my-1 h-px bg-gray-200 ${className}`}
      {...props}
    />
  );
});

CommandSeparator.displayName = 'CommandSeparator';

// Command Shortcut
interface CommandShortcutProps {
  children: ReactNode;
  className?: string;
}

export const CommandShortcut = forwardRef<HTMLSpanElement, CommandShortcutProps>(({
  children,
  className = '',
  ...props
}, ref) => {
  return (
    <span
      ref={ref}
      className={`ml-auto text-xs tracking-widest text-gray-500 ${className}`}
      {...props}
    >
      {children}
    </span>
  );
});

CommandShortcut.displayName = 'CommandShortcut';