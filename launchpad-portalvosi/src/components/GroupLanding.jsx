
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import Tooltip from '@mui/material/Tooltip';
import { KeyRound } from 'lucide-react';
import PortalCard from './CardSystem';
import EditSystemModal from './EditSystemModal';
import DeleteSystemModal from './DeleteSystemModal';
import SystemCredentialModal from './SystemCredentialModal';
import ThemeToggle from './ThemeToggle.jsx';
import launchpadLogo from '../assets/lplogo.png';
import heroBg from '../assets/launchpad.png';
import { useSystemData } from '../context/SystemDataContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function GroupLanding() {
  const { groupUrl } = useParams();
  const { groups } = useSystemData();
  const auth = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const group = groups.find((g) => g.group_url === groupUrl);
  const [isEditSystemOpen, setIsEditSystemOpen] = useState(false);
  const [isDeleteSystemOpen, setIsDeleteSystemOpen] = useState(false);
  const [isCredentialModalOpen, setIsCredentialModalOpen] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState(null);

  if (!group) {
    return (
     <>
     </>
    );
  }

  return (
    <div className="min-h-screen relative flex flex-col items-center p-6 font-sans">
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {auth?.isAdmin && (
        <Tooltip title="Back to all groups" arrow>
          <Link
            to="/"
            className={`absolute top-6 left-6 z-20 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold backdrop-blur-md transition-all duration-200 shadow-sm ${
              isDark
                ? 'text-white border border-white/10 bg-black/30 hover:btn-accent'
                : 'text-black border border-black/10 bg-white/85 hover:bg-[#D4F82E]'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Link>
        </Tooltip>
      )}

      <main className="relative z-10 flex flex-col items-center justify-start w-full max-w-5xl flex-1 pt-20">
        {/* Header Section */}
        <div className="text-center mb-12 flex flex-col items-center">
          <div className=" p-3 rounded-full inline-block mb-6 shadow-md">
            {group.logo ? (
              <img src={group.logo} alt={`${group.group_name} logo`} className="h-14 object-contain" />
            ) : (
              <img src={launchpadLogo} alt="Launchpad Coworking Logo" className="h-16 object-contain" />
            )}
          </div>
          <h1 className="text-2xl font-semibold mb-3" style={{ color: group.color || '#FFFFFF' }}>{group.group_name}</h1>
          <p className="text-gray-300 max-w-lg mx-auto font-medium text-center">
            {group.description}
          </p>
        </div>

        {/* Systems as cards (reuse PortalCard style) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          {group.systems.map((system) => (
            <div key={system.system_id} className="group relative">
              {auth?.isAdmin && (
                <div className="absolute top-4 right-4 z-10 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Tooltip title="Edit system" arrow>
                    <button
                      onClick={() => { setSelectedSystem(system); setIsEditSystemOpen(true); }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors ${
                        isDark
                          ? 'bg-[#0b0b0b]/60 text-white hover:bg-[#1a1a1a]/80'
                          : 'bg-white/90 text-black border border-black/10 hover:bg-white'
                      }`}
                    >
                      <EditOutlinedIcon sx={{ fontSize: 20 }} />
                    </button>
                  </Tooltip>
                  <Tooltip title="Manage credentials" arrow>
                    <button
                      onClick={() => { setSelectedSystem(system); setIsCredentialModalOpen(true); }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-colors ${
                        isDark
                          ? 'bg-[#0b0b0b]/60 text-white hover:bg-[#1a1a1a]/80'
                          : 'bg-white/90 text-black border border-black/10 hover:bg-white'
                      }`}
                    >
                      <KeyRound size={18} />
                    </button>
                  </Tooltip>
                  <Tooltip title="Delete system" arrow>
                    <button
                      onClick={() => { setSelectedSystem(system); setIsDeleteSystemOpen(true); }}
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

              <PortalCard
                href={system.system_link}
                Icon={system.icon || group.icon}
                title={system.system_name}
                description={system.description}
                bgImage={group.bg}
                logo={system.system_logo || null}
                accentColor={group.color || '#D4F82E'}
                openInNewTab={true}
              />
            </div>
          ))}
        </div>

      </main>

      {/* Footer */}
      <footer className="text-center text-sm text-gray-400 mt-6 w-full">
        &copy; {new Date().getFullYear()} {group.group_name}. All rights reserved.
      </footer>

      <EditSystemModal
        isOpen={isEditSystemOpen}
        onClose={() => {
          setIsEditSystemOpen(false);
          setSelectedSystem(null);
        }}
        system={selectedSystem}
        groups={groups}
      />
      <DeleteSystemModal
        isOpen={isDeleteSystemOpen}
        onClose={() => {
          setIsDeleteSystemOpen(false);
          setSelectedSystem(null);
        }}
        system={selectedSystem}
      />
      <SystemCredentialModal
        isOpen={isCredentialModalOpen}
        onClose={() => {
          setIsCredentialModalOpen(false);
          setSelectedSystem(null);
        }}
        system={selectedSystem}
      />

    </div>
  );
}

export default GroupLanding;
