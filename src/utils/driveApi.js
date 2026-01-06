import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

/**
 * Gets folder details including folders, files, and ancestors
 * @param {string} [folderId] - Optional folder ID (uses root if not provided)
 * @returns {Promise<{folders: Array, fileItems: Array, ancestor: Array}>}
 */
export const getFolder = async (folderId) => {
  try {
    // For root folder, don't send folderId parameter
    // For subfolders, send folderId as query parameter
    const url = folderId 
      ? `${API_BASE_URL}/drive?folderId=${encodeURIComponent(folderId)}`
      : `${API_BASE_URL}/drive`;

    const response = await fetch(url, {
      method: 'GET',
      credentials: 'include', // Include cookies for authentication
    });

    if (response.status === 401) {
      throw new Error('Unauthorized - Please login again');
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch folder: ${response.status} ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Network error - Please check your connection');
    }
    throw error;
  }
};

/**
 * Creates a new folder
 * @param {string} folderName - Name of the folder to create
 * @param {string} [parentFolderId] - Optional parent folder ID (uses root if not provided)
 * @returns {Promise<Object>} Created folder with ancestors
 */
export const createFolder = async (folderName, parentFolderId) => {
  try {
    const url = new URL(`${API_BASE_URL}/drive/create`);
    url.searchParams.append('folderName', folderName);
    
    if (parentFolderId) {
      url.searchParams.append('parentFolderId', parentFolderId);
    }

    const response = await fetch(url.toString(), {
      method: 'POST',
      credentials: 'include',
    });

    if (response.status === 401) {
      throw new Error('Unauthorized - Please login again');
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create folder: ${response.status} ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Network error - Please check your connection');
    }
    throw error;
  }
};

/** Fetches favourite (starred) items as a virtual root */
export const getFavourites = async () => {
  try {
    const url = `${API_BASE_URL}/drive/favourite`;
    const response = await fetch(url, { method: 'GET', credentials: 'include' });
    if (response.status === 401) throw new Error('Unauthorized - Please login again');
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch favourites: ${response.status} ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Network error - Please check your connection');
    }
    throw error;
  }
};

/** Fetches trashed items as a virtual root */
export const getTrash = async () => {
  try {
    const url = `${API_BASE_URL}/drive/Trash`;
    const response = await fetch(url, { method: 'GET', credentials: 'include' });
    if (response.status === 401) throw new Error('Unauthorized - Please login again');
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch trash: ${response.status} ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('Network error - Please check your connection');
    }
    throw error;
  }
};

export const uploadFile = async ({ name, folderId, file, onProgress }) => {
  if (!folderId) {
    throw new Error('Folder ID is required for file upload');
  }

  try {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('folderId', folderId);
    formData.append('file', file);

    const response = await axios.post(`${API_BASE_URL}/drive`, formData, {
      withCredentials: true,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percent);
        }
      },
    });

    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error('Unauthorized - Please login again');
    }

    if (error.response?.status === 413) {
      throw new Error('File too large');
    }

    if (error.response) {
      throw new Error(
        `Upload failed: ${error.response.status} ${error.response.data?.message || ''}`
      );
    }

    throw new Error('Network error - Please check your connection');
  }
};

// PUT temp endpoints for folder/file trashing
export const deleteItem = async ({ id, isTemp, type }) => {
  const isFolder = type === 'folder';
  const url = new URL(`${API_BASE_URL}/drive/${isFolder ? 'folder' : 'file'}/temp`);
  url.searchParams.append(isFolder ? 'folderId' : 'fileId', id);
  url.searchParams.append('isTemp', String(Boolean(isTemp)));
  const response = await fetch(url.toString(), { method: 'PUT', credentials: 'include' });
  if (response.status === 401) throw new Error('Unauthorized - Please login again');
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to delete: ${response.status} ${errorText}`);
  }
  return await response.json().catch(() => ({}));
};

// PUT favourite endpoints for folder/file starring
export const setFavourite = async ({ id, isfavourite, type }) => {
  const isFolder = type === 'folder';
  const url = new URL(`${API_BASE_URL}/drive/${isFolder ? 'folder' : 'file'}/favourite`);
  url.searchParams.append(isFolder ? 'folderId' : 'fileId', id);
  url.searchParams.append('isfavourite', String(Boolean(isfavourite)));
  const response = await fetch(url.toString(), { method: 'PUT', credentials: 'include' });
  if (response.status === 401) throw new Error('Unauthorized - Please login again');
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to update favourite: ${response.status} ${errorText}`);
  }
  return await response.json().catch(() => ({}));
};


export const permanentlyDeleteFile = async (fileId) => {
  const res = await fetch(
    `${API_BASE_URL}/drive/file/delete?fileId=${fileId}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  if (!res.ok) {
    throw new Error("Failed to delete file permanently");
  }

  return res.json(); // returns Boolean
};

/**
 * Permanently deletes a folder and all its children (cascade delete)
 * Updates storage quota after deletion
 * @param {string} folderId - The folder ID to permanently delete
 * @returns {Promise<Object>} Response from backend
 */

export const permanentlyDeleteFolder = async (folderId) => {
  const res = await fetch(
    `${API_BASE_URL}/drive/folder/delete?folderId=${encodeURIComponent(folderId)}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  if (res.status === 401) {
    throw new Error("Unauthorized - Please login again");
  }

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to delete folder permanently: ${res.status} ${errorText}`);
  }

  return await res.json().catch(() => ({}));
};
