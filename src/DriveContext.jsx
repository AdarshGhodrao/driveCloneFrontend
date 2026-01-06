import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import { useToast } from './component/Toast';
import { getFolder, getFavourites, getTrash, createFolder, uploadFile, deleteItem, setFavourite, permanentlyDeleteFile, permanentlyDeleteFolder } from './utils/driveApi';
import { getStorageUsage } from './utils/storageApi';
import { getFileTypeFromExtension } from './utils/fileHelpers';

// --- Context Definitions ---
const DriveDataContext = createContext();
const DriveUIContext = createContext();

// --- Hook Exports ---
export const useDriveData = () => {
  const context = useContext(DriveDataContext);
  if (!context) throw new Error('useDriveData must be used within DriveProvider');
  return context;
};

export const useDriveUI = () => {
  const context = useContext(DriveUIContext);
  if (!context) throw new Error('useDriveUI must be used within DriveProvider');
  return context;
};

// Legacy "God Hook" for backward compatibility & components needing everything
export const useDrive = () => {
  const data = useContext(DriveDataContext);
  const ui = useContext(DriveUIContext);
  if (!data || !ui) throw new Error('useDrive must be used within DriveProvider');
  return { ...data, ...ui };
};

export const DriveProvider = ({ children }) => {
  const toast = useToast();
  
  // --- UI State ---
  const [view, setView] = useState('grid');
  const [activeTab, setActiveTab] = useState('my-drive');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [contextMenu, setContextMenu] = useState(null);
  const [modals, setModals] = useState({ upload: false, newFolder: false, rename: false });
  const [renamingId, setRenamingId] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentFolderId, setCurrentFolderId] = useState(null); // Navigation state

  // --- Data State ---
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [ancestors, setAncestors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState({ isUploading: false, current: 0, total: 0, fileName: '' });
  const [storageData, setStorageData] = useState({ usedStorage: 0, totalStorageLimit: 0 });
  const [isLoadingStorage, setIsLoadingStorage] = useState(false);

  // --- Actions & Logic ---

  // 1. Storage Logic
  const refreshStorageUsage = useCallback(async () => {
    try {
      setIsLoadingStorage(true);
      const data = await getStorageUsage();
      setStorageData({
        usedStorage: data.usedStorage || 0,
        totalStorageLimit: data.totalStorageLimit || 0,
      });
    } catch (err) {
      console.error('Failed to fetch storage:', err);
    } finally {
      setIsLoadingStorage(false);
    }
  }, []);

  // 2. File/Folder Parsing Logic
  const updateFilesAndFolders = useCallback((data, overrides = {}) => {
    setFolders(
      (data.folders || []).map(folder => ({
        id: folder.id,
        name: folder.name,
        type: 'folder',
        items: folder.items || 0,
        starred: folder.favorite || false,
        createdAt: folder.createdAt,
        updatedAt: folder.updatedAt,
        parentId: data.id,
        trashed: overrides.trashed ?? false,
        shared: false,
      }))
    );

    setFiles(
      (data.fileItems || []).map(file => ({
        id: file.id,
        name: file.name,
        type: getFileTypeFromExtension(file.mimeType),
        extension: file.mimeType,
        mimeType: file.mimeType,
        size: file.size
          ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
          : '0 MB',
        starred: file.favorite || false,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
        parentId: data.id,
        url: file.cloudinaryUrl,
        trashed: overrides.trashed ?? false,
        shared: false,
      }))
    );
  }, []);

  // 3. Main Fetch Logic
  const refreshCurrentFolder = useCallback(async () => {
    try {
      const data = await getFolder(currentFolderId);
      // Ensure currentFolderId always matches backend-opened folder id (sync source of truth)
      setCurrentFolderId(data.id);
      updateFilesAndFolders(data);
      setAncestors(data.ancestor || []);
      return data;
    } catch (err) {
      toast.error(err.message || 'Failed to refresh folder');
      throw err;
    }
  }, [currentFolderId, updateFilesAndFolders, toast]);

  // Unified Refresh Logic for any view
  const refreshDriveData = useCallback(async () => {
    try {
      if (activeTab === 'starred') {
        const data = await getFavourites();
        setAncestors([]);
        updateFilesAndFolders({ ...data, id: null });
      } else if (activeTab === 'trash') {
        const data = await getTrash();
        setAncestors([]);
        updateFilesAndFolders({ ...data, id: null }, { trashed: true });
      } else {
        await refreshCurrentFolder();
      }
    } catch (err) {
       // Error handled in sub-functions or caught here
       console.error("Failed to refresh data", err);
    }
  }, [activeTab, refreshCurrentFolder, updateFilesAndFolders]);

  // 4. Initial Load & Navigation Effect
  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        await refreshStorageUsage();
        await refreshDriveData();
      } catch (err) {
        setError(err.message);
        toast.error(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [currentFolderId, activeTab, refreshStorageUsage, refreshDriveData, toast]);


  // --- UI Actions ---
  const toggleModal = useCallback((name, isOpen) => {
    setModals(prev => ({ ...prev, [name]: isOpen }));
  }, []);

  const toggleItemSelected = useCallback((id) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  }, []);

  const navigateToFolder = useCallback((folder) => {
    if (!folder?.id) return;
    if (activeTab === 'starred' || activeTab === 'trash') setActiveTab('my-drive');
    setCurrentFolderId(folder.id);
    setSelectedItems([]);
  }, [activeTab]);

  const navigateToAncestor = useCallback((ancestorId) => {
    setCurrentFolderId(ancestorId ?? null);
    setSelectedItems([]);
  }, []);

  // --- Data Actions ---
  const handleCreateFolder = useCallback(async (name) => {
    if (!name.trim()) return;

    try {
      setIsLoading(true);
      await createFolder(name, currentFolderId);
      await refreshCurrentFolder();
      toggleModal('newFolder', false);
      toast.success(`Folder "${name}" created`);
    } catch (err) {
      toast.error(err.message || 'Failed to create folder');
    } finally {
      setIsLoading(false);
    }
  }, [currentFolderId, refreshCurrentFolder, toggleModal, toast]);

  const toggleStar = useCallback(async (id) => {
    if (activeTab === 'trash') {
      toast.error('Cannot star items in Trash');
      return;
    }
    
    const findItem = (list, id) => list.find(f => f.id === id);
    let item = findItem(folders, id) || findItem(files, id);
    if (!item) return;

    const optimistic = !item.starred;
    
    setFolders(prev => prev.map(f => f.id === id ? { ...f, starred: optimistic } : f));
    setFiles(prev => prev.map(f => f.id === id ? { ...f, starred: optimistic } : f));
    
    try {
      await setFavourite({ id, isfavourite: optimistic, type: item.type === 'folder' ? 'folder' : 'file' });
      toast.success(optimistic ? 'Added to starred' : 'Removed from starred');
    } catch (err) {
      setFolders(prev => prev.map(f => f.id === id ? { ...f, starred: !optimistic } : f));
      setFiles(prev => prev.map(f => f.id === id ? { ...f, starred: !optimistic } : f));
      toast.error(err.message || 'Failed to update favourite');
    }
  }, [activeTab, folders, files, toast]);

  const moveToTrash = useCallback(async (id) => {
    if (activeTab === 'trash') return;
    
    const findItem = (list, id) => list.find(f => f.id === id);
    let item = findItem(folders, id) || findItem(files, id);
    if (!item) return;
    
    setFolders(prev => prev.map(f => f.id === id ? { ...f, trashed: true } : f));
    setFiles(prev => prev.map(f => f.id === id ? { ...f, trashed: true } : f));
    
    try {
      await deleteItem({ id, isTemp: true, type: item.type === 'folder' ? 'folder' : 'file' });
      toast.success(`"${item.name}" moved to trash`);
    } catch (err) {
      setFolders(prev => prev.map(f => f.id === id ? { ...f, trashed: false } : f));
      setFiles(prev => prev.map(f => f.id === id ? { ...f, trashed: false } : f));
      toast.error(err.message || 'Failed to move to trash');
    }
  }, [activeTab, folders, files, toast]);

  const restoreFromTrash = useCallback(async (id) => {
    if (activeTab !== 'trash') return;
    
    const findItem = (list, id) => list.find(f => f.id === id);
    let item = findItem(folders, id) || findItem(files, id);
    if (!item) return;
    
    setFolders(prev => prev.filter(f => f.id !== id));
    setFiles(prev => prev.filter(f => f.id !== id));
    
    try {
      await deleteItem({ id, isTemp: false, type: item.type === 'folder' ? 'folder' : 'file' });
      toast.success(`"${item.name}" restored`);
      // Use unified refresh to ensure we refresh the correct view (Trash)
      await refreshDriveData();
      await refreshStorageUsage();
    } catch (err) {
      if (item.type === 'folder') {
        setFolders(prev => [...prev, item]);
      } else {
        setFiles(prev => [...prev, item]);
      }
      toast.error(err.message || 'Failed to restore');
    }
  }, [activeTab, folders, files, refreshDriveData, refreshStorageUsage, toast]);

  const permanentDelete = useCallback(async (id) => {
    if (activeTab !== 'trash') return;
    
    const findItem = (list, id) => list.find(f => f.id === id);
    let item = findItem(folders, id) || findItem(files, id);
    if (!item) return;
    
    const prevFolders = folders;
    const prevFiles = files;
    setFolders(prev => prev.filter(f => f.id !== id));
    setFiles(prev => prev.filter(f => f.id !== id));
    
    try {
      if (item.type === 'folder') {
        await permanentlyDeleteFolder(id);
      } else {
        await permanentlyDeleteFile(id);
      }
      toast.success(`"${item.name}" permanently deleted`);
      await refreshStorageUsage();
    } catch (err) {
      setFolders(prevFolders);
      setFiles(prevFiles);
      toast.error(err.message || 'Failed to delete');
    }
  }, [activeTab, folders, files, refreshStorageUsage, toast]);

  const handleRename = useCallback((id, newName) => {
    if (activeTab === 'trash') {
      toast.error('Cannot rename items in Trash');
      return;
    }
    
    if (!newName.trim()) return;
    
    const now = new Date().toISOString();
    setFolders(prev => prev.map(f => 
      f.id === id ? { ...f, name: newName, updatedAt: now } : f
    ));
    setFiles(prev => prev.map(f => 
      f.id === id ? { ...f, name: newName, updatedAt: now } : f
    ));

    toggleModal('rename', false);
    setRenamingId(null);
    toast.success(`Renamed to "${newName}"`);
  }, [activeTab, toggleModal, toast]);

  const handleUploadFiles = useCallback(async (fileList) => {
    if (activeTab === 'trash') {
      toast.error('Cannot upload to Trash');
      return;
    }

    if (!currentFolderId) {
      toast.error('Cannot upload to root folder directly. Please create a folder first.');
      return;
    }

    if (!fileList || fileList.length === 0) {
      toast.error('No files selected');
      return;
    }

    try {
      setIsLoading(true);
      setUploadProgress({ isUploading: true, current: 0, total: fileList.length, fileName: 'Starting upload...' });

      // Parallel uploads with concurrency limit could be better, but Promise.all is a good start for speed.
      // However, for progress tracking, sequential is clearer visually. 
      // Let's stick to sequential for reliability and clear progress bar, but ensure state updates are batched.
      
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        setUploadProgress({ isUploading: true, current: i + 1, total: fileList.length, fileName: file.name });
        
        await uploadFile({
          name: file.name,
          folderId: currentFolderId,
          file,
        });
      }

      await refreshCurrentFolder();
      await refreshStorageUsage();

      toggleModal('upload', false);
      toast.success(`${fileList.length} file(s) uploaded`);
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setIsLoading(false);
      setUploadProgress({ isUploading: false, current: 0, total: 0, fileName: '' });
    }
  }, [activeTab, currentFolderId, refreshCurrentFolder, refreshStorageUsage, toggleModal, toast]);

  // --- Derived State (Filtered Files) ---
  const filteredFiles = useMemo(() => {
    let items = [...folders, ...files];

    // Filter by tab
    if (activeTab === 'starred') {
      items = items.filter(f => f.starred && !f.trashed);
    } else if (activeTab === 'trash') {
      items = items.filter(f => f.trashed);
    } else if (activeTab === 'recent') {
      items = items.filter(f => !f.trashed).sort((a, b) => 
        new Date(b.updatedAt) - new Date(a.updatedAt)
      );
    } else if (activeTab === 'shared') {
      items = items.filter(f => f.shared && !f.trashed);
    } else {
      items = items.filter(f => !f.trashed);
    }

    // Filter by search
    if (searchQuery) {
      items = items.filter(f => 
        f.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort items (folders first, then by selected criteria)
    items.sort((a, b) => {
      if (a.type === 'folder' && b.type !== 'folder') return -1;
      if (a.type !== 'folder' && b.type === 'folder') return 1;
      
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'date') {
        comparison = new Date(b.updatedAt) - new Date(a.updatedAt);
      } else if (sortBy === 'size') {
        comparison = (parseFloat(b.size) || 0) - (parseFloat(a.size) || 0);
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return items;
  }, [folders, files, activeTab, searchQuery, sortBy, sortOrder]);


  // --- Context Values (Memoized) ---
  
  const uiValue = useMemo(() => ({
    view, setView,
    activeTab, setActiveTab,
    searchQuery, setSearchQuery,
    selectedItems, setSelectedItems,
    contextMenu, setContextMenu,
    modals, toggleModal,
    renamingId, setRenamingId,
    previewFile, setPreviewFile,
    sortBy, setSortBy,
    sortOrder, setSortOrder,
    currentFolderId, 
    // rootFolderId, // Removed as it was unused and now state is gone
    navigateToFolder,
    navigateToAncestor,
    toggleItemSelected,
    handleCreateFolder, // UI triggers creation (usually via modal)
    handleRename,       // UI triggers rename (via modal)
  }), [
    view, activeTab, searchQuery, selectedItems, contextMenu, modals, 
    renamingId, previewFile, sortBy, sortOrder, currentFolderId, 
    navigateToFolder, navigateToAncestor, toggleItemSelected, 
    toggleModal, handleCreateFolder, handleRename
  ]);

  const dataValue = useMemo(() => ({
    files,
    folders,
    ancestors,
    // folderMetadata, // Removed as unused
    filteredFiles, // Derived data
    isLoading,
    error,
    uploadProgress,
    storageData,
    isLoadingStorage,
    refreshCurrentFolder,
    refreshDriveData,
    refreshStorageUsage,
    handleUploadFiles,
    toggleStar,
    moveToTrash,
    restoreFromTrash,
    permanentDelete,
  }), [
    files, folders, ancestors, filteredFiles,
    isLoading, error, uploadProgress, storageData, isLoadingStorage,
    refreshCurrentFolder, refreshDriveData, refreshStorageUsage, handleUploadFiles,
    toggleStar, moveToTrash, restoreFromTrash, permanentDelete
  ]);

  return (
    <DriveDataContext.Provider value={dataValue}>
      <DriveUIContext.Provider value={uiValue}>
        {children}
      </DriveUIContext.Provider>
    </DriveDataContext.Provider>
  );
};