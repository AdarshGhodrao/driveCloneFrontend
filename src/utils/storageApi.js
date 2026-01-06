/**
 * Storage API utilities for managing storage quota and usage
 * Communicates with GET /Size endpoint to fetch storage data
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

/**
 * Fetches storage usage and limit from backend
 * @returns {Promise<{totalStorageLimit: number, usedStorage: number}>}
 * Returns bytes for both values
 */
export const getStorageUsage = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/drive/Size`, {
      method: 'GET',
      credentials: 'include',
    });

    if (response.status === 401) {
      throw new Error('Unauthorized - Please login again');
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch storage: ${response.status} ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Network error - Please check your connection');
    }
    throw error;
  }
};
