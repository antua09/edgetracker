import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

export function formatPct(n: number): string {
  return `${n > 0 ? '+' : ''}${n}%`
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}
