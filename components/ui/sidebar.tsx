'use client';
import React, { createContext, useContext, useState } from 'react';

const SidebarContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
}>({ open: true, setOpen: () => {} });

export const SidebarProvider = ({ 
  children,
  defaultOpen = true 
}: { 
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <SidebarContext.Provider value={{ open, setOpen }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => useContext(SidebarContext);

export const Sidebar = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => {
  const { open } = useSidebar();

  return (
    <aside
      className={`${open ? 'w-64' : 'w-16'} transition-all duration-300 bg-gray-900 text-white h-screen ${className}`}
    >
      {children}
    </aside>
  );
};

export const SidebarHeader = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`p-4 border-b border-gray-800 ${className}`}>{children}</div>
);

export const SidebarContent = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`p-4 ${className}`}>{children}</div>
);

export const SidebarFooter = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`p-4 border-t border-gray-800 mt-auto ${className}`}>{children}</div>
);

export const SidebarMenu = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <nav className={`space-y-1 ${className}`}>{children}</nav>
);

export const SidebarMenuItem = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={className}>{children}</div>
);

export const SidebarMenuButton = ({ 
  children, 
  className = '',
  ...props 
}: { 
  children: React.ReactNode;
  className?: string;
  [key: string]: any;
}) => {
  const { open } = useSidebar();

  return (
    <button
      className={`w-full text-left px-4 py-2 rounded-md hover:bg-gray-800 transition-colors ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};