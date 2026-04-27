import { useState, useEffect, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';

// --- MUI Imports ---
import {
    Box, Card, CardContent, Typography, TextField, Button, Select, MenuItem,
    FormControl, InputLabel, Stack, Container, List, ListItem, ListItemText, Divider, Alert
} from '@mui/material';

// --- Interfaces ---
interface Machine {
    _id: string;
    machineId: string;
    displayName: string;
}

interface User {
    _id: string;
    email: string;
    role: 'Admin' | 'Operator' | 'Viewer';
}

// --- Main Component ---
function SettingsPage() {
    // --- States ---
    const [machines, setMachines] = useState<Machine[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const { token, user: loggedInUser } = useAuth();

    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserPassword, setNewUserPassword] = useState('');
    const [newUserRole, setNewUserRole] = useState<'Operator' | 'Viewer'>('Viewer');

    // --- Data Fetching ---
    useEffect(() => {
        const fetchData = async () => {
            if (!token) return;
            setIsLoading(true);
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const [machinesResponse, usersResponse] = await Promise.all([
                    apiClient.get('machines', config),
                    apiClient.get('users', config)
                ]);

                const formattedMachines = machinesResponse.data.map((m: Machine) => ({
                    ...m,
                    displayName: m.displayName || m.machineId
                }));
                setMachines(formattedMachines);
                setUsers(usersResponse.data);

            } catch (err) {
                setError('Failed to load settings data. Only Admins can view this page.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [token]);

    // --- Machine Handlers ---
    const handleAliasChange = (index: number, newDisplayName: string) => {
        const updatedMachines = [...machines];
        updatedMachines[index].displayName = newDisplayName;
        setMachines(updatedMachines);
    };

    const handleSaveMachine = async (machineId: string, displayName: string) => {
        const toastId = toast.loading('Saving machine...');
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await apiClient.put(`/machines/${machineId}`, { displayName }, config);
            toast.success(`Saved '${displayName}' successfully!`, { id: toastId });
        } catch (err) {
            toast.error('Failed to save machine alias.', { id: toastId });
        }
    };

    // --- User Handlers ---
    const handleCreateUser = async (e: FormEvent) => {
        e.preventDefault();
        if (!newUserEmail || !newUserPassword) {
            return toast.error('Please provide both an email and a password.');
        }
        const toastId = toast.loading('Creating user...');
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await apiClient.post('/users', {
                email: newUserEmail,
                password: newUserPassword,
                role: newUserRole
            }, config);
            setUsers([...users, response.data]);
            setNewUserEmail('');
            setNewUserPassword('');
            toast.success('User created successfully!', { id: toastId });
        } catch (err) {
            toast.error('Failed to create user. The email might already be in use.', { id: toastId });
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            const toastId = toast.loading('Deleting user...');
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                await apiClient.delete(`/users/${userId}`, config);
                setUsers(users.filter(user => user._id !== userId));
                toast.success('User deleted successfully.', { id: toastId });
            } catch (err) {
                toast.error('Failed to delete user.', { id: toastId });
            }
        }
    };
    
    const handleChangeRole = async (user: User) => {
        const newRole = prompt(`Enter new role for ${user.email} (Operator or Viewer):`, user.role);
        if (newRole && (newRole === 'Operator' || newRole === 'Viewer')) {
            const toastId = toast.loading('Updating role...');
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                await apiClient.put(`/users/${user._id}`, { role: newRole }, config);
                setUsers(users.map(u => (u._id === user._id ? { ...u, role: newRole as User['role'] } : u)));
                toast.success('User role updated successfully!', { id: toastId });
            } catch (err) {
                toast.error('Failed to update user role.', { id: toastId });
            }
        } else if (newRole) {
            toast.error('Invalid role. Please enter either "Operator" or "Viewer".');
        }
    };

    const handleSetPassword = async (user: User) => {
        const newPassword = prompt(`Enter a new temporary password for ${user.email}:`);
        if (newPassword && newPassword.length >= 6) {
            const toastId = toast.loading('Setting new password...');
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                await apiClient.put(`/users/${user._id}/set-password`, { password: newPassword }, config);
                toast.success(`Password for ${user.email} has been updated.`, { id: toastId });
            } catch (err) {
                toast.error('Failed to set new password.', { id: toastId });
            }
        } else if (newPassword) {
            toast.error('Password must be at least 6 characters long.');
        }
    };

    // --- Render Logic ---
    if (isLoading) return <Container sx={{ mt: 4 }}><Typography>Loading settings...</Typography></Container>;

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Stack spacing={4}>
                <Box>
                    <Typography variant="h1" gutterBottom>Admin Settings</Typography>
                    <Typography color="text.secondary">
                        As an Admin, you can manage themes, machine settings, and user accounts for your organization.
                    </Typography>
                </Box>
                {error && <Alert severity="error">{error}</Alert>}

                <Card>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h3" gutterBottom>Machine Settings</Typography>
                        <Stack spacing={2} mt={2}>
                            {machines.map((machine, index) => (
                                <Stack key={machine.machineId} direction="row" spacing={2} alignItems="center">
                                    <TextField label="Machine ID" value={machine.machineId} InputProps={{ readOnly: true }} variant="filled" size="small" sx={{ flexGrow: 1 }} />
                                    <TextField label="Display Name" value={machine.displayName} onChange={(e) => handleAliasChange(index, e.target.value)} size="small" sx={{ flexGrow: 2 }} />
                                    <Button variant="contained" onClick={() => handleSaveMachine(machine.machineId, machine.displayName)}>Save</Button>
                                </Stack>
                            ))}
                        </Stack>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h3" gutterBottom>User Management</Typography>
                        <Box component="form" onSubmit={handleCreateUser} sx={{ mt: 2, mb: 3 }}>
                            <Typography variant="h6" gutterBottom>Create New User</Typography>
                            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                                <TextField label="Email Address" type="email" size="small" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} required />
                                <TextField label="Password" type="password" size="small" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} required />
                                <FormControl size="small" sx={{ minWidth: 120 }}>
                                    <InputLabel>Role</InputLabel>
                                    <Select value={newUserRole} label="Role" onChange={(e) => setNewUserRole(e.target.value as 'Operator' | 'Viewer')}>
                                        <MenuItem value="Viewer">Viewer</MenuItem>
                                        <MenuItem value="Operator">Operator</MenuItem>
                                    </Select>
                                </FormControl>
                                <Button type="submit" variant="contained">Create User</Button>
                            </Stack>
                        </Box>
                        <Divider />
                        <List sx={{ mt: 2 }}>
                            {users.map((user) => (
                                <ListItem key={user._id} divider secondaryAction={user._id !== loggedInUser?._id ? (
                                    <Stack direction="row" spacing={1}>
                                        <Button size="small" onClick={() => handleChangeRole(user)}>Change Role</Button>
                                        <Button size="small" onClick={() => handleSetPassword(user)}>Set Temp Password</Button>
                                        <Button size="small" color="error" onClick={() => handleDeleteUser(user._id)}>Delete</Button>
                                    </Stack>
                                ) : null}>
                                    <ListItemText primary={user.email} secondary={user.role} />
                                </ListItem>
                            ))}
                        </List>
                    </CardContent>
                </Card>
            </Stack>
        </Container>
    );
}

export default SettingsPage;