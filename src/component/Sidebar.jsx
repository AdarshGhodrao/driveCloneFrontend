// components/Sidebar.jsx
import React, { memo } from 'react';
import { Upload, Folder, Users, Clock, Star, Trash2 } from 'lucide-react';
import { useDriveUI } from '../DriveContext.jsx';

import Storage from './Storage';

const NavItem = memo(({ icon: Icon, label, id, activeTab, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center gap-3 w-full px-4 py-2 rounded-full text-sm ${
      activeTab === id ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
    }`}
  >
    <Icon className="w-5 h-5" />
    <span>{label}</span>
  </button>
));

NavItem.displayName = 'NavItem';

export const Sidebar = memo(() => {
  const { activeTab, setActiveTab, toggleModal, navigateToAncestor } = useDriveUI();

  const handleNav = (tab) => {
    setActiveTab(tab);
    // When switching tabs, navigate back to root
    if (tab === 'my-drive') {
      navigateToAncestor(null);
    }
  };

  return (
    <aside className="w-56 border-r flex flex-col h-full">
      <div className="p-3">
        <button 
          onClick={() => toggleModal('upload', true)}
          className="flex items-center gap-3 px-4 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-md w-full"
        >
          <Upload className="w-5 h-5" />
          <span className="font-medium">New</span>
        </button>
      </div>
      
      <nav className="flex-1 px-2 py-2 space-y-1">
        <NavItem icon={Folder} label="MyDrive" id="my-drive" activeTab={activeTab} onClick={handleNav} />
        <NavItem icon={Users} label="Shared" id="shared" activeTab={activeTab} onClick={handleNav} />
        <NavItem icon={Clock} label="Recent" id="recent" activeTab={activeTab} onClick={handleNav} />
        <NavItem icon={Star} label="Starred" id="starred" activeTab={activeTab} onClick={handleNav} />
        <NavItem icon={Trash2} label="Trash" id="trash" activeTab={activeTab} onClick={handleNav} />
      </nav>
      
      <Storage />
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';