import React from 'react';

export const Card = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`bg-white rounded-lg border border-gray-200 shadow-sm ${className}`}>
    {children}
  </div>
);

export const CardHeader = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

export const CardTitle = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <h3 className={`text-2xl font-semibold ${className}`}>{children}</h3>
);

export const CardDescription = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <p className={`text-sm text-gray-600 mt-1.5 ${className}`}>{children}</p>
);

export const CardContent = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`p-6 pt-0 ${className}`}>{children}</div>
);

export const CardFooter = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`p-6 pt-0 ${className}`}>{children}</div>
);