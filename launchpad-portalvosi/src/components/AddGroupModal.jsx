import React, { useState } from 'react';
import { useSystemData } from '../context/SystemDataContext';
import Tooltip from '@mui/material/Tooltip';
import { createSystemGroup } from '../services/systemGroups';

export default function AddGroupModal({ isOpen, onClose }) {
  const { addGroup } = useSystemData();
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [groupUrl, setGroupUrl] = useState('');
  const [color, setColor] = useState('#D4F82E');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [bgFile, setBgFile] = useState(null);
  const [bgPreview, setBgPreview] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3020';

  function toPublicUrl(path) {
    if (!path) return null;
    const normalizedPath = String(path).replace(/\\/g, '/');
    if (normalizedPath.startsWith('http://') || normalizedPath.startsWith('https://')) return normalizedPath;
    return `${API_URL}/${normalizedPath.replace(/^\/+/, '')}`;
  }

  if (!isOpen) return null;

  function handleFileChange(e, setFile, setPreview) {
    const f = e.target.files && e.target.files[0];
    if (f) {
      const url = URL.createObjectURL(f);
      setFile(f);
      setPreview(url);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!groupName || !groupUrl) {
      setError('Group name and URL are required');
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();
      formData.append('groupName', groupName);
      formData.append('groupPath', groupUrl);
      formData.append('description', description);
      formData.append('accentColor', color);
      if (logoFile) {
        formData.append('logo', logoFile);
      }
      if (bgFile) {
        formData.append('backgroundImage', bgFile);
      }

      const created = await createSystemGroup(formData);

      addGroup({
        group_id: created.id,
        group_name: created.groupName,
        description: created.description || '',
        group_url: created.groupPath,
        logo: toPublicUrl(created.logo),
        bg: toPublicUrl(created.backgroundImage),
        color: created.accentColor || color,
        icon: null,
      });

      onClose && onClose();
      setGroupName('');
      setDescription('');
      setGroupUrl('');
      setColor('#D4F82E');
      setLogoFile(null);
      setLogoPreview('');
      setBgFile(null);
      setBgPreview('');
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to create group';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 overlay-bg backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-3xl mx-4 rounded-2xl modal-card border shadow-2xl p-6 z-50">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl font-semibold">Create new Group</h2>
            <p className="text-sm text-gray-400">Groups organize related systems and have their own landing page URL.</p>
          </div>
          <Tooltip title="Close add group dialog" arrow>
            <button onClick={onClose} aria-label="Close" className="ml-auto inline-flex items-center justify-center h-9 w-9 rounded-lg panel-bg border text-gray-300 hover:opacity-90">✕</button>
          </Tooltip>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Group name <span className="text-red-400">*</span>
              </label>
              <input value={groupName} onChange={(e) => setGroupName(e.target.value)} className="w-full rounded-lg panel-input px-4 py-3 text-sm placeholder:text-neutral-500 focus-accent" placeholder="My Group" autoFocus disabled={isSubmitting} />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Group URL (path) <span className="text-red-400">*</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-3 py-2 rounded-l-lg text-sm text-neutral-400">/</span>
                <input value={groupUrl} onChange={(e) => setGroupUrl(e.target.value)} className="flex-1 rounded-lg panel-input px-4 py-3 text-sm placeholder:text-neutral-500 focus-accent" placeholder="e.g. my-group" disabled={isSubmitting} />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg panel-input px-4 py-3 text-sm placeholder:text-neutral-500" rows={4} placeholder="Short description for the group" disabled={isSubmitting} />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-2">Accent color</label>
              <div className="flex items-center gap-3">
                <input value={color} onChange={(e) => setColor(e.target.value)} type="color" className="h-10 w-12 p-0 rounded-md border-0" disabled={isSubmitting} />
                <input value={color} onChange={(e) => setColor(e.target.value)} className="flex-1 rounded-lg panel-input px-3 py-2 text-sm placeholder:text-neutral-500" disabled={isSubmitting} />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Logo (optional)</label>
              <div className="flex items-center gap-3">
                <input id="logoFile" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setLogoFile, setLogoPreview)} className="hidden" disabled={isSubmitting} />
                <Tooltip title="Upload group logo" arrow>
                  <label htmlFor="logoFile" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-800 text-sm text-gray-200 border border-neutral-700 cursor-pointer hover:bg-neutral-700">Choose logo</label>
                </Tooltip>
                {logoPreview && <img src={logoPreview} alt="logo preview" className="h-12 w-12 object-contain rounded-md border border-neutral-700" />}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Background image (optional)</label>
              <div className="flex items-center gap-3">
                <input id="bgFile" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setBgFile, setBgPreview)} className="hidden" disabled={isSubmitting} />
                <Tooltip title="Upload group background image" arrow>
                  <label htmlFor="bgFile" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-800 text-sm text-gray-200 border border-neutral-700 cursor-pointer hover:bg-neutral-700">Choose image</label>
                </Tooltip>
              </div>
              {bgPreview && <div className="mt-3 h-28 w-full rounded-md overflow-hidden border border-neutral-700"><img src={bgPreview} alt="bg preview" className="h-full w-full object-cover" /></div>}
            </div>
          </div>

          {error && <div className="md:col-span-3 text-sm text-red-400">{error}</div>}

          <div className="md:col-span-3 flex items-center justify-end gap-3 mt-2">
            <Tooltip title="Cancel and close" arrow>
              <span>
                <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-neutral-700 text-sm text-gray-300" disabled={isSubmitting}>Cancel</button>
              </span>
            </Tooltip>
            <Tooltip title="Create this group" arrow>
              <span>
                <button type="submit" className="px-5 py-2 rounded-lg btn-accent text-sm font-semibold shadow" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create Group'}</button>
              </span>
            </Tooltip>
          </div>
        </form>
      </div>
    </div>
  );
}
