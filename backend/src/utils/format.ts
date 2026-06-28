/**
 * Formats a byte count into a human-readable string.
 * @example formatBytes(1536) → "1.5 KB"
 */
export function formatBytes(bytes: bigint | number): string {
  const value = typeof bytes === 'bigint' ? Number(bytes) : bytes;

  if (value === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(value) / Math.log(1024));
  const size = value / Math.pow(1024, i);

  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/**
 * Calculates the percentage of used storage.
 * @returns 0-100 number (capped at 100)
 */
export function storagePercent(used: bigint, total: bigint): number {
  if (total === 0n) return 0;
  const pct = (Number(used) / Number(total)) * 100;
  return Math.min(Math.round(pct), 100);
}

/**
 * Returns a friendly display name for a MIME type.
 */
export function mimeToCategory(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('video/')) return 'Video';
  if (mimeType.startsWith('audio/')) return 'Audio';
  if (mimeType === 'application/pdf') return 'PDF';
  if (
    mimeType.includes('spreadsheet') ||
    mimeType.includes('excel') ||
    mimeType === 'text/csv'
  )
    return 'Spreadsheet';
  if (
    mimeType.includes('presentation') ||
    mimeType.includes('powerpoint')
  )
    return 'Presentation';
  if (
    mimeType.includes('word') ||
    mimeType.includes('document') ||
    mimeType === 'text/plain'
  )
    return 'Document';
  if (
    mimeType.includes('zip') ||
    mimeType.includes('tar') ||
    mimeType.includes('gzip') ||
    mimeType.includes('rar') ||
    mimeType.includes('7z')
  )
    return 'Archive';
  if (mimeType.startsWith('text/')) return 'Text';
  return 'File';
}
