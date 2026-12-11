import React from 'react';
import { cn } from '../utils/cn';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'wish' | 'success' | 'danger' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const VARIANTS = {
  primary: 'bg-accent hover:bg-accent-hover text-on-accent',
  wish: 'bg-violet-600 hover:bg-violet-700 text-white',
  success: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  danger: 'bg-red-600 hover:bg-red-700 text-white',
  secondary: 'bg-surface text-stone-800 ring-thin ring-line hover:bg-stone-100',
  ghost: 'text-stone-600 hover:text-stone-900 hover:bg-stone-100',
};

const SIZES = {
  sm: 'gap-1.5 px-3 py-1.5 text-xs',
  md: 'gap-2 px-4 py-2.5 text-sm',
  lg: 'gap-2 px-5 py-3 text-sm',
};

// Botó amb les variants de l'app
export const Button: React.FC<Props> = ({ variant = 'primary', size = 'md', type = 'button', className, ...props }) => (
  <button
    type={type}
    className={cn(
      'inline-flex items-center justify-center rounded-control font-semibold whitespace-nowrap transition-[background-color,box-shadow,transform] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
      VARIANTS[variant],
      SIZES[size],
      className,
    )}
    {...props}
  />
);
