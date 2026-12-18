export function slugifyId(input: string, fallback = 'item'): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned.length >= 2 ? cleaned : `${fallback}-${Date.now().toString().slice(-5)}`;
}

export function clampStr(val: string | undefined | null, max: number): string {
  return (val ?? '').trim().slice(0, max);
}
