import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'success' | 'danger' | 'ghost';
  children: ReactNode;
}

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-container',
  success: 'bg-success-green text-white hover:bg-green-600',
  danger: 'bg-danger-red text-white hover:bg-red-600',
  ghost: 'bg-transparent text-on-surface border border-outline-variant hover:bg-surface-container-high',
};

export default function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  return (
    <button
      className={`font-semibold py-2.5 px-4 rounded text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
