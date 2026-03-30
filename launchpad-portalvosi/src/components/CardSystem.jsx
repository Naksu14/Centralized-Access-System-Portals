import React from 'react';
import { ArrowRight, Building2 } from 'lucide-react';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '../context/ThemeContext';

function PortalCard({ href, Icon, title, description, bgImage = null, logo = null, accentColor = '#D4F82E', openInNewTab = false }) {
  const { theme } = useTheme();

  const cardBg = theme === 'dark' ? 'rgba(51, 51, 51, 0.9)' : 'rgba(218, 218, 218, 0.9)';
  const panelBg = theme === 'dark' ? 'rgba(51, 51, 51, 0.5)' : 'rgba(245,245,245,0.9)';
  const ctaBg = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const textColor = 'var(--app-text)';
  const IconComponent = Icon || Building2;

  return (
    <Tooltip title={openInNewTab ? 'Open portal in a new tab' : 'Open portal'} arrow>
      <a
        href={href}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noopener noreferrer' : undefined}
        className="group relative backdrop-blur-sm border border-neutral-500/50 rounded-2xl p-8 transition-all duration-300 flex flex-col w-full h-64 md:h-72 overflow-hidden"
        style={{
          boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
          backgroundColor: cardBg,
          color: textColor,
        }}
      >
        {bgImage && (
          <div className="absolute inset-0 rounded-2xl bg-cover blur-xs bg-center opacity-10 pointer-events-none" style={{ backgroundImage: `url(${bgImage})` }} />
        )}

        <div className="w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-md" style={{ backgroundColor: panelBg }}>
          {logo ? (
            <img src={logo} alt="logo" className="w-8 h-8 object-contain" />
          ) : (
            <IconComponent style={{ color: accentColor }} className="w-8 h-8" />
          )}
        </div>
        <h2 className="text-2xl font-semibold mb-3" style={{ color: textColor }}>{title}</h2>
        <p className="mb-8 flex-grow leading-relaxed" style={{ color: 'var(--muted)' }}>
          {description}
        </p>
        <div
          className="flex items-center font-medium mt-auto px-3 py-2 rounded-lg"
          style={{
            color: accentColor,
            backgroundColor: ctaBg,
          }}
        >
          <span>Access Portal</span>
          <ArrowRight
            style={{ color: accentColor }}
            className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-2 group-active:translate-x-3"
          />
        </div>
      </a>
    </Tooltip>
  );
}

export default PortalCard;