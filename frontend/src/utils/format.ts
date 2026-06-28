/**
 * Returns a human-readable relative time string.
 * @example timeAgo("2024-01-01T00:00:00Z") → "3 months ago"
 */
export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} min ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hr ago`;
  if (diffSec < 2592000) return `${Math.floor(diffSec / 86400)} days ago`;
  if (diffSec < 31536000) return `${Math.floor(diffSec / 2592000)} mo ago`;
  return `${Math.floor(diffSec / 31536000)} yr ago`;
}

/**
 * Returns the file extension from a filename, uppercase.
 * @example getExt("report.pdf") → "PDF"
 */
export function getExt(filename: string): string {
  const parts = filename.split('.');
  if (parts.length <= 1) return 'FILE';
  return parts[parts.length - 1].toUpperCase().slice(0, 4);
}

/**
 * Maps a MIME type to a colour category for UI styling.
 */
export type FileCategory =
  | 'image'
  | 'video'
  | 'audio'
  | 'pdf'
  | 'document'
  | 'spreadsheet'
  | 'presentation'
  | 'archive'
  | 'code'
  | 'other';

export function getFileCategory(mimeType: string): FileCategory {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || mimeType === 'text/csv')
    return 'spreadsheet';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint'))
    return 'presentation';
  if (mimeType.includes('word') || mimeType.includes('document') || mimeType === 'text/plain')
    return 'document';
  if (
    mimeType.includes('zip') || mimeType.includes('tar') || mimeType.includes('gzip') ||
    mimeType.includes('rar') || mimeType.includes('7z') || mimeType.includes('x-compress')
  )
    return 'archive';
  if (
    mimeType.includes('javascript') || mimeType.includes('typescript') ||
    mimeType.includes('json') || mimeType.includes('html') || mimeType.includes('css') ||
    mimeType.includes('xml') || mimeType.startsWith('text/')
  )
    return 'code';
  return 'other';
}

export const categoryColors: Record<FileCategory, string> = {
  image:        'text-pink-400 bg-pink-500/10',
  video:        'text-purple-400 bg-purple-500/10',
  audio:        'text-cyan-400 bg-cyan-500/10',
  pdf:          'text-red-400 bg-red-500/10',
  document:     'text-blue-400 bg-blue-500/10',
  spreadsheet:  'text-green-400 bg-green-500/10',
  presentation: 'text-orange-400 bg-orange-500/10',
  archive:      'text-yellow-400 bg-yellow-500/10',
  code:         'text-teal-400 bg-teal-500/10',
  other:        'text-slate-400 bg-slate-500/10',
};

/**
 * Truncates a string to maxLen and appends ellipsis.
 */
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 1) + '…';
}
