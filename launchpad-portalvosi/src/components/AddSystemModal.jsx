import React, { useEffect, useState } from 'react';
import { useSystemData } from '../context/SystemDataContext';
import Tooltip from '@mui/material/Tooltip';
import { createSystemDetail } from '../services/systemDetails';

export default function AddSystemModal({ isOpen, onClose, initialGroupId = null, lockGroupSelection = false, groups = [] }) {
  const { addSystem } = useSystemData();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [groupId, setGroupId] = useState(initialGroupId || (groups[0] && groups[0].group_id) || 0);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3020';

  function toPublicUrl(path) {
    if (!path) return null;
    const normalizedPath = String(path).replace(/\\/g, '/');
    if (normalizedPath.startsWith('http://') || normalizedPath.startsWith('https://')) return normalizedPath;
    return `${API_URL}/${normalizedPath.replace(/^\/+/, '')}`;
  }

  useEffect(() => {
    if (isOpen) {
      setGroupId(initialGroupId || (groups[0] && groups[0].group_id) || 0);
    }
  }, [isOpen, initialGroupId, groups]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name || !groupId || !link) {
      setError('System name, link, and group are required');
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();
      formData.append('systemName', name);
      formData.append('groupId', String(groupId));
      formData.append('link', link);
      formData.append('description', description);
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      const created = await createSystemDetail(formData);

      addSystem(Number(created.groupId), {
        system_id: created.id,
        system_name: created.systemName,
        description: created.description || '',
        system_link: created.link,
        group_id: Number(created.groupId),
        system_logo: toPublicUrl(created.logo),
      });

      onClose && onClose();
      setName('');
      setDescription('');
      setLink('');
      setLogoFile(null);
      setLogoPreview('');
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Failed to create system';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFileChange(e) {
    const f = e.target.files && e.target.files[0];
    if (f) {
      const url = URL.createObjectURL(f);
      setLogoFile(f);
      setLogoPreview(url);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 overlay-bg backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-3xl mx-4 rounded-2xl modal-card border shadow-2xl p-6 z-50">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl font-semibold">Add New System</h2>
            <p className="text-sm text-gray-400">Pick a group and provide the system link so users can access it.</p>
          </div>
          <Tooltip title="Close add system dialog" arrow>
            <button onClick={onClose} aria-label="Close" className="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-lg panel-bg border text-gray-300 hover:opacity-90">✕</button>
          </Tooltip>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                System name <span className="text-red-400">*</span>
              </label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg panel-input px-4 py-3 text-sm placeholder:text-neutral-500 focus-accent" placeholder="System name" autoFocus disabled={isSubmitting} />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Link <span className="text-red-400">*</span></label>
              <input value={link} onChange={(e) => setLink(e.target.value)} className="w-full rounded-lg panel-input px-4 py-3 text-sm placeholder:text-neutral-500 focus-accent" placeholder="https://example.com" disabled={isSubmitting} required />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg panel-input px-4 py-3 text-sm placeholder:text-neutral-500" rows={3} placeholder="Short description" disabled={isSubmitting} />
            </div>

            {error && <div className="text-sm text-red-400">{error}</div>}

            <div className="flex items-center gap-3">
              <Tooltip title="Cancel and close" arrow>
                <span>
                  <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-neutral-700 text-sm text-gray-300" disabled={isSubmitting}>Cancel</button>
                </span>
              </Tooltip>
              <Tooltip title="Create this system" arrow>
                <span>
                  <button type="submit" className="px-5 py-2 rounded-lg btn-accent text-black text-sm font-semibold shadow" disabled={isSubmitting}>{isSubmitting ? 'Adding...' : 'Add System'}</button>
                </span>
              </Tooltip>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                System Group <span className="text-red-400">*</span>
              </label>
              <select value={groupId} onChange={(e) => setGroupId(Number(e.target.value))} className="w-full rounded-lg panel-input px-3 py-2 text-sm" disabled={isSubmitting || lockGroupSelection}>
                {groups.map((g) => (
                  <option key={g.group_id} value={g.group_id}>{g.group_name}</option>
                ))}
              </select>
              {lockGroupSelection && <p className="mt-2 text-xs text-red-400">Group is fixed because you opened this from a specific group card.</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Logo (optional)</label>
              <div className="flex items-center gap-3">
                <input id="systemLogo" type="file" accept="image/*" onChange={handleFileChange} className="hidden" disabled={isSubmitting} />
                <Tooltip title="Upload system logo" arrow>
                  <label htmlFor="systemLogo" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-800 text-sm text-gray-200 border border-neutral-700 cursor-pointer hover:bg-neutral-700">Upload logo</label>
                </Tooltip>
                {logoPreview && <img src={logoPreview} alt="logo preview" className="h-12 w-12 object-contain rounded-md border border-neutral-700" />}
              </div>
            </div>

            {logoPreview && (
              <div>
                <label className="block text-sm text-gray-300 mb-2">Logo preview</label>
                <div className="h-24 w-full rounded-md overflow-hidden border border-neutral-700"><img src={logoPreview} alt="logo" className="h-full w-full object-contain p-2" /></div>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
