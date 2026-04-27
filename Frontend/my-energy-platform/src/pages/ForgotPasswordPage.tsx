import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';

// --- MUI Imports ---
import {
    Box, Button, Card, CardContent, Container,
    TextField, Typography, CircularProgress, Alert
} from '@mui/material';

function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsLoading(true);
        setMessage('');
        
        const toastId = toast.loading('Sending reset link...');

        try {
            const response = await apiClient.post('auth/forgot-password', { email });
            toast.success('Reset link sent!', { id: toastId });
            setMessage(response.data.message);
        } catch (err) {
            toast.error('Could not send reset link.', { id: toastId });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Container
            component="main"
            maxWidth="xs"
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}
        >
            <Card sx={{ width: '100%', p: 2 }}>
                <CardContent>
                    <Typography component="h1" variant="h4" align="center" gutterBottom>
                        Forgot Password
                    </Typography>
                    <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
                        Enter your email to receive a password reset link.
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
                        {message && <Alert severity="info" sx={{ mt: 2 }}>{message}</Alert>}
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ mt: 3, mb: 2, py: 1.5 }}
                            disabled={isLoading}
                        >
                            {isLoading ? <CircularProgress size={24} /> : 'Send Reset Link'}
                        </Button>
                        <Typography variant="body2" align="center">
                            Remember your password?{' '}
                            <Link to="/login" style={{ color: '#367CF7' }}>
                                Back to Login
                            </Link>
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
}

export default ForgotPasswordPage;