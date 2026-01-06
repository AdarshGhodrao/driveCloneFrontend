// components/KeyboardShortcuts.jsx
import { useEffect, useRef, memo } from 'react';
import { useDrive } from '../DriveContext.jsx';

export const useKeyboardShortcuts = () => {
  const {
    toggleModal,
    selectedItems,
    setSelectedItems,
    moveToTrash,
    filteredFiles,
    view,
    setView,
    setActiveTab,
  } = useDrive();

  // Use refs to keep track of latest values without re-triggering effect
  const stateRef = useRef({
    selectedItems,
    filteredFiles,
    view
  });

  useEffect(() => {
    stateRef.current = { selectedItems, filteredFiles, view };
  }, [selectedItems, filteredFiles, view]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      // Ignore if typing in input fields
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      const { selectedItems: currentSelected, filteredFiles: currentFiles, view: currentView } = stateRef.current;

      // Cmd/Ctrl + N - New folder
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        toggleModal('newFolder', true);
      }

      // Cmd/Ctrl + U - Upload
      if ((e.metaKey || e.ctrlKey) && e.key === 'u') {
        e.preventDefault();
        toggleModal('upload', true);
      }

      // Cmd/Ctrl + A - Select all
      if ((e.metaKey || e.ctrlKey) && e.key === 'a') {
        e.preventDefault();
        setSelectedItems(currentFiles.map(f => f.id));
      }

      // Escape - Clear selection
      if (e.key === 'Escape') {
        setSelectedItems([]);
      }

      // Delete - Move to trash
      if ((e.key === 'Delete' || e.key === 'Backspace') && currentSelected.length > 0) {
        e.preventDefault();
        currentSelected.forEach(id => moveToTrash(id));
        setSelectedItems([]);
      }

      // Cmd/Ctrl + F - Focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"][placeholder*="Search"]');
        if (searchInput) searchInput.focus();
      }

      // V - Toggle view
      if (e.key === 'v' && !e.metaKey && !e.ctrlKey) {
        setView(currentView === 'grid' ? 'list' : 'grid');
      }

      // Number keys 1-5 for quick navigation
      if (e.key >= '1' && e.key <= '5') {
        const tabs = ['my-drive', 'starred', 'recent', 'shared', 'trash'];
        setActiveTab(tabs[parseInt(e.key) - 1]);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [toggleModal, setSelectedItems, moveToTrash, setView, setActiveTab]);
};

// Keyboard shortcuts help modal
export const KeyboardShortcutsHelp = memo(({ onClose }) => {
  const shortcuts = [
    { key: '⌘/Ctrl + N', action: 'New folder' },
    { key: '⌘/Ctrl + U', action: 'Upload files' },
    { key: '⌘/Ctrl + A', action: 'Select all' },
    { key: '⌘/Ctrl + F', action: 'Search' },
    { key: 'Delete', action: 'Move to trash' },
    { key: 'Esc', action: 'Clear selection' },
    { key: 'V', action: 'Toggle view' },
    { key: '1-5', action: 'Quick navigation' },
  ];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg p-6 max-w-md w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Keyboard Shortcuts</h2>
        <div className="space-y-2">
          {shortcuts.map((shortcut, index) => (
            <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-700">{shortcut.action}</span>
              <kbd className="px-3 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono text-gray-800">
                {shortcut.key}
              </kbd>
            </div>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-6 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Got it!
        </button>
      </div>
    </div>
  );
});

KeyboardShortcutsHelp.displayName = 'KeyboardShortcutsHelp';
