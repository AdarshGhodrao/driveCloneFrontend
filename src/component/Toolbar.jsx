// components/Toolbar.jsx
import React, { memo } from 'react';
import { FolderPlus, Upload, List, Grid, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { useDrive } from '../DriveContext.jsx';

export const Toolbar = memo(() => {
  const { 
    view, setView, 
    toggleModal, 
    sortBy, setSortBy,
    sortOrder, setSortOrder,
    activeTab
  } = useDrive();
  
  const isTrashed = activeTab === 'trash';

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown className="w-4 h-4" />;
    return sortOrder === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
  };

  return (
    <div className="flex items-center justify-between px-6 py-2.5 border-b h-14 bg-gray-50">
      {/* Left Actions */}
      <div className="flex items-center gap-2">
        {!isTrashed && (
          <>
            <button 
              onClick={() => toggleModal('upload', true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <Upload className="w-4 h-4" />
              Upload
            </button>
            
            <button 
              onClick={() => toggleModal('newFolder', true)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <FolderPlus className="w-4 h-4" />
              New Folder
            </button>
          </>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Sort Options */}
        <div className="flex items-center gap-1 border-r pr-3">
          <span className="text-xs text-gray-600 mr-1">Sort by:</span>
          <button
            onClick={() => toggleSort('name')}
            className={`px-2 py-1 rounded text-xs flex items-center gap-1 transition-colors ${
              sortBy === 'name' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-200 text-gray-600'
            }`}
          >
            Name {getSortIcon('name')}
          </button>
          <button
            onClick={() => toggleSort('date')}
            className={`px-2 py-1 rounded text-xs flex items-center gap-1 transition-colors ${
              sortBy === 'date' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-200 text-gray-600'
            }`}
          >
            Date {getSortIcon('date')}
          </button>
          <button
            onClick={() => toggleSort('size')}
            className={`px-2 py-1 rounded text-xs flex items-center gap-1 transition-colors ${
              sortBy === 'size' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-200 text-gray-600'
            }`}
          >
            Size {getSortIcon('size')}
          </button>
        </div>

        {/* View Toggle */}
        <div className="flex items-center bg-gray-200 rounded-lg p-1">
          <button
            onClick={() => setView('list')}
            className={`p-1.5 rounded transition-colors ${
              view === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-300'
            }`}
            title="List view"
          >
            <List className="w-4 h-4 text-gray-600" />
          </button>
          <button
            onClick={() => setView('grid')}
            className={`p-1.5 rounded transition-colors ${
              view === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-300'
            }`}
            title="Grid view"
          >
            <Grid className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );
});

Toolbar.displayName = 'Toolbar';