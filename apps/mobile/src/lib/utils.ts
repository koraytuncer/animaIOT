import { twMerge } from 'tailwind-merge';

type ClassValue = string | number | boolean | null | undefined;

function clsx(inputs: (ClassValue | ClassValue[])[]): string {
  const out: string[] = [];
  for (const input of inputs) {
    if (Array.isArray(input)) {
      const nested = clsx(input);
      if (nested) out.push(nested);
    } else if (input) {
      out.push(String(input));
    }
  }
  return out.join(' ');
}

export function cn(...inputs: (ClassValue | ClassValue[])[]) {
  return twMerge(clsx(inputs));
}
