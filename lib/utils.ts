
import { type ClassValue, clsx } from 'https://esm.sh/clsx@2.1.1';
import { twMerge } from 'https://esm.sh/tailwind-merge@2.3.0';

/**
 * Utilitário para combinar classes do Tailwind de forma inteligente,
 * resolvendo conflitos e permitindo condicionais limpas.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
