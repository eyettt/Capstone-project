import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';

// --- MUI Imports ---
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField,
    List, ListItem, ListItemText, IconButton, Stack, CircularProgress,
    Box,
    Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

// --- Interfaces ---
interface ManageMachinesModalProps {
    open: boolean;
    onClose: () => void;
    orgId: string | null;
    orgName: string;
}

// --- Main Component ---
function ManageMachinesModal({ open, onClose, orgId, orgName }: ManageMachinesModalProps) {
    const [machines, setMachines] = useState<string[]>([]);
    const [newMachineId, setNewMachineId] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (open && orgId) {
            setIsLoading(true);
            const fetchMachines = async () => {
                try {
                    const response = await apiClient.get(`/superadmin/organizations/${orgId}`);
                    setMachines(response.data.machines || []);
                } catch (err) {
                    toast.error('Failed to load machine list.');
                } finally {
                    setIsLoading(false);
                }
            };
            fetchMachines();
        }
    }, [open, orgId]);

    const handleAddMachine = () => {
        if (newMachineId && !machines.includes(newMachineId)) {
            setMachines([...machines, newMachineId]);
            setNewMachineId('');
        }
    };

    const handleRemoveMachine = (machineIdToRemove: string) => {
        setMachines(machines.filter(id => id !== machineIdToRemove));
    };

    const handleSaveChanges = async () => {
        if (!orgId) return;
        const toastId = toast.loading('Saving changes...');
        try {
            await apiClient.put(`/superadmin/organizations/${orgId}/machines`, { machines });
            toast.success('Machine list updated successfully!', { id: toastId });
            onClose();
        } catch (err) {
            toast.error('Failed to save changes.', { id: toastId });
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Manage Machines for "{orgName}"</DialogTitle>
            <DialogContent>
                {isLoading ? (
                    <CircularProgress sx={{ display: 'block', margin: '2rem auto' }} />
                ) : (
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <Box>
                            <Typography variant="h6">Add New Machine</Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                <TextField
                                    label="New Machine ID"
                                    size="small"
                                    value={newMachineId}
                                    onChange={(e) => setNewMachineId(e.target.value)}
                                    fullWidth
                                />
                                <Button variant="contained" onClick={handleAddMachine}>Add</Button>
                            </Stack>
                        </Box>
                        <Box>
                             <Typography variant="h6">Assigned Machines ({machines.length})</Typography>
                             <List dense>
                                {machines.map(machineId => (
                                    <ListItem
                                        key={machineId}
                                        secondaryAction={
                                            <IconButton edge="end" aria-label="delete" onClick={() => handleRemoveMachine(machineId)}>
                                                <DeleteIcon />
                                            </IconButton>
                                        }
                                    >
                                        <ListItemText primary={machineId} />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    </Stack>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={handleSaveChanges}>Save Changes</Button>
            </DialogActions>
        </Dialog>
    );
}

export default ManageMachinesModal;