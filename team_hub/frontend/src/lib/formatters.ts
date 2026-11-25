export function formatPersonName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

export function formatCategoryLabel(category: string): string {
  switch (category?.toLowerCase()) {
    case 'associates':
      return 'BM Associates';
    case 'alumni':
      return 'BM Alumni';
    case 'partners':
      return 'BM Partners';
    case 'founders':
      return 'BM Founders';
    case 'employees':
      return 'BM Employees';
    default:
      return category || '';
  }
}

export function formatTeamName(teamName: string): string {
  return teamName;
}
