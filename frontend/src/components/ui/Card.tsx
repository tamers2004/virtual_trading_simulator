import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: boolean;
}

export default function Card({ children, className = '', padding = true }: CardProps) {
  return (
    <div className={`bg-surface-container border border-outline-variant rounded-lg ${padding ? 'p-4' : ''} ${className}`}>
      {children}
    </div>
  );
}
