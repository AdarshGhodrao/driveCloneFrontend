/**
 * Storage formatting utilities
 * Converts bytes to human-readable units and calculates percentages
 */

/**
 * Converts bytes to human-readable format (B, KB, MB, GB, TB)
 * @param {number} bytes - Size in bytes
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Formatted size (e.g., "2.50 GB")
 */
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 B';
  if (!bytes || typeof bytes !== 'number' || bytes < 0) return '0 B';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${(bytes / Math.pow(k, i)).toFixed(dm)} ${sizes[i]}`;
};

/**
 * Converts bytes to GB with consistent formatting
 * @param {number} bytes - Size in bytes
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Size in GB (e.g., "15.50 GB")
 */
export const formatBytesAsGB = (bytes, decimals = 2) => {
  if (!bytes || typeof bytes !== 'number' || bytes < 0) return '0 GB';
  const gb = bytes / (1024 * 1024 * 1024);
  return `${gb.toFixed(decimals)} GB`;
};

/**
 * Converts bytes to MB with consistent formatting
 * @param {number} bytes - Size in bytes
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Size in MB (e.g., "512.50 MB")
 */
export const formatBytesAsMB = (bytes, decimals = 2) => {
  if (!bytes || typeof bytes !== 'number' || bytes < 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(decimals)} MB`;
};

/**
 * Calculates storage percentage used
 * @param {number} usedStorage - Used storage in bytes
 * @param {number} totalStorageLimit - Total storage limit in bytes
 * @returns {number} Percentage used (0-100)
 */
export const calculateStoragePercentage = (usedStorage, totalStorageLimit) => {
  if (!totalStorageLimit || totalStorageLimit <= 0) return 0;
  if (!usedStorage || usedStorage < 0) return 0;
  
  const percentage = (usedStorage / totalStorageLimit) * 100;
  return Math.min(percentage, 100);
};

/**
 * Returns color based on storage usage percentage
 * @param {number} percentage - Storage percentage used (0-100)
 * @returns {string} Tailwind color class
 */
export const getStorageColor = (percentage) => {
  if (percentage < 50) return 'bg-blue-600';
  if (percentage < 80) return 'bg-yellow-500';
  return 'bg-red-600';
};

/**
 * Returns status message based on storage usage
 * @param {number} percentage - Storage percentage used (0-100)
 * @returns {string|null} Status message or null if storage is fine
 */
export const getStorageStatus = (percentage) => {
  if (percentage >= 90) {
    return 'Storage almost full! Consider upgrading your plan';
  }
  if (percentage >= 80) {
    return 'Storage running low. Consider upgrading your plan';
  }
  return null;
};
