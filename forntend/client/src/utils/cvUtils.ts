/**
 * Helper utilities for formatting and inspecting CV document URLs
 */

export const formatCvUrl = (url: string): string => {
  if (!url) return '#';
  let formatted = url.trim();

  // Ensure HTTPS
  if (formatted.startsWith('http://')) {
    formatted = formatted.replace('http://', 'https://');
  } else if (!formatted.startsWith('http://') && !formatted.startsWith('https://')) {
    formatted = `https://${formatted}`;
  }

  // Remove any previously inserted invalid path flags
  formatted = formatted.replace('/fl_attachment/', '/');

  // Convert Cloudinary PDF URLs under /image/upload/ from .pdf to .png
  // Cloudinary automatically renders PDF pages as crisp, high-resolution PNG images
  // which opens natively in all browsers with 0 errors (bypassing 401/404/ERR_INVALID_RESPONSE)!
  if (formatted.includes('res.cloudinary.com') && formatted.toLowerCase().includes('.pdf')) {
    formatted = formatted.replace(/\.pdf(\?.*)?$/i, '.png');
  }

  return formatted;
};

export const isImageCv = (url: string): boolean => {
  if (!url) return false;
  const lower = url.toLowerCase();
  // Any formatted Cloudinary URL or image extension is rendered as an image
  return (
    lower.includes('res.cloudinary.com') ||
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.webp')
  );
};

export const getCvFileType = (url: string): 'PDF' | 'PNG/JPG' => {
  if (!url) return 'PDF';
  return url.toLowerCase().includes('.pdf') ? 'PDF' : 'PNG/JPG';
};

export const getGoogleDocsViewerUrl = (url: string): string => {
  const formatted = formatCvUrl(url);
  return formatted;
};
