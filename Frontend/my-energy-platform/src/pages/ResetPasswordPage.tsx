import { useState, type FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';

// --- MUI Imports ---
import {
    Box, Button, Card, CardContent, Container,
    TextField, Typography, CircularProgress, Alert
} from '@mui/material';

function ResetPasswordPage() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const { token } = useParams<{ token: string }>(); // Get the token from the URL
    const navigate = useNavigate();

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setIsLoading(true);
        setError('');
        setMessage('');

        const toastId = toast.loading('Resetting password...');

        try {
            const response = await apiClient.post(`/auth/reset-password/${token}`, { password });
            toast.success('Password reset successfully!', { id: toastId });
            setMessage(response.data.message + ' You can now log in.');
            setTimeout(() => navigate('/login'), 3000); // Redirect to login after 3 seconds
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || 'Failed to reset password.';
            toast.error(errorMessage, { id: toastId });
            setError(errorMessage);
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
                        Reset Password
                    </Typography>
                    <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
                        Enter your new password below.
                    </Typography>

                    <Box component="form" onSubmit={handleSubmit} noValidate>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="New Password"
                            type="password"
                            id="password"
                            autoFocus
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="confirmPassword"
                            label="Confirm New Password"
                            type="password"
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                        {message && <Alert severity="success" sx={{ mt: 2 }}>{message}</Alert>}
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ mt: 3, mb: 2, py: 1.5 }}
                            disabled={isLoading || !!message}
                        >
                            {isLoading ? <CircularProgress size={24} /> : 'Reset Password'}
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </Container>
    );
}

export default ResetPasswordPage;