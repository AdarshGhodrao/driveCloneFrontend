import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { User, Mail, Calendar, LogOut } from 'lucide-react';

export const UserProfile = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 h-32"></div>
        
        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex items-end -mt-16 mb-4">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
              />
            ) : (
              <div className="w-32 h-32 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full border-4 border-white shadow-lg flex items-center justify-center text-white text-4xl font-bold">
                {user.username?.substring(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
            </div>

            <div className="grid gap-4">
              <div className="flex items-center gap-3 text-gray-600">
                <Mail className="w-5 h-5" />
                <span>{user.username}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <User className="w-5 h-5" />
                <span>Google Account</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Calendar className="w-5 h-5" />
                <span>Member since {new Date().toLocaleDateString()}</span>
              </div>
            </div>

            <div className="pt-4 border-t">
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
