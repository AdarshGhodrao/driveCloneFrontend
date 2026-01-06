// components/Storage.jsx
import React, { memo } from 'react';
import { useDriveData } from '../DriveContext.jsx';
import { HardDrive, AlertCircle } from 'lucide-react';
import { 
  formatBytesAsGB, 
  calculateStoragePercentage, 
  getStorageColor,
  getStorageStatus 
} from '../utils/storageFormatter';

const Storage = memo(() => {
  const { storageData, isLoadingStorage } = useDriveData();
  
  const { usedStorage, totalStorageLimit } = storageData;
  const percentage = calculateStoragePercentage(usedStorage, totalStorageLimit);
  const statusMessage = getStorageStatus(percentage);
  const colorClass = getStorageColor(percentage);
  
  const usedGB = formatBytesAsGB(usedStorage);
  const totalGB = formatBytesAsGB(totalStorageLimit);

  if (isLoadingStorage) {
    return (
      <div className="p-4 border-t mt-auto">
        <div className="flex items-center gap-2 mb-3">
          <HardDrive className="w-4 h-4 text-gray-600" />
          <div className="text-sm font-semibold text-gray-800">Storage</div>
        </div>
        <div className="text-xs text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-4 border-t mt-auto">
      <div className="flex items-center gap-2 mb-3">
        <HardDrive className="w-4 h-4 text-gray-600" />
        <div className="text-sm font-semibold text-gray-800">Storage</div>
      </div>
      
      {/* Progress Bar */}
      <div className="relative w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div 
          className={`${colorClass} h-2 rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      {/* Storage Info */}
      <div className="flex items-center justify-between mt-2">
        <div className="text-xs text-gray-600">
          <span className="font-semibold">{usedGB}</span> of {totalGB} used
        </div>
        <div className={`text-xs font-medium ${
          percentage < 50 ? 'text-blue-600' :
          percentage < 80 ? 'text-yellow-600' :
          'text-red-600'
        }`}>
          {percentage.toFixed(1)}%
        </div>
      </div>

      {/* Storage Warning */}
      {statusMessage && (
        <div className={`mt-3 p-2 rounded-lg flex items-start gap-2 ${
          percentage >= 90 
            ? 'bg-red-50 border border-red-200' 
            : 'bg-orange-50 border border-orange-200'
        }`}>
          <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
            percentage >= 90 ? 'text-red-600' : 'text-orange-600'
          }`} />
          <div className={`text-xs ${
            percentage >= 90 ? 'text-red-800' : 'text-orange-800'
          }`}>
            <div className="font-semibold">{statusMessage}</div>
          </div>
        </div>
      )}
    </div>
  );
});

Storage.displayName = 'Storage';

export default Storage;