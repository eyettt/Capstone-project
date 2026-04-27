import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import ThemeSelector from '../components/ThemeSelector';

// --- MUI Imports ---
import {
    Box, Card, CardContent, Typography, Button,
    TextField, Stack, Container, Collapse
} from '@mui/material';

function ProfilePage() {
    const { user, token, updateUser } = useAuth();
    const [isPasswordOpen, setIsPasswordOpen] = useState(false);

    // State for the password change form
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    if (!user) {
        return <Container><Typography>Loading user profile...</Typography></Container>;
    }

    const handleChangePassword = async (e: FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            return toast.error("New passwords do not match.");
        }
        if (newPassword.length < 6) {
            return toast.error("Password must be at least 6 characters long.");
        }

        const toastId = toast.loading('Updating password...');

        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await apiClient.put(
                '/auth/change-password',
                { oldPassword, newPassword },
                config
            );
            toast.success(response.data.message, { id: toastId });
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setIsPasswordOpen(false);
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || 'An error occurred. Please try again.';
            toast.error(errorMessage, { id: toastId });
        }
    };

    const handleThemeUpdate = async (themeName: string) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await apiClient.put('/profile/theme', { theme: themeName }, config);
            updateUser(response.data); // Update user in context with new theme
            toast.success("Theme preference saved!");
        } catch (err) {
            toast.error("Could not save theme preference.");
        }
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h1" gutterBottom>My Profile</Typography>

            <Stack spacing={4}>
                {/* User Details Card */}
                <Card>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h3" gutterBottom>Account Information</Typography>
                        <Stack spacing={2} mt={2}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Typography sx={{ width: '120px', color: 'text.secondary' }}>Email:</Typography>
                                <Typography sx={{ fontWeight: 'bold' }}>{user.email}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Typography sx={{ width: '120px', color: 'text.secondary' }}>Role:</Typography>
                                <Typography sx={{ fontWeight: 'bold' }}>{user.role}</Typography>
                            </Box>
                        </Stack>
                    </CardContent>
                </Card>

                {/* --- Theme Selector Card --- */}
                <Card>
                    <CardContent sx={{ p: 3 }}>
                        <ThemeSelector onThemeChange={handleThemeUpdate} />
                    </CardContent>
                </Card>

                {/* --- Collapsible Change Password Card --- */}
                <Card>
                    <CardContent sx={{ p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h3">Change Password</Typography>
                            <Button onClick={() => setIsPasswordOpen(!isPasswordOpen)}>
                                {isPasswordOpen ? 'Cancel' : 'Change'}
                            </Button>
                        </Box>
                        <Collapse in={isPasswordOpen}>
                            <Box component="form" onSubmit={handleChangePassword} sx={{ mt: 2, borderTop: '1px solid #333', pt: 3 }}>
                                <Stack spacing={2}>
                                    <TextField
                                        label="Old Password"
                                        type="password"
                                        value={oldPassword}
                                        onChange={(e) => setOldPassword(e.target.value)}
                                        required
                                    />
                                    <TextField
                                        label="New Password"
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                    />
                                    <TextField
                                        label="Confirm New Password"
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                    <Box>
                                        <Button type="submit" variant="contained">
                                            Update Password
                                        </Button>
                                    </Box>
                                </Stack>
                            </Box>
                        </Collapse>
                    </CardContent>
                </Card>
            </Stack>
        </Container>
    );
}

export default ProfilePage;