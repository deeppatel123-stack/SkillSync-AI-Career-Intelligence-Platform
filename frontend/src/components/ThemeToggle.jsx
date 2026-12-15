import { useTheme } from '../contexts/useTheme';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const label = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';

  return (
    <button type="button" className="theme-toggle-btn" onClick={toggleTheme} title={label} aria-label={label}>
      <i className={`bi ${theme === 'light' ? 'bi-moon-fill' : 'bi-sun-fill'}`} aria-hidden="true" />
    </button>
  );
}
