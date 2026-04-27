import { createContext, useState, useContext, useMemo, type ReactNode, useEffect } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
import { useAuth } from './AuthContext'; // Import useAuth to access user data

// --- Define MUI Color Palettes ---

// This is your main dark theme for all MUI components
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#367CF7' },
    secondary: { main: '#6C757D' },
    background: { default: '#121212', paper: '#1E1E1E' },
    text: { primary: '#E0E0E0', secondary: '#B0B0B0' },
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h1: { fontSize: '2.5rem', fontWeight: 700 },
    h2: { fontSize: '2rem', fontWeight: 700 },
    h3: { fontSize: '1.5rem', fontWeight: 500 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', borderRadius: '8px', fontWeight: 500 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: '12px', border: '1px solid #333' },
      },
    },
  },
});

// A standard light theme for MUI components
const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
    background: { default: '#f4f6f8', paper: '#ffffff' },
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h1: { fontSize: '2.5rem', fontWeight: 700 },
    h2: { fontSize: '2rem', fontWeight: 700 },
    h3: { fontSize: '1.5rem', fontWeight: 500 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', borderRadius: '8px', fontWeight: 500 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { border: '1px solid #ddd' },
      },
    },
  },
});


// --- Context Definition ---

interface ThemeContextType {
  mode: 'light' | 'dark';
  background: string;
  toggleColorMode: () => void;
  setBackground: (name: string) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const CustomThemeProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth(); // Get user from AuthContext
  const [mode, setMode] = useState<'light' | 'dark'>('dark'); // Default to dark mode for MUI components
  const [background, setBackground] = useState(user?.themePreference || 'darkblue');

  useEffect(() => {
    // Set the initial theme from the user, or the default
    const initialTheme = user?.themePreference || 'darkblue';
    setBackground(initialTheme);
    document.body.setAttribute('data-theme', initialTheme);
  }, [user]); // Re-run if the user logs in/out

  const value = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
      },
      setBackground: (name: string) => {
        setBackground(name);
      },
      mode,
      background,
    }),
    [mode, background],
  );

  const theme = mode === 'light' ? lightTheme : darkTheme;

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useCustomTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useCustomTheme must be used within a CustomThemeProvider');
  }
  return context;
};
