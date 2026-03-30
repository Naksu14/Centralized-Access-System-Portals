
import React, { useState } from 'react';
import launchpadLogo from '../assets/lplogo.png'; 
import heroBg from '../assets/launchpad.png'; 
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import GroupAddOutlinedIcon from '@mui/icons-material/GroupAddOutlined';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import Tooltip from '@mui/material/Tooltip';
import PortalCard from './CardSystem.jsx';
import AdminLoginModal from './AdminLoginModal.jsx';
import AddGroupModal from './AddGroupModal.jsx';
import AddSystemModal from './AddSystemModal.jsx';
import EditGroupModal from './EditGroupModal.jsx';
import DeleteGroupModal from './DeleteGroupModal.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { useSystemData } from '../context/SystemDataContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';


function PortalGateway() {
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const { groups } = useSystemData();
  const auth = useAuth();
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false);
  const [isAddSystemOpen, setIsAddSystemOpen] = useState(false);
  const [selectedGroupForSystem, setSelectedGroupForSystem] = useState(null);
  const [isEditGroupOpen, setIsEditGroupOpen] = useState(false);
  const [isDeleteGroupOpen, setIsDeleteGroupOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [hoveredGroupId, setHoveredGroupId] = useState(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="min-h-screen relative flex flex-col items-center p-6 font-sans">
      {/* Admin Login / Controls (top-right) */}
      <div className="absolute top-6 right-6 z-20 flex items-center gap-3">
        <ThemeToggle />
        <div>
          {!auth.isAdmin ? (
            <Tooltip title="Open admin sign in" arrow>
              <button
                type="button"
                onClick={() => setIsAdminLoginOpen(true)}
                className={`px-4 py-2.5 rounded-2xl text-sm font-semibold backdrop-blur-md transition-all duration-200 shadow-lg ${
                  isDark
                    ? 'text-white border border-white/10 bg-black/30 hover:btn-accent'
                    : 'text-black border border-black/10 bg-white/85 hover:bg-[#D4F82E]'
                }`}
              >
                Admin Login
              </button>
            </Tooltip>
          ) : (
            <div className={`flex items-center gap-2 rounded-2xl p-1.5 backdrop-blur-xl ${
              isDark ? 'bg-[#111111cc] border border-white/10' : 'bg-white/90 border border-black/10'
            }`}>
              <Tooltip title="Create a new group" arrow>
                <button
                  onClick={() => setIsAddGroupOpen(true)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isDark ? 'text-white/95 hover:bg-white/10' : 'text-black/85 hover:bg-black/5'
                  }`}
                >
                  <GroupAddOutlinedIcon sx={{ fontSize: 18 }} />
                  <span>Group</span>
                </button>
              </Tooltip>
              <Tooltip title="Create a new system" arrow>
                <button
                  onClick={() => { setSelectedGroupForSystem(null); setIsAddSystemOpen(true); }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isDark ? 'text-white/95 hover:bg-white/10' : 'text-black/85 hover:bg-black/5'
                  }`}
                >
                  <AddBoxOutlinedIcon sx={{ fontSize: 18 }} />
                  <span>System</span>
                </button>
              </Tooltip>
              <div className={`h-7 w-px ${isDark ? 'bg-white/15' : 'bg-black/10'}`} />
              <Tooltip title="Sign out admin" arrow>
                <button
                  onClick={() => { auth.logout(); }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold bg-[#D4F82E] text-black hover:brightness-105 transition-all shadow"
                >
                  <LogoutRoundedIcon sx={{ fontSize: 18 }} />
                  <span>Logout</span>
                </button>
              </Tooltip>
            </div>
          )}
        </div>
      </div>
      
      {/* --- BACKGROUND IMAGE & OVERLAY --- */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat z-0"
      ></div>
      <div className="absolute inset-0 z-0"></div> 

      <main className="relative z-10 flex flex-col items-center justify-center w-full max-w-[80%] flex-1">

        {/* Header Section */}
        <div className="text-center mb-16 flex flex-col items-center">
          <p className="text-gray-300 max-w-5xl mx-auto font-medium text-5xl heading-font hero-title-animate uppercase">
            <span className="hero-title-typing">Centralized Systems Access Portal</span>
          </p>
        </div>

        {/* Cards Container: one card per group from systemData */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
          {groups.map((group) => (
            <div
              key={group.group_id}
              className={`group relative transition-all duration-300 ${
                hoveredGroupId !== null && hoveredGroupId !== group.group_id
                  ? 'opacity-35'
                  : 'opacity-100'
              }`}
              onMouseEnter={() => setHoveredGroupId(group.group_id)}
              onMouseLeave={() => setHoveredGroupId(null)}
            >
              {auth.isAdmin && (
                <div className="absolute top-4 right-4 z-10 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Tooltip title="Add system to this group" arrow>
                    <button
                      onClick={() => { setSelectedGroupForSystem(group.group_id); setIsAddSystemOpen(true); }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors ${
                        isDark
                          ? 'bg-[#0b0b0b]/60 text-white hover:bg-[#1a1a1a]/80'
                          : 'bg-white/90 text-black border border-black/10 hover:bg-white'
                      }`}
                    >
                      <AddCircleOutlineIcon sx={{ fontSize: 22 }} />
                    </button>
                  </Tooltip>
                  <Tooltip title="Edit group" arrow>
                    <button
                      onClick={() => { setSelectedGroup(group); setIsEditGroupOpen(true); }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors ${
                        isDark
                          ? 'bg-[#0b0b0b]/60 text-white hover:bg-[#1a1a1a]/80'
                          : 'bg-white/90 text-black border border-black/10 hover:bg-white'
                      }`}
                    >
                      <EditOutlinedIcon sx={{ fontSize: 20 }} />
                    </button>
                  </Tooltip>
                  <Tooltip title="Delete group" arrow>
                    <button
                      onClick={() => { setSelectedGroup(group); setIsDeleteGroupOpen(true); }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors ${
                        isDark
                          ? 'bg-red-600/70 text-white hover:bg-red-500/80'
                          : 'bg-red-500/90 text-white hover:bg-red-500 border border-red-300/50'
                      }`}
                    >
                      <DeleteOutlineIcon sx={{ fontSize: 20 }} />
                    </button>
                  </Tooltip>
                </div>
              )}
              <div
                className={`transform transition-all duration-300 group-hover:scale-[1.01] ${
                  hoveredGroupId === group.group_id
                    ? 'ring-2 ring-[#D4F82E]/60 rounded-2xl shadow-[0_0_26px_rgba(212,248,46,0.24)]'
                    : ''
                }`}
              >
                <PortalCard
                  href={`/${group.group_url}`}
                  Icon={group.icon}
                  title={group.group_name}
                  description={group.description}
                  bgImage={group.bg}
                  logo={group.logo}
                  accentColor={group.color || '#D4F82E'}
                />
              </div>
            </div>
          ))}
        </div>

      </main>

      {/* Footer */}
      <footer className="text-center text-sm text-gray-400 mt-6 w-full">
        &copy; {new Date().getFullYear()} Launchpad Coworking Philippines. All rights reserved.
      </footer>

      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
      />

      <AddGroupModal isOpen={isAddGroupOpen} onClose={() => setIsAddGroupOpen(false)} />
      <AddSystemModal
        isOpen={isAddSystemOpen}
        onClose={() => { setIsAddSystemOpen(false); setSelectedGroupForSystem(null); }}
        initialGroupId={selectedGroupForSystem}
        lockGroupSelection={selectedGroupForSystem !== null}
        groups={groups}
      />
      <EditGroupModal isOpen={isEditGroupOpen} onClose={() => { setIsEditGroupOpen(false); setSelectedGroup(null); }} group={selectedGroup} />
      <DeleteGroupModal isOpen={isDeleteGroupOpen} onClose={() => { setIsDeleteGroupOpen(false); setSelectedGroup(null); }} group={selectedGroup} />
    </div>
  );
}

export default PortalGateway;