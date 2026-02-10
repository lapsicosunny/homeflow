/**
 * Utility function to conditionally join classNames together
 * Similar to the popular 'clsx' or 'classnames' npm packages
 */
type ClassValue = string | undefined | null | boolean | { [key: string]: boolean };

export function classNames(...classes: ClassValue[]): string {
  return classes
    .flatMap((cls) => {
      if (!cls) return [];
      if (typeof cls === 'string') return [cls];
      if (typeof cls === 'boolean') return [];

      // Handle object notation: { 'class-name': condition }
      return Object.entries(cls)
        .filter(([, value]) => value)
        .map(([key]) => key);
    })
    .join(' ');
}

// Alias for convenience
export const cn = classNames;
