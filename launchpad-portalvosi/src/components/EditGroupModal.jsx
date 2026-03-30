import React, { useEffect, useState } from 'react';
import { Building2, Receipt } from 'lucide-react';
import Tooltip from '@mui/material/Tooltip';
import { useSystemData } from '../context/SystemDataContext';
import { updateSystemGroup } from '../services/systemGroups';

const ICON_OPTIONS = {
  none: null,
  building: Building2,
  receipt: Receipt,
};

export default function EditGroupModal({ isOpen, onClose, group }) {
  const { updateGroup } = useSystemData();
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [groupUrl, setGroupUrl] = useState('');
  const [color, setColor] = useState('#D4F82E');
  const [iconKey, setIconKey] = useState('building');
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
    if (normalizedPath.startsWith('http://') || normalizedPath.startsWith('https://')) {
      return normalizedPath;
    }
    return `${API_URL}/${normalizedPath.replace(/^\/+/, '')}`;
  }

  useEffect(() => {
    if (!group || !isOpen) return;

    setGroupName(group.group_name || '');
    setDescription(group.description || '');
    setGroupUrl(group.group_url || '');
    setColor(group.color || '#D4F82E');
    setIconKey(group.icon === Receipt ? 'receipt' : group.icon === null ? 'none' : 'building');
    setLogoFile(null);
    setBgFile(null);
    setLogoPreview(group.logo || '');
    setBgPreview(group.bg || '');
    setError('');
  }, [group, isOpen]);

  if (!isOpen || !group) return null;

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

    const icon = ICON_OPTIONS[iconKey] || null;
    const iconMap = {
      building: 'Building',
      receipt: 'Receipt',
      none: 'None',
    };

    try {
      setIsSubmitting(true);

      const formData = new FormData();
      formData.append('groupName', groupName);
      formData.append('groupPath', groupUrl);
      formData.append('description', description);
      formData.append('accentColor', color);
      formData.append('icon', iconMap[iconKey] || 'Building');
      if (logoFile) {
        formData.append('logo', logoFile);
      }
      if (bgFile) {
        formData.append('backgroundImage', bgFile);
      }

      const updated = await updateSystemGroup(group.group_id, formData);

      updateGroup(group.group_id, {
        group_name: updated.groupName,
        description: updated.description || '',
        group_url: updated.groupPath,
        logo: toPublicUrl(updated.logo),
        bg: toPublicUrl(updated.backgroundImage),
        color: updated.accentColor || color,
        icon,
      });

      onClose && onClose();
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to update group';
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
            <h2 className="text-2xl font-semibold">Update Group</h2>
            <p className="text-sm text-gray-400">Edit group details and images.</p>
          </div>
          <Tooltip title="Close edit group dialog" arrow>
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
              <label className="block text-sm text-gray-300 mb-2">Icon</label>
              <select value={iconKey} onChange={(e) => setIconKey(e.target.value)} className="w-full rounded-lg panel-input px-3 py-2 text-sm" disabled={isSubmitting}>
                <option value="building">Building</option>
                <option value="receipt">Receipt</option>
                <option value="none">None</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Logo (optional)</label>
              <div className="flex items-center gap-3">
                <input id="editLogoFile" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setLogoFile, setLogoPreview)} className="hidden" disabled={isSubmitting} />
                <Tooltip title="Upload new group logo" arrow>
                  <label htmlFor="editLogoFile" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-800 text-sm text-gray-200 border border-neutral-700 cursor-pointer hover:bg-neutral-700">Choose logo</label>
                </Tooltip>
                {logoPreview && <img src={logoPreview} alt="logo preview" className="h-12 w-12 object-contain rounded-md border border-neutral-700" />}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">Background image (optional)</label>
              <div className="flex items-center gap-3">
                <input id="editBgFile" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setBgFile, setBgPreview)} className="hidden" disabled={isSubmitting} />
                <Tooltip title="Upload new background image" arrow>
                  <label htmlFor="editBgFile" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-800 text-sm text-gray-200 border border-neutral-700 cursor-pointer hover:bg-neutral-700">Choose image</label>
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
            <Tooltip title="Save group updates" arrow>
              <span>
                <button type="submit" className="px-5 py-2 rounded-lg btn-accent text-sm font-semibold shadow" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Changes'}</button>
              </span>
            </Tooltip>
          </div>
        </form>
      </div>
    </div>
  );
}
