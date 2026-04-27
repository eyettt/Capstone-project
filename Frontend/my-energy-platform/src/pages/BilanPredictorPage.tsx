import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import apiClient from '../api/apiClient';
import { CSVLink } from 'react-csv';

// Material-UI components and icons
import {
    Box, Card, CardContent, Typography, TextField, Button, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Paper, Tooltip,
    IconButton, CircularProgress, Alert, Container, Stack
} from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import DownloadIcon from '@mui/icons-material/Download';

// Interfaces for the component
interface Equipment {
  description: string;
  quantity: number;
  powerW: number;
  powerFactor: number;
}

interface BilanResults {
  totalActivePowerW: number;
  totalReactivePowerVAR: number;
  totalApparentPowerVA: number;
  designApparentPowerVA: number;
}


function BilanPredictorPage() {
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([
    { description: 'Workshop Lighting', quantity: 20, powerW: 100, powerFactor: 0.90 },
    { description: 'Lathe Motor', quantity: 1, powerW: 10000, powerFactor: 0.80 },
  ]);

  const [newDescription, setNewDescription] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newPowerW, setNewPowerW] = useState('');
  const [newPowerFactor, setNewPowerFactor] = useState('');

  const [ku, setKu] = useState(0.8);
  const [ks, setKs] = useState(0.7);
  const [kr, setKr] = useState(1.2);

  const [results, setResults] = useState<BilanResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editedItem, setEditedItem] = useState<Equipment | null>(null);

  useEffect(() => {
    const fetchBilanResults = async () => {
      if (equipmentList.length === 0) {
        setResults(null);
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const payload = { equipmentList, coefficients: { ku, ks, kr } };
        const response = await apiClient.post(`/bilan/predict`, payload);
        setResults(response.data);
      } catch (err) {
        setError('Failed to fetch calculation results. Is the backend server running?');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBilanResults();
  }, [equipmentList, ku, ks, kr]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const newItem: Equipment = {
      description: newDescription,
      quantity: Number(newQuantity),
      powerW: Number(newPowerW),
      powerFactor: Number(newPowerFactor),
    };
    setEquipmentList([...equipmentList, newItem]);
    setNewDescription('');
    setNewQuantity('');
    setNewPowerW('');
    setNewPowerFactor('');
  };

  const handleDelete = (indexToDelete: number) => {
    setEquipmentList(equipmentList.filter((_, index) => index !== indexToDelete));
  };

  const handleEdit = (item: Equipment, index: number) => {
    setEditIndex(index);
    setEditedItem({ ...item });
  };
  
  const handleEditChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (editedItem) {
        const { name, value } = e.target;
        const isNumericField = name === 'quantity' || name === 'powerW' || name === 'powerFactor';
        setEditedItem({ 
            ...editedItem, 
            [name]: isNumericField ? Number(value) : value 
        });
    }
  };

  const handleUpdate = () => {
    if (editIndex !== null && editedItem) {
      const updatedList = [...equipmentList];
      updatedList[editIndex] = editedItem;
      setEquipmentList(updatedList);
      setEditIndex(null);
      setEditedItem(null);
    }
  };

  const prepareCsvData = () => {
    if (!results) return [];
    const headers = ["Description", "Quantity", "Unit Power (W)", "Power Factor"];
    const equipmentData = equipmentList.map(item => [item.description, item.quantity, item.powerW, item.powerFactor.toFixed(2)]);
    const summaryData = [
      [],
      ["Summary", "Value", "Unit"],
      ["Total Active Power (P)", (results.totalActivePowerW / 1000).toFixed(2), "kW"],
      ["Total Reactive Power (Q)", (results.totalReactivePowerVAR / 1000).toFixed(2), "kVAR"],
      ["Total Apparent Power (S)", (results.totalApparentPowerVA / 1000).toFixed(2), "kVA"],
      ["Required Subscribed Power", (results.designApparentPowerVA / 1000).toFixed(2), "kVA"]
    ];
    return [headers, ...equipmentData, ...summaryData];
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Stack spacing={4}>
        <Box>
          <Typography variant="h1" gutterBottom>
            Bilan de Puissance Predictor ⚡️
          </Typography>
        </Box>
        
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h3" gutterBottom>Equipment List</Typography>
            <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table className="results-table">
                    <TableHead>
                        <TableRow>
                            <TableCell>Description</TableCell>
                            <TableCell align="right">Quantity</TableCell>
                            <TableCell align="right">Unit Power (W)</TableCell>
                            <TableCell align="right">Power Factor (cos φ)</TableCell>
                            <TableCell align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {equipmentList.map((item, index) => (
                        <TableRow key={index}>
                            {editIndex === index && editedItem ? (
                            <>
                                <TableCell><TextField name="description" value={editedItem.description} onChange={handleEditChange} size="small" fullWidth /></TableCell>
                                <TableCell><TextField name="quantity" type="number" value={editedItem.quantity} onChange={handleEditChange} size="small" /></TableCell>
                                <TableCell><TextField name="powerW" type="number" value={editedItem.powerW} onChange={handleEditChange} size="small" /></TableCell>
                                <TableCell><TextField name="powerFactor" type="number" value={editedItem.powerFactor} onChange={handleEditChange} size="small" inputProps={{ step: "0.01" }} /></TableCell>
                                <TableCell align="center">
                                    <Tooltip title="Save"><IconButton color="success" onClick={handleUpdate}><SaveIcon /></IconButton></Tooltip>
                                    <Tooltip title="Cancel"><IconButton color="secondary" onClick={() => setEditIndex(null)}><CancelIcon /></IconButton></Tooltip>
                                </TableCell>
                            </>
                            ) : (
                            <>
                                <TableCell>{item.description}</TableCell>
                                <TableCell align="right">{item.quantity}</TableCell>
                                <TableCell align="right">{item.powerW}</TableCell>
                                <TableCell align="right">{item.powerFactor.toFixed(2)}</TableCell>
                                <TableCell align="center">
                                    <Stack direction="row" spacing={1} justifyContent="center">
                                        <Button size="small" variant="outlined" onClick={() => handleEdit(item, index)}>Edit</Button>
                                        <Button size="small" variant="outlined" color="error" onClick={() => handleDelete(index)}>Delete</Button>
                                    </Stack>
                                </TableCell>
                            </>
                            )}
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box component="form" onSubmit={handleSubmit} sx={{ p: 2, border: '1px solid #333', borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom>Add New Equipment</Typography>
              <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                <TextField label="Description" size="small" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} required />
                <TextField label="Quantity" type="number" size="small" value={newQuantity} onChange={(e) => setNewQuantity(e.target.value)} required />
                <TextField label="Power (W)" type="number" size="small" value={newPowerW} onChange={(e) => setNewPowerW(e.target.value)} required />
                <TextField label="Power Factor" type="number" size="small" value={newPowerFactor} onChange={(e) => setNewPowerFactor(e.target.value)} required inputProps={{ step: "0.01", min: "0", max: "1" }}/>
                <Button type="submit" variant="contained" startIcon={<AddCircleIcon />}>Add</Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
            <Box sx={{ width: { xs: '100%', md: '60%' } }}>
                <Card sx={{ height: '100%' }}>
                    <CardContent>
                        <Typography variant="h3" gutterBottom>Corrective Coefficients</Typography>
                        <Stack direction="row" spacing={2} mt={2}>
                            <TextField label="Utilization (Ku)" type="number" fullWidth value={ku} onChange={e => setKu(Number(e.target.value))} inputProps={{ step: "0.1" }} />
                            <TextField label="Simultaneity (Ks)" type="number" fullWidth value={ks} onChange={e => setKs(Number(e.target.value))} inputProps={{ step: "0.1" }} />
                            <TextField label="Reserve (Kr)" type="number" fullWidth value={kr} onChange={e => setKr(Number(e.target.value))} inputProps={{ step: "0.1" }} />
                        </Stack>
                    </CardContent>
                </Card>
            </Box>
            <Box sx={{ width: { xs: '100%', md: '40%' } }}>
                <Card sx={{ height: '100%' }}>
                    <CardContent>
                        <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <Typography variant="h3" gutterBottom>Calculation Results</Typography>
                            {results && <CSVLink data={prepareCsvData()} filename={"bilan_de_puissance.csv"}><Button variant="outlined" size="small" startIcon={<DownloadIcon />}>CSV</Button></CSVLink>}
                        </Box>

                        {isLoading && <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>}
                        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

                        {results && !isLoading && !error && (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                                <Paper sx={{p:2, flexBasis: 'calc(50% - 8px)', flexGrow: 1}}><Typography color="text.secondary" variant="body2">Active Power (P)</Typography><Typography variant="h6">{(results.totalActivePowerW / 1000).toFixed(2)} kW</Typography></Paper>
                                <Paper sx={{p:2, flexBasis: 'calc(50% - 8px)', flexGrow: 1}}><Typography color="text.secondary" variant="body2">Reactive Power (Q)</Typography><Typography variant="h6">{(results.totalReactivePowerVAR / 1000).toFixed(2)} kVAR</Typography></Paper>
                                <Paper sx={{p:2, flexBasis: 'calc(50% - 8px)', flexGrow: 1}}><Typography color="text.secondary" variant="body2">Apparent Power (S)</Typography><Typography variant="h6">{(results.totalApparentPowerVA / 1000).toFixed(2)} kVA</Typography></Paper>
                                <Paper sx={{p:2, flexBasis: 'calc(50% - 8px)', flexGrow: 1, bgcolor: 'primary.main', color: 'primary.contrastText'}}><Typography variant="body2">Required Power</Typography><Typography variant="h6">{(results.designApparentPowerVA / 1000).toFixed(2)} kVA</Typography></Paper>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            </Box>
        </Box>
      </Stack>
    </Container>
  );
}

export default BilanPredictorPage;