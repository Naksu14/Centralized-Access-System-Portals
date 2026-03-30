import React, { useState } from 'react';
import { useSystemData } from '../context/SystemDataContext';
import Tooltip from '@mui/material/Tooltip';
import { deleteSystemDetail } from '../services/systemDetails';

export default function DeleteSystemModal({ isOpen, onClose, system }) {
  const { deleteSystem } = useSystemData();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !system) return null;

  async function handleDelete() {
    setError('');
    try {
      setIsSubmitting(true);
      await deleteSystemDetail(system.system_id);
      deleteSystem(system.system_id);
      onClose && onClose();
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to delete system';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 overlay-bg backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md mx-4 rounded-2xl modal-card border shadow-2xl p-6 z-50">
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Delete System</h2>
          <p className="text-sm text-gray-400 mt-2">
            This will delete <span className="font-medium text-white">{system.system_name}</span>. This action cannot be undone.
          </p>
        </div>

        {error && <div className="text-sm text-red-400 mb-3">{error}</div>}

        <div className="flex items-center justify-end gap-3 mt-2">
          <Tooltip title="Cancel and close" arrow>
            <span>
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-neutral-700 text-sm text-gray-300" disabled={isSubmitting}>Cancel</button>
            </span>
          </Tooltip>
          <Tooltip title="Permanently delete this system" arrow>
            <span>
              <button type="button" onClick={handleDelete} className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-sm font-semibold text-white" disabled={isSubmitting}>{isSubmitting ? 'Deleting...' : 'Delete System'}</button>
            </span>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
