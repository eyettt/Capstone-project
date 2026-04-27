import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import TimeRangeSelector from '../components/TimeRangeSelector';
import CollapsibleSection from '../components/CollapsibleSection';
import { useAuth } from '../context/AuthContext';
import { MenuItem, TextField, Box } from '@mui/material';

interface Machine {
    machineId: string;
    displayName: string;
}

const GrafanaDashboardPanel: React.FC<{ panelUrl: string; height?: string }> = ({ panelUrl, height = '240px' }) => (
  <iframe src={panelUrl} width="100%" height={height} frameBorder="0" style={{ borderRadius: '12px' }}></iframe>
);

const getTimeRangeParams = (range: any): { from: number; to: number } => {
  if (typeof range === 'object' && range.from && range.to) {
    return { from: new Date(range.from).getTime(), to: new Date(range.to).getTime() };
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
  return { from, to: now };
};

const getBaseUrl = () => {
  if (process.env.REACT_APP_GRAFANA_BASE_URL) {
    return process.env.REACT_APP_GRAFANA_BASE_URL;
  }
  
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:3000';
  }
  
  return `${window.location.protocol}//${window.location.host}`;
};

function DashboardPage() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [selectedMachine, setSelectedMachine] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { token, user } = useAuth(); // Added user to get orgId
  
  const [timeRange, setTimeRange] = useState<any>('6h');
  const [timeRangeHistory, setTimeRangeHistory] = useState<any[]>([]);
  const [isLive, setIsLive] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const GRAFANA_BASE_URL = getBaseUrl();

  // Log user orgId for debugging
  useEffect(() => {
    console.log("User orgId:", user?.orgId);
  }, [user]);

  useEffect(() => {
    const fetchMachines = async () => {
      if (!token) {
          console.log("No token found, skipping fetch.");
          return;
      }
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await apiClient.get('/machines', config);
        
        const machineList: Machine[] = response.data;
        
        if (machineList && machineList.length > 0) {
          setMachines(machineList);
          setSelectedMachine(machineList[0].machineId);
          setTimeRangeHistory(['6h']);
        }
      } catch (error) {
        console.error("Failed to fetch machine list:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMachines();
  }, [token]);

  const handleTimeRangeChange = (newRange: any) => {
    setTimeRange(newRange);
    if (typeof newRange === 'object') {
      setIsLive(false);
      setTimeRangeHistory(prevHistory => {
        const newRangeString = JSON.stringify(newRange);
        const filteredHistory = prevHistory.filter(r => JSON.stringify(r) !== newRangeString);
        return [newRange, ...filteredHistory].slice(0, 3);
      });
    } else {
        setIsLive(true);
    }
  };

  const dashboardSegment = 'd-solo/831e6c46-d2f4-439f-87a9-99c1bef4ff30/a325702'; 
  const timeParams = getTimeRangeParams(timeRange);
  const timeUrlPart = `&from=${timeParams.from}&to=${timeParams.to}`;
  const refreshUrlPart = isLive ? '&refresh=5s' : '';
  const kioskMode = '&kiosk';
  const refreshParam = `&refreshKey=${refreshKey}`;
  
  // Updated to include orgId parameter with correct case: var-orgID
  const orgId = user?.orgId || '';
  const finalUrlParams = `${timeUrlPart}${refreshUrlPart}${kioskMode}${refreshParam}&var-machine=${selectedMachine}&var-orgID=${orgId}`;

  // Updated all panel URLs to use finalUrlParams
  const panelUrls = {
    phaseVoltage: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=5${finalUrlParams}`,
    phaseCurrent: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=6${finalUrlParams}`,
    powerFactor: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=4${finalUrlParams}`,
    energyToday: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=3${finalUrlParams}`,
    activePower: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=2${finalUrlParams}`,
    phaseAngle: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=8${finalUrlParams}`,
    frequency: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=7${finalUrlParams}`,
    harmonicPower: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=9${finalUrlParams}`,
    costToday: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=18${finalUrlParams}`,
    machineRuntime: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=20${finalUrlParams}`,
    dailyConsumption: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=13${finalUrlParams}`,
    loadProfile: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=14${finalUrlParams}`,
    energyFlow: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=21${finalUrlParams}`,
  };

  if (isLoading) {
    return <div className="page-container">Loading machine data...</div>;
  }
  
  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Machine Details 📈</h1>
      </div>
      
      <TimeRangeSelector 
        currentTimeRange={timeRange} 
        onTimeRangeChange={handleTimeRangeChange}
        onRefresh={() => setRefreshKey(prev => prev + 1)}
        history={timeRangeHistory}
        isLive={isLive}
        onBackToLive={() => {
            handleTimeRangeChange('6h');
        }}
      />
      
      <Box 
        sx={{ 
          padding: '16px', 
          marginBottom: 4, 
          marginTop: 2,
          backgroundColor: '#1b1b1bff',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '0px'
        }}
      >
        <TextField
            select
            label="Select Machine"
            value={selectedMachine}
            onChange={(e) => setSelectedMachine(e.target.value)}
            sx={{ 
              minWidth: 200,
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.23)',
                  borderRadius: '0px'
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1976d2',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'rgba(255, 255, 255, 0.7)',
              },
              '& .MuiInputBase-input': {
                color: 'rgba(255, 255, 255, 0.87)',
              },
            }}
            size="small"
        >
            {machines.map(machine => (
                <MenuItem key={machine.machineId} value={machine.machineId}>
                    {machine.displayName || machine.machineId}
                </MenuItem>
            ))}
        </TextField>
      </Box>
      
      {selectedMachine ? (
        <>
          <CollapsibleSection title="Real-Time System Overview">
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <h3>Phase Voltage Balance</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.phaseVoltage} height="300px" />
              </Box>
              <Box>
                <h3>Phase Current Balance</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.phaseCurrent} height="300px" />
              </Box>
            </Box>
            
            <Box sx={{ mt: 2 }}>
              <h3>Total Power Factor</h3>
              <GrafanaDashboardPanel panelUrl={panelUrls.powerFactor} height="200px" />
            </Box>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 2 }}>
              <Box>
                <h3>Energy Today</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.energyToday} height="250px" />
              </Box>
              <Box>
                <h3>Total Active Power (kW)</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.activePower} height="250px" />
              </Box>
            </Box>
          </CollapsibleSection>

          <CollapsibleSection title="Power Quality Analysis">
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <h3>Frequency per Phase</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.frequency} height="250px" />
              </Box>
              <Box>
                <h3>Total Harmonic Power</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.harmonicPower} height="250px" />
              </Box>
            </Box>
            
            <Box sx={{ mt: 2 }}>
              <h3>Phase Angle</h3>
              <GrafanaDashboardPanel panelUrl={panelUrls.phaseAngle} height="300px" />
            </Box>
          </CollapsibleSection>

          <CollapsibleSection title="Operational Insights">
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <h3>Machine Runtime</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.machineRuntime} height="250px" />
              </Box>
              <Box>
                <h3>Cost Today</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.costToday} height="250px" />
              </Box>
            </Box>
          </CollapsibleSection>
          
          <CollapsibleSection title="Energy Consumption">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <h3>Daily Energy Consumption</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.dailyConsumption} height="300px" />
              </Box>
              <Box>
                <h3>Load Profile Heatmap</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.loadProfile} height="300px" />
              </Box>
              <Box>
                <h3>Energy Flow</h3>
                <GrafanaDashboardPanel panelUrl={panelUrls.energyFlow} height="300px" />
              </Box>
            </Box>
          </CollapsibleSection>
        </>
      ) : (
        <p>No machines found or data is loading.</p>
      )}
    </div>
  );
}

export default DashboardPage;