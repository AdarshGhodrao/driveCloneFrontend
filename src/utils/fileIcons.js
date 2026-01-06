import {
  Folder,
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  FileSpreadsheet,
  FileArchive,
  FileCode,
  File,
} from 'lucide-react';

// Extension to category mapping - single source of truth
const EXTENSION_CATEGORY_MAP = {
  // Images - show thumbnails
  jpg: 'image',
  jpeg: 'image',
  png: 'image',
  gif: 'image',
  webp: 'image',
  svg: 'image',
  bmp: 'image',
  
  // Videos - show thumbnails
  mp4: 'video',
  mov: 'video',
  avi: 'video',
  mkv: 'video',
  webm: 'video',
  
  // Audio
  mp3: 'audio',
  wav: 'audio',
  ogg: 'audio',
  flac: 'audio',
  m4a: 'audio',
  
  // PDF
  pdf: 'pdf',
  
  // Documents
  doc: 'document',
  docx: 'document',
  txt: 'text',
  
  // Spreadsheets
  xls: 'spreadsheet',
  xlsx: 'spreadsheet',
  csv: 'spreadsheet',
  
  // Presentations
  ppt: 'presentation',
  pptx: 'presentation',
  
  // Archives
  zip: 'archive',
  rar: 'archive',
  '7z': 'archive',
  tar: 'archive',
  gz: 'archive',
  
  // Code
  js: 'code',
  jsx: 'code',
  ts: 'code',
  tsx: 'code',
  html: 'code',
  css: 'code',
  json: 'code',
  xml: 'code',
  py: 'code',
  java: 'code',
  php: 'code',
  rb: 'code',
  go: 'code',
  cpp: 'code',
  c: 'code',
};

// Icon configuration - easy to modify and extend
const ICON_CONFIG = {
  folder: {
    Icon: Folder,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50',
  },
  image: {
    Icon: FileImage,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-50',
  },
  video: {
    Icon: FileVideo,
    color: 'text-purple-500',
    bgColor: 'bg-purple-50',
  },
  audio: {
    Icon: FileAudio,
    color: 'text-rose-500',
    bgColor: 'bg-rose-50',
  },
  pdf: {
    Icon: FileText,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
  },
  document: {
    Icon: FileText,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  spreadsheet: {
    Icon: FileSpreadsheet,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
  presentation: {
    Icon: FileText,
    color: 'text-orange-500',
    bgColor: 'bg-orange-50',
  },
  archive: {
    Icon: FileArchive,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
  },
  code: {
    Icon: FileCode,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
  },
  text: {
    Icon: FileText,
    color: 'text-gray-600',
    bgColor: 'bg-gray-50',
  },
  default: {
    Icon: File,
    color: 'text-gray-400',
    bgColor: 'bg-gray-50',
  },
};

/**
 * Get file category from extension
 * Simple, direct lookup - no complex conditionals
 */
const getFileCategory = (filename) => {
  const extension = filename.split('.').pop()?.toLowerCase() || '';
  return EXTENSION_CATEGORY_MAP[extension] || 'default';
};

/**
 * Get icon configuration for file
 * @param {string} filename - The file name
 * @param {string} type - 'file' or 'folder'
 * @returns {Object} Icon configuration with Icon component, color, and bgColor
 */
export const getFileIcon = (filename, type = 'file') => {
  // Folders always use folder icon
  if (type === 'folder') {
    return ICON_CONFIG.folder;
  }
  
  // Get category and return corresponding icon config
  const category = getFileCategory(filename);
  return ICON_CONFIG[category] || ICON_CONFIG.default;
};

/**
 * Check if file type supports thumbnail previews
 * Only images and videos show thumbnails
 */
export const canShowThumbnail = (filename, type = 'file') => {
  if (type === 'folder') return false;
  
  const category = getFileCategory(filename);
  return category === 'image' || category === 'video';
};

/**
 * Get thumbnail URL for file
 * @param {Object} file - File object with thumbnailLink or webContentLink
 * @returns {string|null} Thumbnail URL or null
 */
export const getThumbnailUrl = (file) => {
  // Use Google Drive thumbnail if available
  if (file.thumbnailLink) {
    return file.thumbnailLink;
  }
  
  // For images without thumbnail, use web content link
  if (file.webContentLink && canShowThumbnail(file.name, file.type)) {
    return file.webContentLink;
  }
  
  return null;
};
