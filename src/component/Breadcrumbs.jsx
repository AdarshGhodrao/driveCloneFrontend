// components/Breadcrumbs.jsx
import React, { memo } from 'react';
import { ChevronRight, Home, Folder } from 'lucide-react';
import { useDrive } from '../DriveContext.jsx';

export const Breadcrumbs = memo(() => {
  const { ancestors, navigateToAncestor } = useDrive();

  return (
    <div className="flex items-center gap-2 px-2 ">
      <nav className="flex items-center gap-1 text-sm text-gray-700">
        {ancestors.map((ancestor) => (
          <React.Fragment key={ancestor.id}>
            <button
              onClick={() => navigateToAncestor(ancestor.id)}
              className="flex items-center gap-1.5 py-1.5 rounded-lg transition-all duration-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              <Folder className="w-4 h-4" />
              <span className="max-w-[200px] truncate">{ancestor.name}</span>
            </button>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </React.Fragment>
        ))}
      </nav>
    </div>
  );
});

Breadcrumbs.displayName = 'Breadcrumbs';
