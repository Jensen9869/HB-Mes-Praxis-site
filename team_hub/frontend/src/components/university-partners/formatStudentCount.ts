export function formatStudentCount(count: number | null | undefined): string {
  if (count === null || count === undefined || isNaN(count)) return 'N/A';
  return new Intl.NumberFormat('en-US').format(count);
}
