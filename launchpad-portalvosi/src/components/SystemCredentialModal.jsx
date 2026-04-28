import React, { useEffect, useMemo, useState } from 'react';
import Tooltip from '@mui/material/Tooltip';
import { Copy, Eye, EyeOff, PencilLine, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import DeleteCredentialModal from './DeleteCredentialModal';
import {
  createSystemCredential,
  getSystemCredentials,
  updateSystemCredential,
} from '../services/systemCredentials';

const emptyForm = {
  label: '',
  visibleToRole: 'user',
  username: '',
  password: '',
  note: '',
  sortOrder: 0,
};

const roleSuggestions = ['user', 'admin', 'manager', 'staff', 'finance', 'operations', 'support'];

export default function SystemCredentialModal({ isOpen, onClose, system }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [credentials, setCredentials] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [selectedCredentialId, setSelectedCredentialId] = useState(null);
  const [revealedCredentialId, setRevealedCredentialId] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [credentialToDelete, setCredentialToDelete] = useState(null);

  const sortedCredentials = useMemo(() => {
    return [...credentials].sort((left, right) => {
      if ((left.sortOrder || 0) !== (right.sortOrder || 0)) {
        return (left.sortOrder || 0) - (right.sortOrder || 0);
      }
      return left.id - right.id;
    });
  }, [credentials]);

  useEffect(() => {
    if (!isOpen || !system) {
      return;
    }

    let active = true;

    async function loadCredentials() {
      try {
        setIsLoading(true);
        const data = await getSystemCredentials(system.system_id);
        if (active) {
          setCredentials(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          const message = err?.response?.data?.message || err?.message || 'Failed to load credentials';
          setError(Array.isArray(message) ? message.join(', ') : message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadCredentials();

    return () => {
      active = false;
    };
  }, [isOpen, system]);

  useEffect(() => {
    if (!isOpen) {
      setCredentials([]);
      setForm(emptyForm);
      setSelectedCredentialId(null);
      setRevealedCredentialId(null);
      setError('');
      setShowPassword(false);
      setDeleteModalOpen(false);
      setCredentialToDelete(null);
    }
  }, [isOpen]);

  if (!isOpen || !system) return null;

  function handleEditCredential(credential) {
    setSelectedCredentialId(credential.id);
    setForm({
      label: credential.label || '',
      visibleToRole: credential.visibleToRole || 'user',
      username: credential.username || '',
      password: credential.password || '',
      note: credential.note || '',
      sortOrder: credential.sortOrder || 0,
    });
    setShowPassword(false);
  }

  function resetForm() {
    setSelectedCredentialId(null);
    setForm(emptyForm);
    setShowPassword(false);
  }

  async function copyPassword(password) {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
    } catch (err) {
      setError('Unable to copy password to clipboard');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.label || !form.username || !form.password) {
      setError('Label, username, and password are required');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        label: form.label,
        visibleToRole: form.visibleToRole,
        username: form.username,
        password: form.password,
        note: form.note,
        sortOrder: Number(form.sortOrder || 0),
      };

      const savedCredential = selectedCredentialId
        ? await updateSystemCredential(system.system_id, selectedCredentialId, payload)
        : await createSystemCredential(system.system_id, payload);

      setCredentials((prev) => {
        const next = selectedCredentialId
          ? prev.map((item) => (item.id === savedCredential.id ? savedCredential : item))
          : [...prev, savedCredential];
        return next;
      });

      setRevealedCredentialId(savedCredential.id);
      resetForm();
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Failed to save credential';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDeleteClick(credential) {
    setCredentialToDelete(credential);
    setDeleteModalOpen(true);
  }

  function handleCredentialDeleted(credentialId) {
    setCredentials((prev) => prev.filter((credential) => credential.id !== credentialId));
    if (selectedCredentialId === credentialId) {
      resetForm();
    }
    setDeleteModalOpen(false);
    setCredentialToDelete(null);
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 overlay-bg backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-50 mx-4 flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl modal-card border shadow-2xl">
        <div className={`flex items-center justify-between border-b px-6 py-4 ${isDark ? 'border-white/10' : 'border-black/10'}`}>
          <div>
            <h2 className="text-xl font-semibold">Credential Manager</h2>
            <p className="text-sm text-gray-400">{system.system_name}</p>
          </div>
          <button
            onClick={onClose}
            className={`h-9 w-9 rounded-lg transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}
            aria-label="Close credential manager"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">Credentials</h3>
                <p className="text-sm text-gray-400">Sorted by priority, then by record ID.</p>
              </div>
              <button
                onClick={async () => {
                  setError('');
                  setIsLoading(true);
                  try {
                    const data = await getSystemCredentials(system.system_id);
                    setCredentials(Array.isArray(data) ? data : []);
                  } catch (err) {
                    const message = err?.response?.data?.message || err?.message || 'Failed to load credentials';
                    setError(Array.isArray(message) ? message.join(', ') : message);
                  } finally {
                    setIsLoading(false);
                  }
                }}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${isDark ? 'border-white/10 hover:bg-white/10' : 'border-black/10 hover:bg-black/5'}`}
                aria-label="Refresh credentials"
              >
                <Tooltip title="Refresh credentials" arrow>
                  <span className="inline-flex items-center justify-center">
                    <RefreshCw className="h-4 w-4" />
                  </span>
                </Tooltip>
              </button>
            </div>

            {isLoading ? (
              <div className={`rounded-xl border p-6 text-center text-sm text-gray-400 ${isDark ? 'border-white/10 bg-white/5' : 'border-black/10 bg-black/5'}`}>
                Loading...
              </div>
            ) : sortedCredentials.length === 0 ? (
              <div className={`rounded-xl border border-dashed p-6 text-center text-sm text-gray-500 ${isDark ? 'border-white/10' : 'border-black/10'}`}>
                No credentials yet
              </div>
            ) : (
              sortedCredentials.map((credential) => (
                <div key={credential.id} className={`rounded-xl border p-4 ${isDark ? 'border-white/10 bg-white/5' : 'border-black/10 bg-black/5'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold">{credential.label}</h4>
                      <p className="text-sm text-gray-400">{credential.username}</p>
                    </div>
                    <span
                      className={`text-xs rounded-full px-2 py-1 ${
                        credential.visibleToRole === 'admin'
                          ? 'bg-[#D4F82E] text-black'
                          : isDark
                            ? 'bg-white/10 text-gray-300'
                            : 'bg-black/10 text-gray-700'
                      }`}
                    >
                      {credential.visibleToRole}
                    </span>
                  </div>

                  <div className={`mt-3 flex items-center justify-between rounded-lg px-3 py-2 ${isDark ? 'bg-black/30' : 'bg-white/70'}`}>
                    <span className="font-mono text-sm">
                      {revealedCredentialId === credential.id ? credential.password : '••••••••'}
                    </span>

                    <div className="flex gap-2">
                      <Tooltip title={revealedCredentialId === credential.id ? 'Hide password' : 'View password'} arrow>
                        <button
                          type="button"
                          onClick={() => setRevealedCredentialId((prev) => (prev === credential.id ? null : credential.id))}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded transition-colors ${isDark ? 'bg-white/10 hover:bg-white/15' : 'bg-black/5 hover:bg-black/10'}`}
                          aria-label={revealedCredentialId === credential.id ? 'Hide password' : 'View password'}
                        >
                          {revealedCredentialId === credential.id ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </Tooltip>

                      {revealedCredentialId === credential.id && (
                        <Tooltip title="Copy password" arrow>
                          <button
                            type="button"
                            onClick={() => copyPassword(credential.password)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#D4F82E] text-black"
                            aria-label="Copy password"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </Tooltip>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end gap-2">
                    <Tooltip title="Edit credential" arrow>
                      <button
                        type="button"
                        onClick={() => handleEditCredential(credential)}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded border transition-colors ${isDark ? 'border-white/10 hover:bg-white/10' : 'border-black/10 hover:bg-black/5'}`}
                        aria-label="Edit credential"
                      >
                        <PencilLine className="h-4 w-4" />
                      </button>
                    </Tooltip>
                    <Tooltip title="Delete credential" arrow>
                      <button
                        type="button"
                        onClick={() => handleDeleteClick(credential)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded bg-red-600 text-white"
                        aria-label="Delete credential"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className={`space-y-4 rounded-xl border p-5 ${isDark ? 'border-white/10 bg-white/5' : 'border-black/10 bg-black/5'}`}>
            <h3 className="font-semibold">{selectedCredentialId ? 'Edit User Credential' : 'New User Credential'}</h3>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                placeholder="Label"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                className="panel-input w-full rounded-lg px-3 py-2"
              />

              <input
                list="credential-role-suggestions"
                placeholder="Role label"
                value={form.visibleToRole}
                onChange={(e) => setForm({ ...form, visibleToRole: e.target.value })}
                className="panel-input w-full rounded-lg px-3 py-2"
              />

              <datalist id="credential-role-suggestions">
                {roleSuggestions.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>

              <input
                placeholder="Username / Email"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="panel-input w-full rounded-lg px-3 py-2"
              />

              <div className="flex gap-2">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="panel-input flex-1 rounded-lg px-3 py-2"
                />
                <Tooltip title={showPassword ? 'Hide password' : 'Show password'} arrow>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`inline-flex items-center justify-center rounded-lg px-3 transition-colors ${isDark ? 'bg-white/10 hover:bg-white/15' : 'bg-black/5 hover:bg-black/10'}`}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </Tooltip>
              </div>

              <textarea
                placeholder="Note (optional)"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="panel-input w-full rounded-lg px-3 py-2"
              />

              {error && <p className="text-sm text-red-400">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                {selectedCredentialId && (
                  <Tooltip title="Discard edits" arrow>
                    <button
                      type="button"
                      onClick={resetForm}
                      className={`inline-flex h-10 w-30 items-center justify-center rounded border transition-colors ${isDark ? 'border-white/10 hover:bg-white/10' : 'border-black/10 hover:bg-black/5'}`}
                      aria-label="Discard edits"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </Tooltip>
                )}

                <Tooltip title={isSubmitting ? 'Saving credential' : 'Save credential'} arrow>
                  <button
                    type="submit"
                    className="btn-accent inline-flex h-10 w-30 items-center justify-center rounded font-semibold"
                    aria-label="Save credential"
                  >
                    <ShieldCheck className="h-4 w-4" /> Save
                  </button>
                </Tooltip>
              </div>
            </form>
          </div>
        </div>
      </div>

      <DeleteCredentialModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setCredentialToDelete(null);
        }}
        system={system}
        credential={credentialToDelete}
        onDeleted={handleCredentialDeleted}
      />
    </div>
  );
}