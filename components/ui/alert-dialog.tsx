import React from 'react';

export const AlertDialog = ({ 
  children, 
  open, 
  onOpenChange 
}: { 
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/50" 
        onClick={() => onOpenChange(false)}
      />
      {children}
    </div>
  );
};

export const AlertDialogContent = ({ 
  children,
  className = ''
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`relative bg-white rounded-lg shadow-lg p-6 z-50 ${className}`}>
    {children}
  </div>
);

export const AlertDialogHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-4">{children}</div>
);

export const AlertDialogTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-lg font-semibold">{children}</h2>
);

export const AlertDialogDescription = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm text-gray-600 mt-2">{children}</p>
);

export const AlertDialogFooter = ({ 
  children,
  className = ''
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`flex justify-end gap-2 mt-6 ${className}`}>{children}</div>
);

export const AlertDialogAction = ({ 
  children, 
  onClick 
}: { 
  children: React.ReactNode;
  onClick?: () => void;
}) => (
  <button
    onClick={onClick}
    className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors"
  >
    {children}
  </button>
);

export const AlertDialogCancel = ({ 
  children, 
  onClick 
}: { 
  children: React.ReactNode;
  onClick?: () => void;
}) => (
  <button
    onClick={onClick}
    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
  >
    {children}
  </button>
);