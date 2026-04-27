// in src/theme.ts
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#367CF7', // A vibrant blue for primary actions
    },
    secondary: {
      main: '#6C757D', // A neutral gray for secondary elements
    },
    background: {
      default: '#121212', // A very dark, soft black for the main background
      paper: '#1E1E1E',   // A slightly lighter shade for cards and surfaces
    },
    text: {
      primary: '#E0E0E0', // A light gray for primary text, not pure white
      secondary: '#B0B0B0', // A dimmer gray for secondary text
    },
    error: {
      main: '#F44336',
    },
    success: {
        main: '#4CAF50',
    }
  },
  typography: {
    fontFamily: "'Inter', sans-serif", // Set the default font
    h1: { fontSize: '2.5rem', fontWeight: 700 },
    h2: { fontSize: '2rem', fontWeight: 700 },
    h3: { fontSize: '1.5rem', fontWeight: 500 },
    body1: { fontSize: '1rem' },
  },
  // --- Component Overrides ---
  // This is where we customize the default look of MUI components
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', // Use normal case for buttons, not all caps
          borderRadius: '8px',   // Slightly more rounded corners
          fontWeight: 500,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '12px', // More rounded corners for cards
          border: '1px solid #333',
        },
      },
    },
    MuiOutlinedInput: {
        styleOverrides: {
            root: {
                // Style for text fields and select dropdowns
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: '#367CF7', // Use primary blue on focus
                },
            }
        }
    }
  },
});

export default theme;