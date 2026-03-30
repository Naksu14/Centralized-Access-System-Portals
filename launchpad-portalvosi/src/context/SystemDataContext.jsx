import React, { createContext, useContext, useEffect, useState } from 'react';
import { Building2, Receipt } from 'lucide-react';
import { getSystemGroups } from '../services/systemGroups';
import { getSystemDetails } from '../services/systemDetails';

const SystemDataContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3020';

const iconMap = {
  building: Building2,
  receipt: Receipt,
};

function mapIcon(iconRaw) {
  if (!iconRaw) return Building2;
  const key = String(iconRaw).toLowerCase();
  return iconMap[key] || Building2;
}

function toPublicUrl(path) {
  if (!path) return null;
  const normalizedPath = String(path).replace(/\\/g, '/');
  if (normalizedPath.startsWith('http://') || normalizedPath.startsWith('https://')) {
    return path;
  }
  return `${API_URL}/${normalizedPath.replace(/^\/+/, '')}`;
}

export function SystemDataProvider({ children }) {
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [groupsFromApi, systemsFromApi] = await Promise.all([
          getSystemGroups(),
          getSystemDetails(),
        ]);

        const systemsByGroupId = (systemsFromApi || []).reduce((acc, item) => {
          const gid = Number(item.groupId);
          if (!acc[gid]) {
            acc[gid] = [];
          }

          acc[gid].push({
            system_id: item.id,
            system_name: item.systemName,
            system_logo: toPublicUrl(item.logo),
            description: item.description || '',
            system_link: item.link,
            group_id: gid,
            created_at: item.createdAt || new Date().toISOString(),
          });

          return acc;
        }, {});

        const mappedGroups = (groupsFromApi || []).map((group) => ({
          group_id: group.id,
          group_name: group.groupName,
          logo: toPublicUrl(group.logo),
          bg: toPublicUrl(group.backgroundImage),
          color: group.accentColor || '#D4F82E',
          description: group.description || '',
          group_url: group.groupPath,
          icon: mapIcon(group.icon),
          systems: systemsByGroupId[group.id] || [],
        }));

        if (active) {
          setGroups(mappedGroups);
        }
      } catch (error) {
        if (active) {
          setGroups([]);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  function addGroup({ group_id, group_name, description, group_url, icon = null, logo = null, bg = null, color = '#D4F82E' }) {
    const nextId = groups.reduce((acc, g) => Math.max(acc, g.group_id), 0) + 1;
    const newGroup = {
      group_id: group_id ?? nextId,
      group_name,
      description,
      group_url,
      icon,
      logo,
      bg,
      color,
      systems: [],
    };
    setGroups((prev) => [...prev, newGroup]);
    return newGroup;
  }

  function updateGroup(group_id, updates) {
    setGroups((prev) => prev.map((g) => (g.group_id === group_id ? { ...g, ...updates } : g)));
  }

  function deleteGroup(group_id) {
    setGroups((prev) => prev.filter((g) => g.group_id !== group_id));
  }

  function addSystem(group_id, system) {
    const nextSid = groups.flatMap(g => g.systems).reduce((acc, s) => Math.max(acc, s.system_id || 0), 0) + 1;
    const newSystem = { system_id: nextSid, ...system, created_at: new Date().toISOString() };
    setGroups((prev) => prev.map((g) => (g.group_id === group_id ? { ...g, systems: [...g.systems, newSystem] } : g)));
    return newSystem;
  }

  function updateSystem(system_id, updates) {
    setGroups((prev) => prev.map((g) => ({ ...g, systems: g.systems.map((s) => (s.system_id === system_id ? { ...s, ...updates } : s)) })));
  }

  function deleteSystem(system_id) {
    setGroups((prev) => prev.map((g) => ({ ...g, systems: g.systems.filter((s) => s.system_id !== system_id) })));
  }

  return (
    <SystemDataContext.Provider value={{ groups, setGroups, addGroup, updateGroup, deleteGroup, addSystem, updateSystem, deleteSystem }}>
      {children}
    </SystemDataContext.Provider>
  );
}

export function useSystemData() {
  return useContext(SystemDataContext);
}
