// components/modals/BaseModal.jsx
import { X } from 'lucide-react';

export const BaseModal = ({ title, onClose, children, footer }) => (
  <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-[28rem] shadow-2xl border border-gray-200">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <X className="w-4 h-4 text-gray-600" />
        </button>
      </div>
      <div className="mb-4">
        {children}
      </div>
      {footer && (
        <div className="flex justify-end gap-2 mt-4">
          {footer}
        </div>
      )}
    </div>
  </div>
);