import React from 'react';
import { Sun, Moon } from 'lucide-react';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();

  return (
    <Tooltip title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} arrow>
      <button onClick={toggle} className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-black/30 text-white hover:bg-black/40 transition">
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    </Tooltip>
  );
}
