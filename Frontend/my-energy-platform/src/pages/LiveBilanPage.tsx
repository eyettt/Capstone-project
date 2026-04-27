import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { CSVLink } from 'react-csv';
import { useAuth } from '../context/AuthContext';

// --- MUI Imports ---
import {
    Box, Typography, Card, CardContent, Button, Select, MenuItem,
    FormControl, InputLabel, Stack, Container, CircularProgress, Alert,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import TimeRangeSelector from '../components/TimeRangeSelector';

// --- Interfaces ---
interface BilanResult {
    machine_name: string;
    peak_kVA?: number;
    avg_power_factor?: number;
    total_kWh?: number;
    total_cost_dnt?: number;
}

interface Machine {
    machineId: string;
    displayName: string;
}

// --- Main Component ---
function LiveBilanPage() {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [selectedMachine, setSelectedMachine] = useState<string>('');
    const [timeRange, setTimeRange] = useState<any>('7d');
    const [timeRangeHistory, setTimeRangeHistory] = useState<any[]>(['7d']);
    
    const [results, setResults] = useState<BilanResult[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const { token } = useAuth();

    useEffect(() => {
        const fetchMachines = async () => {
            if (!token) return;
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const response = await apiClient.get('/machines', config);
                const machineList: Machine[] = response.data;
                if (machineList.length > 0) {
                    setMachines(machineList);
                    setSelectedMachine(machineList[0].machineId);
                }
            } catch (error) {
                console.error("Failed to fetch machine list:", error);
            }
        };
        fetchMachines();
    }, [token]);

    const handleTimeRangeChange = (newRange: any) => {
        setTimeRange(newRange);
        if (typeof newRange === 'object') {
            setTimeRangeHistory(prevHistory => {
                const newRangeString = JSON.stringify(newRange);
                const filteredHistory = prevHistory.filter(r => JSON.stringify(r) !== newRangeString);
                return [newRange, ...filteredHistory].slice(0, 3);
            });
        }
    };

    const getTimeRangeISO = (range: any): { startTime: string; endTime: string } => {
        if (typeof range === 'object' && range.from && range.to) {
            return { 
                startTime: new Date(range.from).toISOString(), 
                endTime: new Date(range.to).toISOString() 
            };
        }
        
        const now = Date.now();
        let from = now;
        const match = String(range).match(/(\d+)(\w)/);
        
        if (match) {
            const value = parseInt(match[1]);
            const unit = match[2];
            if (unit === 'h') from -= value * 60 * 60 * 1000;
            if (unit === 'd') from -= value * 24 * 60 * 60 * 1000;
        }
        
        return { 
            startTime: new Date(from).toISOString(), 
            endTime: new Date(now).toISOString() 
        };
    };

    const handleAnalyze = async (analyzeAll = false) => {
        if (!token) {
            setError('Authentication token is missing. Please log in again.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setResults(null);
        
        const { startTime, endTime } = getTimeRangeISO(timeRange);
        const payload = {
            machineName: analyzeAll ? 'all' : selectedMachine,
            startTime,
            endTime,
        };
        
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await apiClient.post('/live-bilan', payload, config);
            setResults(Array.isArray(response.data) ? response.data : [response.data]);
        } catch (err) {
            setError('Failed to analyze data. Please check the backend server.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const getCsvData = () => {
        if (!results) return [];
        const headers = ["Machine Name", "Peak Power (kVA)", "Avg Power Factor", "Total Consumption (kWh)", "Total Cost (DNT)"];
        const data = results.map(r => [
            r.machine_name,
            r.peak_kVA?.toFixed(2) ?? 'N/A',
            r.avg_power_factor?.toFixed(2) ?? 'N/A',
            r.total_kWh?.toFixed(2) ?? 'N/A',
            r.total_cost_dnt?.toFixed(2) ?? 'N/A',
        ]);
        return [headers, ...data];
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Stack spacing={4}>
                <Box>
                    <Typography variant="h1" gutterBottom>Live Bilan Analyzer ⚡️</Typography>
                    <Typography color="text.secondary">
                        Analyze the real-world performance of machines over a selected time period.
                    </Typography>
                </Box>

                <Card>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>Analysis Period</Typography>
                        <TimeRangeSelector 
                            currentTimeRange={timeRange} 
                            onTimeRangeChange={handleTimeRangeChange} 
                            onRefresh={() => handleAnalyze(!!(results && results.length > 1))}
                            history={timeRangeHistory}
                            isLive={false}
                            // ✅ The onBackToLive prop has been completely removed
                        />
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>Select Machines</Typography>
                        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                            <FormControl size="small" sx={{ minWidth: 200 }}>
                                <InputLabel>Machine</InputLabel>
                                <Select
                                    value={selectedMachine}
                                    label="Machine"
                                    onChange={(e) => setSelectedMachine(e.target.value)}
                                >
                                    {machines.map(m => (
                                        <MenuItem key={m.machineId} value={m.machineId}>
                                            {m.displayName || m.machineId}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <Button variant="outlined" onClick={() => handleAnalyze(false)} disabled={isLoading || !selectedMachine}>
                                Analyze Selected
                            </Button>
                            <Button variant="contained" onClick={() => handleAnalyze(true)} disabled={isLoading}>
                                {isLoading ? 'Analyzing...' : 'Analyze All Machines'}
                            </Button>
                        </Stack>
                    </CardContent>
                </Card>

                {(isLoading || error || results) && (
                    <Card>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h3" gutterBottom>Analysis Results</Typography>
                                {results && results.length > 0 && (
                                    <CSVLink data={getCsvData()} filename={"live_bilan_analysis.csv"}>
                                        <Button variant="outlined" size="small">Download CSV</Button>
                                    </CSVLink>
                                )}
                            </Box>
                            
                            {isLoading && (
                                <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                                    <CircularProgress />
                                </Box>
                            )}
                            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                            
                            {results && results.length > 0 && (
                                <TableContainer component={Paper} sx={{ mt: 2 }}>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Machine Name</TableCell>
                                                <TableCell align="right">Peak Power (kVA)</TableCell>
                                                <TableCell align="right">Avg. Power Factor</TableCell>
                                                <TableCell align="right">Total Consumption (kWh)</TableCell>
                                                <TableCell align="right">Total Cost (DNT)</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {results.map((r) => (
                                                <TableRow key={r.machine_name}>
                                                    <TableCell component="th" scope="row">{r.machine_name}</TableCell>
                                                    <TableCell align="right">{r.peak_kVA?.toFixed(2) ?? 'N/A'}</TableCell>
                                                    <TableCell align="right">{r.avg_power_factor?.toFixed(2) ?? 'N/A'}</TableCell>
                                                    <TableCell align="right">{r.total_kWh?.toFixed(2) ?? 'N/A'}</TableCell>
                                                    <TableCell align="right">{r.total_cost_dnt?.toFixed(2) ?? 'N/A'}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </CardContent>
                    </Card>
                )}
            </Stack>
        </Container>
    );
}

export default LiveBilanPage;