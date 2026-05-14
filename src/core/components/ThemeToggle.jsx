import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <button
      onClick={toggleDarkMode}
      className="p-2 rounded-full bg-white dark:bg-gray-700 shadow-md text-xl transition-all hover:scale-110"
      title={darkMode ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
    >
      {darkMode ? '☀️' : '🌙'}
    </button>
  );
}