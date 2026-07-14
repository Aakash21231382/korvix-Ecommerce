/**
 * formatDate — "2025-01-20T10:30:00Z" → "20 Jan 2025"
 */
export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...options,
    });
  } catch {
    return '—';
  }
};

/**
 * formatDateTime — "2025-01-20T10:30:00Z" → "20 Jan 2025, 04:00 PM"
 */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '—';
  }
};

/**
 * timeAgo — "2025-01-20T10:30:00Z" → "2 hours ago"
 */
export const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  try {
    const diff  = Date.now() - new Date(dateStr).getTime();
    const secs  = Math.floor(diff / 1000);
    const mins  = Math.floor(secs / 60);
    const hours = Math.floor(mins / 60);
    const days  = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months= Math.floor(days / 30);

    if (secs  < 60)  return 'just now';
    if (mins  < 60)  return `${mins}m ago`;
    if (hours < 24)  return `${hours}h ago`;
    if (days  < 7)   return `${days}d ago`;
    if (weeks < 4)   return `${weeks}w ago`;
    if (months < 12) return `${months}mo ago`;
    return formatDate(dateStr);
  } catch {
    return '';
  }
};

/**
 * isExpired — returns true if date is in the past
 */
export const isExpired = (dateStr) => {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
};
