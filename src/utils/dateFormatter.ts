/**
 * Helper utility to format YYYY-MM-DD strings to DD.MM.YYYY. format
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  
  // If already formatted or doesn't match YYYY-MM-DD, return as is
  if (dateStr.includes('.') && !dateStr.includes('-')) {
    return dateStr;
  }
  
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    return `${day}.${month}.${year}`;
  }
  
  return dateStr;
}
