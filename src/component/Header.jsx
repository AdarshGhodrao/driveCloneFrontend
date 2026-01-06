// components/Header.jsx
import React, { memo } from 'react';
import { Search, Settings, HelpCircle, X, LogOut, User } from 'lucide-react';
import { useDrive } from '../DriveContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// --- 1. Isolated UserMenu Component ---
// This prevents the image from reloading when you type in the search bar
const UserMenu = memo(({ user, logout }) => {
  
  const getInitials = (email) => {
    if (!email) return 'U';
    return email.substring(0, 2).toUpperCase();
  };

  return (
    <div className="flex items-center gap-2">
      <button 
        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        title="Help"
      >
        <HelpCircle className="w-5 h-5 text-gray-600" />
      </button>
      <button 
        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        title="Settings"
      >
        <Settings className="w-5 h-5 text-gray-600" />
      </button>
      <div className="ml-2 relative group">
        {user?.avatar ? (
          <img 
            src={user.avatar} 
            alt={user.username}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full cursor-pointer hover:shadow-lg transition-shadow object-cover"
          />
        ) : (
          <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center text-white text-sm font-semibold cursor-pointer hover:shadow-lg transition-shadow">
            {getInitials(user?.username)}
          </div>
        )}
        
        {/* Profile tooltip */}
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              {user?.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.username}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center text-white font-semibold">
                  {getInitials(user?.username)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 truncate">{user?.username}</div>
                <div className="text-xs text-gray-500 truncate">{user?.username}</div>
              </div>
            </div>
          </div>
          <div className="p-2">
            <button className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 rounded flex items-center gap-2">
              <User className="w-4 h-4" />
              Account settings
            </button>
            <button 
              onClick={logout}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 rounded text-red-600 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

UserMenu.displayName = 'UserMenu';

// --- 2. Main Header Component ---
export const Header = memo(() => {
  const { searchQuery, setSearchQuery } = useDrive();
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b h-16 bg-white shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        <div className="flex items-center gap-2 min-w-fit">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
            D
          </div>
          <h1 className="text-xl font-semibold text-gray-900 hidden md:block">
            Drive Clone
          </h1>
        </div>
        
        {/* Search Bar */}
        <div className="flex items-center bg-gray-100 rounded-full px-5 py-2.5 w-full max-w-2xl mx-4 transition-all hover:bg-gray-200 focus-within:bg-white focus-within:shadow-lg focus-within:ring-2 focus-within:ring-blue-500">
          <Search className="w-5 h-5 text-gray-500 mr-3 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search in Drive"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent outline-none flex-1 text-sm text-gray-900 placeholder-gray-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="ml-2 p-1 hover:bg-gray-200 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          )}
        </div>
      </div>
      
      {/* Use the isolated UserMenu */}
      <UserMenu user={user} logout={logout} />
    </header>
  );
});

Header.displayName = 'Header'; 