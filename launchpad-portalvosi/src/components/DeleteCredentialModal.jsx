import React, { useState } from 'react';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '../context/ThemeContext';
import { deleteSystemCredential } from '../services/systemCredentials';

export default function DeleteCredentialModal({ isOpen, onClose, system, credential, onDeleted }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !credential || !system) return null;

  async function handleDelete() {
    setError('');
    try {
      setIsSubmitting(true);
      await deleteSystemCredential(system.system_id, credential.id);
      onDeleted && onDeleted(credential.id);
      onClose && onClose();
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Failed to delete credential';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 overlay-bg backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full max-w-md mx-4 rounded-2xl modal-card border shadow-2xl p-6 z-[60] ${isDark ? 'border-white/10' : 'border-black/10'}`}>
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Delete Credential</h2>
          <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            This will delete <span className="font-medium">{credential.label}</span>. This action cannot be undone.
          </p>
        </div>

        {error && <div className="text-sm text-red-400 mb-3">{error}</div>}

        <div className="flex items-center justify-end gap-3 mt-6">
          <Tooltip title="Cancel and close" arrow>
            <span>
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2 rounded-lg border text-sm transition-colors ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-black/10 hover:bg-black/5'}`}
                disabled={isSubmitting}
              >
                Cancel
              </button>
            </span>
          </Tooltip>
          <Tooltip title="Permanently delete this credential" arrow>
            <span>
              <button
                type="button"
                onClick={handleDelete}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-sm font-semibold text-white transition-colors disabled:opacity-50"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Deleting...' : 'Delete Credential'}
              </button>
            </span>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
