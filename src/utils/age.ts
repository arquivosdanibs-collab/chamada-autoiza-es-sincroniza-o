import { Category } from '../types';

/**
 * Calculates age in years from YYYY-MM-DD
 */
export function calculateAge(dobStr: string): number {
  if (!dobStr) return 0;
  const dob = new Date(dobStr);
  if (isNaN(dob.getTime())) return 0;
  
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age < 0 ? 0 : age;
}

/**
 * Determines category (Sub-9, Sub-11, etc.) based on date of birth or age
 */
export function getAthleteCategory(dobStr: string, categories: Category[]): string {
  const age = calculateAge(dobStr);
  
  for (const cat of categories) {
    if (age >= cat.min && age <= cat.max) {
      return cat.name;
    }
  }
  
  // Fallbacks if outside configured ranges
  if (age < 8) return 'Sub-7';
  if (age > 17) return 'Sênior / Adulto';
  return 'Categoria Geral';
}

/**
 * Formats YYYY-MM-DD into DD/MM/YYYY
 */
export function formatDateBR(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Formats YYYY-MM-DD or today's date into "24 de julho de 2026"
 */
export function formatDateExtensoBR(dateStr?: string): string {
  let dateObj: Date;
  if (!dateStr) {
    dateObj = new Date();
  } else {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      dateObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    } else {
      dateObj = new Date();
    }
  }
  const day = dateObj.getDate();
  const monthName = dateObj.toLocaleDateString('pt-BR', { month: 'long' });
  const year = dateObj.getFullYear();
  return `${day} de ${monthName} de ${year}`;
}

/**
 * Formats phone number into readable format (XX) XXXXX-XXXX
 */
export function formatPhoneDisplay(phoneStr: string): string {
  if (!phoneStr) return '';
  const digits = phoneStr.replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return phoneStr;
}
