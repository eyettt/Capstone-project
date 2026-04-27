import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

// --- MUI Imports ---
import {
    Box, Button, Card, CardContent, Container,
    TextField, Typography, CircularProgress, Alert, Divider, Stack
} from '@mui/material';

function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            await login(email, password);
            navigate('/'); // Redirect to the main dashboard on successful login
        } catch (err) {
            setError('Failed to log in. Please check your credentials.');
            setIsLoading(false);
        }
    };

    return (
        <Container
            component="main"
            maxWidth="xs"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
            }}
        >
            <Card sx={{ width: '100%', p: 2 }}>
                <CardContent>
                    <Typography component="h1" variant="h4" align="center" gutterBottom>
                        Energy Platform
                    </Typography>
                    <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
                        Please sign in to continue
                    </Typography>

                    <Box component="form" onSubmit={handleSubmit} noValidate>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Email Address"
                            name="email"
                            autoComplete="email"
                            autoFocus
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Password"
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ mt: 3, mb: 2, py: 1.5 }}
                            disabled={isLoading}
                        >
                            {isLoading ? <CircularProgress size={24} /> : 'Login'}
                        </Button>
                        
                        {/* ✅ UPDATED SECTION WITH BOTH LINKS */}
                        <Stack spacing={1.5} sx={{ textAlign: 'center', mt: 2 }}>
                            <Typography variant="body2">
                                <Link to="/forgot-password" style={{ color: '#367CF7', textDecoration: 'none' }}>
                                    Forgot Password?
                                 </Link>
                            </Typography>
                             <Divider>or</Divider>
                            <Typography variant="body2">
                                Don't have an account?{' '}
                                <Link to="/request-access" style={{ color: '#367CF7', textDecoration: 'none' }}>
                                    Request Access
                                </Link>
                            </Typography>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
}

export default LoginPage;