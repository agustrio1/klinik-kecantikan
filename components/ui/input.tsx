import React from 'react';

export const Input = ({ 
  type = 'text',
  className = '',
  ...props 
}: { 
  type?: string;
  className?: string;
  [key: string]: any;
}) => (
  <input
    type={type}
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${className}`}
    {...props}
  />
);