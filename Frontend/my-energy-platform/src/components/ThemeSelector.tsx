import { Box, Typography, Button, Stack } from '@mui/material';
import { useCustomTheme } from '../context/ThemeContext';

// This array now matches all the themes in your index.css
const themes = [
    { name: 'darkblue', label: 'Dark Blue' },
    { name: 'ocean', label: 'Ocean' },
    { name: 'sunset', label: 'Sunset' },
    { name: 'grey', label: 'Charcoal' },
    { name: 'green', label: 'Green Tech' },
    { name: 'purple', label: 'Purple Galaxy' },
    { name: 'red', label: 'Industrial' },
    { name: 'flat', label: 'Flat' },
];

// Define the props for the component
interface ThemeSelectorProps {
    onThemeChange: (name: string) => void;
}

function ThemeSelector({ onThemeChange }: ThemeSelectorProps) {
    const { background, setBackground } = useCustomTheme();

    const handleSelectTheme = (name: string) => {
        setBackground(name); // Update UI immediately
        onThemeChange(name); // Call the handler from props to save to the DB
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Select Background Theme
            </Typography>
            <Stack direction="row" spacing={1.5} flexWrap="wrap">
                {themes.map((theme) => (
                    <Button
                        key={theme.name}
                        variant={background === theme.name ? 'contained' : 'outlined'}
                        onClick={() => handleSelectTheme(theme.name)}
                        sx={{ mb: 1.5 }}
                    >
                        {theme.label}
                    </Button>
                ))}
            </Stack>
        </Box>
    );
}

export default ThemeSelector;