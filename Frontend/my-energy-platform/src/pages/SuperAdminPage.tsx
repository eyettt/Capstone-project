import { useState, useEffect, type FormEvent } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import ManageMachinesModal from '../components/ManageMachinesModal';
import { CSVLink } from 'react-csv';

// --- MUI Imports ---
import {
    Box, Typography, Card, CardContent, Button, TextField,
    Stack, Container, List, ListItem, ListItemText, Alert, IconButton
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import IosShareIcon from '@mui/icons-material/IosShare';

// --- Interfaces ---
interface Organization {
    _id: string;
    name: string;
    machines: string[];
}

// --- Main Component ---
function SuperAdminPage() {
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [orgName, setOrgName] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingOrg, setEditingOrg] = useState<Organization | null>(null);

    const fetchOrgs = async () => {
        try {
            const response = await apiClient.get('/superadmin/organizations');
            setOrganizations(response.data);
        } catch (err) {
            setError('Failed to load organizations.');
            toast.error('Failed to refresh organization list.');
        }
    };

    useEffect(() => {
        setIsLoading(true);
        fetchOrgs().finally(() => setIsLoading(false));
    }, []);

    const handleCreateOrg = async (e: FormEvent) => {
        e.preventDefault();
        const toastId = toast.loading('Creating organization...');
        try {
            const response = await apiClient.post('/superadmin/organizations', {
                orgName,
                adminEmail,
                adminPassword
            });
            setOrganizations([...organizations, response.data.organization]);
            setOrgName('');
            setAdminEmail('');
            setAdminPassword('');
            toast.success('Organization created successfully!', { id: toastId });
        } catch (err) {
            toast.error('Failed to create organization.', { id: toastId });
        }
    };

    const handleManageMachines = (org: Organization) => {
        setEditingOrg(org);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingOrg(null);
        fetchOrgs();
    };

    const handleDeleteOrg = (orgId: string) => {
        toast.error(`Delete functionality for ${orgId} is not yet implemented.`);
    };

    const prepareCsvData = (org: Organization) => {
        const headers = ["id_type", "id_value"];
        const data = [
            ["organization_id", org._id],
            ...org.machines.map((machineId, index) => [`machine_id_${index + 1}`, machineId])
        ];
        return [headers, ...data];
    };

    if (isLoading) return <Container sx={{ mt: 4 }}><Typography>Loading organizations...</Typography></Container>;

    return (
        <>
            <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
                <Stack spacing={4}>
                    <Box>
                        <Typography variant="h1" gutterBottom>Super Admin Panel</Typography>
                        <Typography color="text.secondary">
                            Manage all client organizations on the platform.
                        </Typography>
                    </Box>
                    {error && <Alert severity="error">{error}</Alert>}

                    <Card>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h3" gutterBottom>Create New Organization</Typography>
                            <Box component="form" onSubmit={handleCreateOrg} sx={{ mt: 2 }}>
                                <Stack spacing={2}>
                                    <TextField label="Organization Name" value={orgName} onChange={(e) => setOrgName(e.target.value)} required />
                                    <TextField label="First Admin's Email" type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} required />
                                    <TextField label="Admin's Temporary Password" type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} required />
                                    <Box><Button type="submit" variant="contained">Create Organization</Button></Box>
                                </Stack>
                            </Box>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h3" gutterBottom>All Organizations</Typography>
                            <List sx={{ mt: 2 }}>
                                {organizations.map((org) => (
                                    <ListItem key={org._id} divider secondaryAction={
                                        <Stack direction="row" spacing={1}>
                                            <Button size="small" startIcon={<EditIcon />} onClick={() => handleManageMachines(org)}>Manage Machines</Button>
                                            <CSVLink data={prepareCsvData(org)} filename={`${org.name}_ids.csv`} style={{ textDecoration: 'none' }}>
                                                <Button size="small" variant="outlined" startIcon={<IosShareIcon />}>Export IDs</Button>
                                            </CSVLink>
                                            <IconButton color="error" onClick={() => handleDeleteOrg(org._id)}><DeleteIcon /></IconButton>
                                        </Stack>
                                    }>
                                        <ListItemText primary={org.name} secondary={`ID: ${org._id} | Machines: ${org.machines.length}`} />
                                    </ListItem>
                                ))}
                            </List>
                        </CardContent>
                    </Card>
                </Stack>
            </Container>
            
            {editingOrg && (
                <ManageMachinesModal
                    open={isModalOpen}
                    onClose={handleCloseModal}
                    orgId={editingOrg._id}
                    orgName={editingOrg.name}
                />
            )}
        </>
    );
}

export default SuperAdminPage;