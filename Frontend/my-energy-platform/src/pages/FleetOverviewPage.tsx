import React, { useState } from 'react';
import CollapsibleSection from '../components/CollapsibleSection';
import TimeRangeSelector from '../components/TimeRangeSelector';
import { useAuth } from '../context/AuthContext';

const GrafanaDashboardPanel: React.FC<{ panelUrl: string; height?: string }> = ({ panelUrl, height = '300px' }) => (
  <iframe src={panelUrl} width="100%" height={height} frameBorder="0"></iframe>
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
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `${window.location.protocol}//${window.location.host}`;
  }
  
  if (process.env.REACT_APP_GRAFANA_BASE_URL) {
    return process.env.REACT_APP_GRAFANA_BASE_URL;
  }
  
  return 'http://localhost:3000';
};

function FleetOverviewPage() {
  const [timeRange, setTimeRange] = useState<any>('6h');
  const [timeRangeHistory, setTimeRangeHistory] = useState<any[]>([]);
  const [isLive, setIsLive] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const { user } = useAuth(); // Added to get orgId

  const GRAFANA_BASE_URL = getBaseUrl();

  // Log user orgId for debugging
  console.log("User orgId:", user?.orgId);

  const handleTimeRangeChange = (newRange: any) => {
    setTimeRange(newRange);
    if (typeof newRange === 'object') {
      setIsLive(false);
      setTimeRangeHistory(prevHistory => {
        const newRangeString = JSON.stringify(newRange);
        const filteredHistory = prevHistory.filter(r => JSON.stringify(r) !== newRangeString);
        const updatedHistory = [newRange, ...filteredHistory].slice(0, 3);
        return updatedHistory;
      });
    } else {
        setIsLive(true);
    }
  };
  
  const timeParams = getTimeRangeParams(timeRange);
  const timeUrlPart = `&from=${timeParams.from}&to=${timeParams.to}`;
  const refreshUrlPart = isLive ? '&refresh=5s' : '';
  const kioskMode = '&kiosk';
  const refreshParam = `&refreshKey=${refreshKey}`;
  
  // Added orgId parameter with correct case: var-orgID
  const orgId = user?.orgId || '';
  const finalUrlParams = `${timeUrlPart}${refreshUrlPart}${kioskMode}${refreshParam}&var-orgID=${orgId}`;

  const totalCostUrl = `${GRAFANA_BASE_URL}/d-solo/b12764f8-3710-4f0b-9810-a455bb68068a/first-layer-of-the-ui?orgId=1&theme=dark&panelId=1${finalUrlParams}`;
  const consumptionComparisonUrl = `${GRAFANA_BASE_URL}/d-solo/b12764f8-3710-4f0b-9810-a455bb68068a/first-layer-of-the-ui?orgId=1&theme=dark&panelId=2${finalUrlParams}`;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Fleet Overview</h1>
      </div>
      
      <TimeRangeSelector 
        currentTimeRange={timeRange} 
        onTimeRangeChange={handleTimeRangeChange}
        onRefresh={() => setRefreshKey(prev => prev + 1)}
        history={timeRangeHistory}
        isLive={isLive}
        onBackToLive={() => { handleTimeRangeChange('6h'); }}
      />
      
      <CollapsibleSection title="Key Metrics">
        <div className="dashboard-grid">
            <div className="grafana-panel-container half-width">
              <h3>Energy Consumption Comparison</h3>
              <GrafanaDashboardPanel panelUrl={consumptionComparisonUrl} />
            </div>
            <div className="grafana-panel-container half-width">
              <h3>Total Cost</h3>
              <GrafanaDashboardPanel panelUrl={totalCostUrl} />
            </div>
        </div>
      </CollapsibleSection>
    </div>
  );
}

export default FleetOverviewPage;