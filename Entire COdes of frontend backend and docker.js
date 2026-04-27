"- Frontend
    - my-energy-platform
        - .nginx (folder)
            - nginx.conf
                
                ```jsx
                # in Frontend/my-energy-platform/.nginx/nginx.conf
                
                # This file should ONLY contain the server block.
                # Global directives like 'user', 'worker_processes', and 'http' are removed.
                
                server {
                    # Listen on port 80, the standard HTTP port inside the container.
                    listen 80;
                
                    # The root directory where your React app's built files are located.
                    root /usr/share/nginx/html;
                    # Add index.html to tell Nginx what the default file is.
                    index index.html;
                
                    # This block forwards any request starting with /api to your backend.
                    location /api {
                        proxy_pass http://api-server:3001;
                        proxy_set_header Host $host;
                        proxy_set_header X-Real-IP $remote_addr;
                        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
                        proxy_set_header X-Forwarded-Proto $scheme;
                    }
                
                    # This block serves your React application for all other requests.
                    location / {
                        try_files $uri $uri/ /index.html;
                    }
                }
                ```
                
        - src (folder)
            - api (folder)
                - apiClient.ts
                    
                    ```jsx
                    // src/api/apiClient.ts
                    import axios from 'axios';
                    
                    // Create a new axios instance
                    const apiClient = axios.create({
                      baseURL: import.meta.env.VITE_API_BASE_URL,
                    });
                    
                    // ✅ Use an interceptor to automatically add the auth token to every request
                    apiClient.interceptors.request.use(
                      (config) => {
                        const token = localStorage.getItem('token');
                        if (token) {
                          config.headers.Authorization = `Bearer ${token}`;
                        }
                        return config;
                      },
                      (error) => {
                        return Promise.reject(error);
                      }
                    );
                    
                    export default apiClient;
                    ```
                    
            - components (folder)
                - CollapsibleSection.css (file)
                    
                    ```jsx
                    /* src/components/CollapsibleSection.css */
                    .collapsible-section {
                      background-color: #2a2a2a;
                      border-radius: 8px;
                      margin-bottom: 1.5rem;
                      border: 1px solid #444;
                    }
                    
                    .collapsible-header {
                      display: flex;
                      justify-content: space-between;
                      align-items: center;
                      width: 100%;
                      /* Make header smaller */
                      padding: 0.75rem 1.5rem; 
                      background-color: transparent;
                      border: none;
                      color: #e0e0e0;
                      cursor: pointer;
                      text-align: left;
                    }
                    
                    .collapsible-header h3 {
                      margin: 0;
                      font-size: 1.1rem; /* Smaller font size */
                    }
                    
                    .collapsible-icon {
                      font-size: 1.2rem; /* Smaller icon size */
                      font-weight: bold;
                    }
                    
                    .collapsible-content {
                      padding: 1.5rem;
                      padding-top: 1rem;
                      border-top: 1px solid #444;
                    }
                    ```
                    
                - CollapsibleSection.tsx (file)
                    
                    ```jsx
                    // src/components/CollapsibleSection.tsx
                    import React, { useState, type ReactNode } from 'react';
                    import './CollapsibleSection.css';
                    
                    interface CollapsibleSectionProps {
                      title: string;
                      children: ReactNode;
                    }
                    
                    const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ title, children }) => {
                      const [isOpen, setIsOpen] = useState(true);
                    
                      return (
                        <div className="collapsible-section">
                          <button className="collapsible-header" onClick={() => setIsOpen(!isOpen)}>
                            <h3>{title}</h3>
                            <span className="collapsible-icon">{isOpen ? '−' : '+'}</span>
                          </button>
                          {isOpen && <div className="collapsible-content">{children}</div>}
                        </div>
                      );
                    };
                    
                    export default CollapsibleSection;
                    ```
                    
                - Sidebar.css (file)
                    
                    ```jsx
                    /* src/components/Sidebar.css */
                    .sidebar {
                      width: 250px;
                      background-color: #1e1e1e;
                      height: 100vh;
                      position: fixed;
                      left: 0;
                      top: 0;
                      border-right: 1px solid #444;
                      display: flex;
                      flex-direction: column;
                      justify-content: space-between; /* Pushes footer to the bottom */
                    }
                    
                    .sidebar-header {
                      padding: 1.5rem;
                      text-align: center;
                      border-bottom: 1px solid #444;
                      color: #fff;
                    }
                    
                    .sidebar-header h2 {
                      margin: 0;
                      border: none;
                    }
                    
                    .sidebar-nav {
                      display: flex;
                      flex-direction: column;
                      padding-top: 1rem;
                    }
                    
                    .sidebar-nav a {
                      padding: 1rem 1.5rem;
                      color: #a0a0a0;
                      text-decoration: none;
                      font-weight: 500;
                      transition: background-color 0.2s, color 0.2s;
                    }
                    
                    .sidebar-nav a:hover {
                      background-color: #2a2a2a;
                      color: #fff;
                    }
                    
                    .sidebar-nav a.active {
                      background-color: #007bff;
                      color: #fff;
                    }
                    
                    /* --- NEW STYLES --- */
                    .sidebar-footer {
                      padding: 1rem;
                      border-top: 1px solid #444;
                    }
                    
                    .profile-link {
                      display: flex;
                      align-items: center;
                      gap: 10px;
                      padding: 0.5rem;
                      border-radius: 4px;
                      text-decoration: none;
                      margin-bottom: 1rem;
                      transition: background-color 0.2s;
                    }
                    
                    .profile-link:hover {
                      background-color: #2a2a2a;
                    }
                    
                    .profile-icon {
                      font-size: 2rem;
                    }
                    
                    .profile-info {
                      display: flex;
                      flex-direction: column;
                      /* Prevent text from wrapping */
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    }
                    
                    .profile-email {
                      color: #e0e0e0;
                      font-weight: bold;
                    }
                    
                    .profile-role {
                      font-size: 0.8em;
                      color: #aaa;
                    }
                    
                    .logout-button-sidebar {
                      width: 100%;
                      padding: 10px;
                      border: 1px solid #dc3545;
                      background-color: transparent;
                      color: #dc3545;
                      border-radius: 4px;
                      font-weight: bold;
                      cursor: pointer;
                      transition: background-color 0.2s, color 0.2s;
                    }
                    
                    .logout-button-sidebar:hover {
                        background-color: #dc3545;
                        color: white;
                    }
                    ```
                    
                - Sidebar.tsx (file)
                    
                    ```jsx
                    import { useState } from 'react';
                    import { NavLink } from 'react-router-dom';
                    import { useAuth } from '../context/AuthContext';
                    
                    // --- MUI Imports ---
                    import {
                        Box, Drawer, List, ListItem, ListItemButton, ListItemIcon,
                        ListItemText, Divider, Avatar, Typography, IconButton, Tooltip
                    } from '@mui/material';
                    import MenuIcon from '@mui/icons-material/Menu';
                    import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
                    import DashboardIcon from '@mui/icons-material/Dashboard';
                    import BarChartIcon from '@mui/icons-material/BarChart';
                    import CalculateIcon from '@mui/icons-material/Calculate';
                    import InsightsIcon from '@mui/icons-material/Insights';
                    import SettingsIcon from '@mui/icons-material/Settings';
                    import LogoutIcon from '@mui/icons-material/Logout';
                    import AccountCircleIcon from '@mui/icons-material/AccountCircle';
                    
                    const drawerWidth = 250;
                    
                    function Sidebar() {
                        const { user, logout } = useAuth();
                        const [isOpen, setIsOpen] = useState(true);
                    
                        const handleToggle = () => setIsOpen(!isOpen);
                    
                        const navItems = [
                            { text: 'Fleet Overview', path: '/', icon: <DashboardIcon />, roles: ['Admin', 'Operator', 'Viewer'] },
                            { text: 'Machine Details', path: '/dashboard', icon: <BarChartIcon />, roles: ['Admin', 'Operator', 'Viewer'] },
                            { text: 'Bilan Predictor', path: '/bilan-predictor', icon: <CalculateIcon />, roles: ['Admin', 'Operator'] },
                            { text: 'Live Bilan Analyzer', path: '/live-bilan', icon: <InsightsIcon />, roles: ['Admin', 'Operator'] },
                            { text: 'Settings', path: '/settings', icon: <SettingsIcon />, roles: ['Admin'] },
                        ];
                    
                        return (
                            <Drawer
                                variant="permanent"
                                sx={{
                                    width: isOpen ? drawerWidth : (theme) => theme.spacing(7),
                                    transition: (theme) => theme.transitions.create('width', {
                                        easing: theme.transitions.easing.sharp,
                                        duration: theme.transitions.duration.enteringScreen,
                                    }),
                                    flexShrink: 0,
                                    '& .MuiDrawer-paper': {
                                        width: isOpen ? drawerWidth : (theme) => theme.spacing(7),
                                        transition: (theme) => theme.transitions.create('width', {
                                            easing: theme.transitions.easing.sharp,
                                            duration: theme.transitions.duration.enteringScreen,
                                        }),
                                        boxSizing: 'border-box',
                                        // ✅ UPDATED: Changed the background color to charcoal
                                        bgcolor: '#2a2a2a',
                                        borderRight: '1px solid #333',
                                        overflowX: 'hidden',
                                        display: 'flex',
                                        flexDirection: 'column',
                                    },
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', p: 1, minHeight: '64px' }}>
                                    {isOpen && (
                                        <Typography 
                                            variant="h5" 
                                            component="h1" 
                                            sx={{ 
                                                ml: 1,
                                                fontWeight: 'bold',
                                                lineHeight: 1.2,
                                                wordBreak: 'nowrap',
                                                flexGrow: 1,
                                            }}
                                        >
                                            Cursen Energy Platform
                                        </Typography>
                                    )}
                                    <IconButton onClick={handleToggle} sx={{ flexShrink: 0 }}>
                                        {isOpen ? <ChevronLeftIcon /> : <MenuIcon />}
                                    </IconButton>
                                </Box>
                                <Divider />
                    
                                {/* Main Navigation */}
                                <List sx={{ flexGrow: 1 }}>
                                    {navItems
                                        .filter(item => user && item.roles.includes(user.role))
                                        .map((item) => (
                                        <ListItem key={item.text} disablePadding>
                                            <Tooltip title={isOpen ? '' : item.text} placement="right">
                                                <ListItemButton component={NavLink} to={item.path} end={item.path === '/'}>
                                                    <ListItemIcon sx={{ minWidth: '40px' }}>{item.icon}</ListItemIcon>
                                                    {isOpen && <ListItemText primary={item.text} />}
                                                </ListItemButton>
                                            </Tooltip>
                                        </ListItem>
                                    ))}
                                </List>
                    
                                {/* Footer / Profile Section */}
                                <Box>
                                    <Divider />
                                    <List>
                                        <ListItem disablePadding>
                                            <Tooltip title={isOpen ? '' : 'Profile'} placement="right">
                                                <ListItemButton component={NavLink} to="/profile">
                                                    <ListItemIcon sx={{ minWidth: '40px' }}>
                                                        <Avatar sx={{ width: 24, height: 24, fontSize: '0.8rem' }}>
                                                            {user ? user.email[0].toUpperCase() : <AccountCircleIcon />}
                                                        </Avatar>
                                                    </ListItemIcon>
                                                    {isOpen && <ListItemText primary={user?.email} secondary={user?.role} primaryTypographyProps={{ style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}} />}
                                                </ListItemButton>
                                            </Tooltip>
                                        </ListItem>
                                        <ListItem disablePadding>
                                            <Tooltip title={isOpen ? '' : 'Logout'} placement="right">
                                                <ListItemButton onClick={logout}>
                                                    <ListItemIcon sx={{ minWidth: '40px' }}><LogoutIcon /></ListItemIcon>
                                                    {isOpen && <ListItemText primary="Logout" />}
                                                </ListItemButton>
                                            </Tooltip>
                                        </ListItem>
                                    </List>
                                </Box>
                            </Drawer>
                        );
                    }
                    
                    export default Sidebar;
                    ```
                    
                - TimeRangeSelector.css (file)
                    
                    ```jsx
                    /* src/components/TimeRangeSelector.css */
                    .time-range-container {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 1.5rem;
                        align-items: flex-end; /* Align items to the bottom */
                        background-color: #2a2a2a;
                        padding: 1rem;
                        border-radius: 8px;
                        margin-bottom: 2rem;
                    }
                    
                    .time-section {
                        display: flex;
                        flex-direction: column;
                        gap: 0.5rem;
                    }
                    
                    .section-label {
                        font-size: 0.8rem;
                        color: #aaa;
                        font-weight: bold;
                        text-transform: uppercase;
                        padding-left: 2px;
                    }
                    
                    .time-range-selector {
                      display: flex;
                      flex-wrap: wrap;
                      gap: 10px;
                    }
                    
                    .time-range-selector button {
                      padding: 8px 15px;
                      border-radius: 4px;
                      border: 1px solid #444;
                      background-color: #333;
                      color: #e0e0e0;
                      cursor: pointer;
                      font-weight: bold;
                      transition: background-color 0.2s, border-color 0.2s;
                    }
                    
                    .time-range-selector button:hover {
                      background-color: #444;
                    }
                    
                    .time-range-selector button.active {
                      background-color: #007bff;
                      border-color: #007bff;
                      color: white;
                    }
                    
                    .custom-date-picker {
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        padding: 8px;
                        border: 1px solid #444;
                        border-radius: 4px;
                        transition: border-color 0.2s;
                    }
                    
                    .custom-date-picker.active-custom {
                        border-color: #007bff;
                    }
                    
                    .react-datepicker-wrapper input {
                        width: 160px;
                        padding: 8px;
                        border-radius: 4px;
                        border: 1px solid #555;
                        background-color: #333;
                        color: #e0e0e0;
                    }
                    
                    .refresh-btn, .back-to-live-btn {
                        padding: 8px 15px;
                        border-radius: 4px;
                        border: none;
                        color: white;
                        font-weight: bold;
                        cursor: pointer;
                        margin-bottom: 1px; /* Align with other buttons */
                    }
                    
                    .refresh-btn {
                        background-color: #28a745;
                        border: 1px solid #28a745;
                    }
                    
                    .back-to-live-btn {
                        background-color: #ffc107;
                        color: #111;
                        border: 1px solid #ffc107;
                    }
                    
                    /* History Dropdown Styles */
                    .history-section {
                        position: relative;
                    }
                    
                    .history-toggle {
                        padding: 8px 15px;
                        border-radius: 4px;
                        border: 1px solid #444;
                        background-color: #333;
                        color: #e0e0e0;
                        cursor: pointer;
                        font-weight: bold;
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    }
                    
                    .history-dropdown {
                        position: absolute;
                        top: 100%;
                        left: 0;
                        background-color: #3e3e3e;
                        border: 1px solid #555;
                        border-radius: 4px;
                        margin-top: 5px;
                        z-index: 10;
                        display: flex;
                        flex-direction: column;
                        width: 100%;
                        overflow: hidden;
                    }
                    
                    .history-dropdown button {
                        text-align: left;
                        border-radius: 0;
                        border: none;
                        border-bottom: 1px solid #555;
                    }
                    
                    .history-dropdown button:last-child {
                        border-bottom: none;
                    }
                    
                    /* src/components/TimeRangeSelector.css */
                    /* ... existing styles ... */
                    
                    .history-section {
                        position: relative;
                    }
                    
                    .history-toggle {
                        /* Style the button that opens the dropdown */
                        padding: 8px 15px;
                        border-radius: 4px;
                        border: 1px solid #444;
                        background-color: #333;
                        color: #e0e0e0;
                        cursor: pointer;
                        font-weight: bold;
                    }
                    
                    .history-dropdown {
                        position: absolute;
                        top: 100%;
                        left: 0;
                        background-color: #333;
                        border: 1px solid #555;
                        border-radius: 4px;
                        margin-top: 5px;
                        z-index: 10;
                        display: flex;
                        flex-direction: column;
                    }
                    
                    .history-dropdown button {
                        text-align: left;
                        border-radius: 0;
                    }
                    
                    .back-to-live-btn {
                        padding: 8px 15px;
                        border-radius: 4px;
                        border: none;
                        background-color: #ffc107;
                        color: #111;
                        font-weight: bold;
                        cursor: pointer;
                    }
                    ```
                    
                - TimeRangeSelector.tsx (file)
                    
                    ```jsx
                    import React, { type MouseEvent, useState } from 'react';
                    import DatePicker from 'react-datepicker';
                    import 'react-datepicker/dist/react-datepicker.css';
                    import './TimeRangeSelector.css';
                    
                    // --- Helper to format history items for display ---
                    const formatHistoryLabel = (range: any): string => {
                        // This helper function seems to be missing the timeOptions array,
                        // so we'll define it here for completeness.
                        const timeOptions = [
                            { label: 'Last 1 Hour', value: '1h' },
                            { label: 'Last 6 Hours', value: '6h' },
                            { label: 'Last 12 Hours', value: '12h' },
                            { label: 'Last 24 Hours', value: '24h' },
                            { label: 'Last 7 Days', value: '7d' },
                            { label: 'Last 30 Days', value: '30d' },
                        ];
                        if (typeof range === 'string') {
                            const option = timeOptions.find(o => o.value === range);
                            return option ? option.label : range;
                        }
                        if (typeof range === 'object' && range.from && range.to) {
                            const fromDate = new Date(range.from).toLocaleDateString();
                            const toDate = new Date(range.to).toLocaleDateString();
                            return `${fromDate} - ${toDate}`;
                        }
                        return 'Invalid Range';
                    };
                    
                    const timeOptions = [
                        { label: 'Last 1 Hour', value: '1h' },
                        { label: 'Last 6 Hours', value: '6h' },
                        { label: 'Last 12 Hours', value: '12h' },
                        { label: 'Last 24 Hours', value: '24h' },
                        { label: 'Last 7 Days', value: '7d' },
                        { label: 'Last 30 Days', value: '30d' },
                    ];
                    
                    interface TimeRangeSelectorProps {
                        currentTimeRange: any;
                        onTimeRangeChange: (newRange: any) => void;
                        onRefresh: () => void;
                        history: any[];
                        isLive: boolean;
                        onBackToLive?: () => void; // ✅ Make the prop optional
                    }
                    
                    const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
                        currentTimeRange,
                        onTimeRangeChange,
                        onRefresh,
                        history,
                        isLive,
                        onBackToLive, // This will be undefined on the LiveBilanPage
                    }) => {
                        const [historyOpen, setHistoryOpen] = useState(false);
                        const isCustom = typeof currentTimeRange === 'object';
                        const customStartDate = isCustom ? new Date(currentTimeRange.from) : new Date();
                        const customEndDate = isCustom ? new Date(currentTimeRange.to) : new Date();
                    
                        const handleClick = (e: MouseEvent<HTMLButtonElement>, value: any) => {
                            onTimeRangeChange(value);
                            e.currentTarget.blur();
                        };
                    
                        const handleRefreshClick = (e: MouseEvent<HTMLButtonElement>) => {
                            onRefresh();
                            e.currentTarget.blur();
                        };
                    
                        const handleHistoryToggle = (e: MouseEvent<HTMLButtonElement>) => {
                            setHistoryOpen(!historyOpen);
                            e.currentTarget.blur();
                        }
                    
                        return (
                            <div className="time-range-container">
                                <div className="time-section">
                                    <span className="section-label">Presets</span>
                                    <div className="time-range-selector">
                                        {timeOptions.map(option => (
                                            <button
                                                key={option.value}
                                                className={!isCustom && currentTimeRange === option.value ? 'active' : ''}
                                                onClick={(e) => handleClick(e, option.value)}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                    
                                {history && history.length > 0 && (
                                    <div className="time-section history-section">
                                        <span className="section-label">Recent Custom Selections</span>
                                        <button className="history-toggle" onClick={handleHistoryToggle}>
                                            Select Recent <span>{historyOpen ? '▲' : '▼'}</span>
                                        </button>
                                        {historyOpen && (
                                            <div className="history-dropdown">
                                                {history.map((range, index) => (
                                                    <button key={index} onClick={(e) => { handleClick(e, range); setHistoryOpen(false); }}>
                                                        {formatHistoryLabel(range)}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                    
                                <div className="time-section">
                                    <span className="section-label">Custom Range</span>
                                    <div className={`custom-date-picker ${isCustom ? 'active-custom' : ''}`}>
                                        <DatePicker
                                            selected={customStartDate}
                                            onChange={(date: Date | null) => { if (date) onTimeRangeChange({ from: date.getTime(), to: customEndDate.getTime() }) }}
                                            showTimeSelect
                                            dateFormat="Pp"
                                        />
                                        <span>to</span>
                                        <DatePicker
                                            selected={customEndDate}
                                            onChange={(date: Date | null) => { if (date) onTimeRangeChange({ from: customStartDate.getTime(), to: date.getTime() }) }}
                                            showTimeSelect
                                            dateFormat="Pp"
                                        />
                                    </div>
                                </div>
                    
                                {/* ✅ UPDATED: The button is now conditionally rendered */}
                                {!isLive && onBackToLive && (
                                    <button onClick={(e) => { onBackToLive(); e.currentTarget.blur() }} className="back-to-live-btn">
                                        Back to Live
                                    </button>
                                )}
                    
                                {isLive && (
                                    <button onClick={handleRefreshClick} className="refresh-btn">Refresh</button>
                                )}
                            </div>
                        );
                    };
                    
                    export default TimeRangeSelector;
                    ```
                    
                - ThemeSelector.tsx (file)
                    
                    ```jsx
                    import { Box, Typography, Button, Stack } from '@mui/material';
                    import { useCustomTheme } from '../context/ThemeContext';
                    
                    // This array now matches all the themes in your index.css
                    const themes = [
                        { name: 'darkblue', label: 'Dark Blue' },
                        { name: 'ocean', label: 'Ocean' },
                        { name: 'sunset', label: 'Sunset' },
                        { name: 'grey', label: 'Charcoal' },
                        { name: 'green', label: 'Green Tech' },
                        { name: 'purple', label: 'Purple Galaxy' },
                        { name: 'red', label: 'Industrial' },
                        { name: 'flat', label: 'Flat' },
                    ];
                    
                    // Define the props for the component
                    interface ThemeSelectorProps {
                        onThemeChange: (name: string) => void;
                    }
                    
                    function ThemeSelector({ onThemeChange }: ThemeSelectorProps) {
                        const { background, setBackground } = useCustomTheme();
                    
                        const handleSelectTheme = (name: string) => {
                            setBackground(name); // Update UI immediately
                            onThemeChange(name); // Call the handler from props to save to the DB
                        };
                    
                        return (
                            <Box>
                                <Typography variant="h6" gutterBottom>
                                    Select Background Theme
                                </Typography>
                                <Stack direction="row" spacing={1.5} flexWrap="wrap">
                                    {themes.map((theme) => (
                                        <Button
                                            key={theme.name}
                                            variant={background === theme.name ? 'contained' : 'outlined'}
                                            onClick={() => handleSelectTheme(theme.name)}
                                            sx={{ mb: 1.5 }}
                                        >
                                            {theme.label}
                                        </Button>
                                    ))}
                                </Stack>
                            </Box>
                        );
                    }
                    
                    export default ThemeSelector;
                    ```
                    
            - context (folder)
                - AuthContext.tsx (file)
                    
                    ```jsx
                    import { createContext, useState, useContext, type ReactNode, useEffect } from 'react';
                    import apiClient from '../api/apiClient'; // Import the new client
                    
                    interface User {
                      _id: string;
                      email: string;
                      role: string;
                      themePreference: string;
                    }
                    
                    interface AuthContextType {
                      register(email: string, password: string): unknown;
                      token: string | null;
                      user: User | null;
                      login: (email: string, password: string) => Promise<void>;
                      logout: () => void;
                      isLoading: boolean;
                      updateUser: (userData: User) => void;
                    }
                    
                    export const AuthContext = createContext<AuthContextType | undefined>(undefined);
                    
                    export const AuthProvider = ({ children }: { children: ReactNode }) => {
                      const [token, setToken] = useState<string | null>(null);
                      const [user, setUser] = useState<User | null>(null);
                      const [isLoading, setIsLoading] = useState(true);
                    
                      useEffect(() => {
                        const bootstrapAuth = () => {
                            try {
                                const storedToken = localStorage.getItem('token');
                                const storedUser = localStorage.getItem('user');
                    
                                // ✅ FIX: Only parse the user if it's a valid string
                                if (storedToken && storedUser && storedUser !== 'undefined') {
                                    setToken(storedToken);
                                    setUser(JSON.parse(storedUser));
                                }
                            } catch (error) {
                                console.error("Failed to parse auth data from localStorage", error);
                                // Clear corrupted data if parsing fails
                                localStorage.removeItem('token');
                                localStorage.removeItem('user');
                            } finally {
                                setIsLoading(false);
                            }
                        };
                        bootstrapAuth();
                      }, []);
                    
                      const login = async (email: string, password: string) => {
                        const response = await apiClient.post(`/auth/login`, { email, password });
                        const { token, user: loggedInUser } = response.data;
                        localStorage.setItem('token', token);
                        localStorage.setItem('user', JSON.stringify(loggedInUser));
                        setToken(token);
                        setUser(loggedInUser);
                      };
                    
                      const logout = () => {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        setToken(null);
                        setUser(null);
                      };
                    
                      const register = async (email: string, password: string) => {
                        await apiClient.post(`/auth/register`, { email, password });
                      };
                      
                      const updateUser = (userData: User) => {
                        setUser(userData);
                        localStorage.setItem('user', JSON.stringify(userData));
                      };
                    
                      const value = { token, user, login, logout, isLoading, register, updateUser };
                    
                      return <AuthContext.Provider value={value}>{!isLoading && children}</AuthContext.Provider>;
                    };
                    
                    export const useAuth = () => {
                      const context = useContext(AuthContext);
                      if (context === undefined) {
                        throw new Error('useAuth must be used within an AuthProvider');
                      }
                      return context;
                    };
                    ```
                    
                - ThemeContext.tsx (file)
                    
                    ```jsx
                    import { createContext, useState, useContext, useMemo, type ReactNode, useEffect } from 'react';
                    import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
                    import { createTheme } from '@mui/material/styles';
                    import { useAuth } from './AuthContext'; // Import useAuth to access user data
                    
                    // --- Define MUI Color Palettes ---
                    
                    // This is your main dark theme for all MUI components
                    const darkTheme = createTheme({
                      palette: {
                        mode: 'dark',
                        primary: { main: '#367CF7' },
                        secondary: { main: '#6C757D' },
                        background: { default: '#121212', paper: '#1E1E1E' },
                        text: { primary: '#E0E0E0', secondary: '#B0B0B0' },
                      },
                      typography: {
                        fontFamily: "'Inter', sans-serif",
                        h1: { fontSize: '2.5rem', fontWeight: 700 },
                        h2: { fontSize: '2rem', fontWeight: 700 },
                        h3: { fontSize: '1.5rem', fontWeight: 500 },
                      },
                      components: {
                        MuiButton: {
                          styleOverrides: {
                            root: { textTransform: 'none', borderRadius: '8px', fontWeight: 500 },
                          },
                        },
                        MuiCard: {
                          styleOverrides: {
                            root: { borderRadius: '12px', border: '1px solid #333' },
                          },
                        },
                      },
                    });
                    
                    // A standard light theme for MUI components
                    const lightTheme = createTheme({
                      palette: {
                        mode: 'light',
                        primary: { main: '#1976d2' },
                        secondary: { main: '#dc004e' },
                        background: { default: '#f4f6f8', paper: '#ffffff' },
                      },
                      typography: {
                        fontFamily: "'Inter', sans-serif",
                        h1: { fontSize: '2.5rem', fontWeight: 700 },
                        h2: { fontSize: '2rem', fontWeight: 700 },
                        h3: { fontSize: '1.5rem', fontWeight: 500 },
                      },
                      components: {
                        MuiButton: {
                          styleOverrides: {
                            root: { textTransform: 'none', borderRadius: '8px', fontWeight: 500 },
                          },
                        },
                        MuiCard: {
                          styleOverrides: {
                            root: { border: '1px solid #ddd' },
                          },
                        },
                      },
                    });
                    
                    // --- Context Definition ---
                    
                    interface ThemeContextType {
                      mode: 'light' | 'dark';
                      background: string;
                      toggleColorMode: () => void;
                      setBackground: (name: string) => void;
                    }
                    
                    export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
                    
                    export const CustomThemeProvider = ({ children }: { children: ReactNode }) => {
                      const { user } = useAuth(); // Get user from AuthContext
                      const [mode, setMode] = useState<'light' | 'dark'>('dark'); // Default to dark mode for MUI components
                      const [background, setBackground] = useState(user?.themePreference || 'darkblue');
                    
                      useEffect(() => {
                        // Set the initial theme from the user, or the default
                        const initialTheme = user?.themePreference || 'darkblue';
                        setBackground(initialTheme);
                        document.body.setAttribute('data-theme', initialTheme);
                      }, [user]); // Re-run if the user logs in/out
                    
                      const value = useMemo(
                        () => ({
                          toggleColorMode: () => {
                            setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
                          },
                          setBackground: (name: string) => {
                            setBackground(name);
                          },
                          mode,
                          background,
                        }),
                        [mode, background],
                      );
                    
                      const theme = mode === 'light' ? lightTheme : darkTheme;
                    
                      return (
                        <ThemeContext.Provider value={value}>
                          <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
                        </ThemeContext.Provider>
                      );
                    };
                    
                    export const useCustomTheme = () => {
                      const context = useContext(ThemeContext);
                      if (!context) {
                        throw new Error('useCustomTheme must be used within a CustomThemeProvider');
                      }
                      return context;
                    };
                    
                    ```
                    
            - pages (folder)
                - DashboardPage.tsx (file)
                    
                    ```jsx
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
                    
                    // Function to determine the base URL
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
                      const { token } = useAuth();
                      
                      const [timeRange, setTimeRange] = useState<any>('6h');
                      const [timeRangeHistory, setTimeRangeHistory] = useState<any[]>([]);
                      const [isLive, setIsLive] = useState(true);
                      const [refreshKey, setRefreshKey] = useState(0);
                    
                      const GRAFANA_BASE_URL = getBaseUrl();
                    
                      console.log("Component rendering. Initial state:", { machines, selectedMachine, isLoading });
                    
                      useEffect(() => {
                        const fetchMachines = async () => {
                          if (!token) {
                              console.log("No token found, skipping fetch.");
                              return;
                          }
                          try {
                            const config = { headers: { Authorization: `Bearer ${token}` } };
                            const response = await apiClient.get('/machines', config);
                            
                            console.log("API response received:", response.data);
                    
                            const machineList: Machine[] = response.data;
                            
                            if (machineList && machineList.length > 0) {
                              console.log("Setting machines state with:", machineList);
                              setMachines(machineList);
                              console.log("Setting selected machine to:", machineList[0].machineId);
                              setSelectedMachine(machineList[0].machineId);
                              setTimeRangeHistory(['6h']);
                            } else {
                              console.log("API returned no machines, or data is not an array.");
                            }
                          } catch (error) {
                            console.error("Failed to fetch machine list:", error);
                          } finally {
                            console.log("Setting isLoading to false.");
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
                      const finalUrlParams = `${timeUrlPart}${refreshUrlPart}${kioskMode}${refreshParam}`;
                    
                      const panelUrls = {
                        phaseVoltage: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=5&var-machine=${selectedMachine}${finalUrlParams}`,
                        phaseCurrent: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=6&var-machine=${selectedMachine}${finalUrlParams}`,
                        powerFactor: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=4&var-machine=${selectedMachine}${finalUrlParams}`,
                        energyToday: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=3&var-machine=${selectedMachine}${finalUrlParams}`,
                        activePower: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=2&var-machine=${selectedMachine}${finalUrlParams}`,
                        phaseAngle: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=8&var-machine=${selectedMachine}${finalUrlParams}`,
                        frequency: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=7&var-machine=${selectedMachine}${finalUrlParams}`,
                        harmonicPower: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=9&var-machine=${selectedMachine}${finalUrlParams}`,
                        costToday: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=18&var-machine=${selectedMachine}${finalUrlParams}`,
                        machineRuntime: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=20&var-machine=${selectedMachine}${finalUrlParams}`,
                        dailyConsumption: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=13&var-machine=${selectedMachine}${finalUrlParams}`,
                        loadProfile: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=14&var-machine=${selectedMachine}${finalUrlParams}`,
                        energyFlow: `${GRAFANA_BASE_URL}/${dashboardSegment}?orgId=1&theme=dark&panelId=21&var-machine=${selectedMachine}${finalUrlParams}`,
                      };
                    
                      console.log("About to render JSX. Final state:", { machines, selectedMachine, isLoading });
                    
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
                    ```
                    
                - FleetOverviewPage.tsx (file)
                    
                    ```jsx
                    import React, { useState } from 'react';
                    import CollapsibleSection from '../components/CollapsibleSection';
                    import TimeRangeSelector from '../components/TimeRangeSelector';
                    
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
                    
                    // Safe way to get base URL that works in both dev and prod
                    const getBaseUrl = () => {
                      // In production, use the current host
                      if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
                        return `${window.location.protocol}//${window.location.host}`;
                      }
                      
                      // In development, use environment variable or fallback to localhost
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
                    
                      const GRAFANA_BASE_URL = getBaseUrl();
                    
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
                      
                      // --- FIX: Simplified and corrected URL parameter logic ---
                      const timeParams = getTimeRangeParams(timeRange);
                      const timeUrlPart = `&from=${timeParams.from}&to=${timeParams.to}`; // Always include time
                      const refreshUrlPart = isLive ? '&refresh=5s' : ''; // Only refresh if live
                      const kioskMode = '&kiosk';
                      const refreshParam = `&refreshKey=${refreshKey}`;
                      const finalUrlParams = `${timeUrlPart}${refreshUrlPart}${kioskMode}${refreshParam}`;
                    
                      // Updated URLs to use the environment-aware base URL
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
                                {/* Swapped the positions of the panels */}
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
                    
                          {/* --- Machine Status & Navigation section has been removed --- */}
                        </div>
                      );
                    }
                    
                    export default FleetOverviewPage;
                    ```
                    
                - LiveBilanPage.tsx (file)
                    
                    ```jsx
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
                    ```
                    
                - BilanPredictorPage.tsx (file)
                    
                    ```jsx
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
                    ```
                    
                - BilanPredictorPage.css (file)
                    
                    ```jsx
                    /* Basic styling for layout and readability */
                    .container {
                      width: 90%;
                      max-width: 800px;
                      margin: 2rem auto;
                      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
                      color: #e0e0e0;
                    }
                    
                    h1, h2 {
                        border-bottom: 1px solid #444;
                        padding-bottom: 10px;
                        margin-bottom: 1rem;
                    }
                    
                    .equipment-table {
                      width: 100%;
                      border-collapse: collapse;
                      margin-bottom: 2rem;
                    }
                    
                    .equipment-table th, .equipment-table td {
                      border: 1px solid #444;
                      padding: 12px;
                      text-align: left;
                    }
                    
                    .equipment-table th {
                      background-color: #333;
                    }
                    
                    .form-container h2 {
                      margin-top: 2rem;
                    }
                    
                    .form-container form {
                      display: flex;
                      flex-wrap: wrap; /* Allows items to wrap on smaller screens */
                      gap: 10px;
                      align-items: center;
                    }
                    
                    .form-container input {
                      padding: 10px;
                      border-radius: 4px;
                      border: 1px solid #555;
                      background-color: #222;
                      color: #e0e0e0;
                      flex-grow: 1; /* Allows inputs to grow and fill space */
                    }
                    
                    .form-container button {
                      padding: 10px 15px;
                      border-radius: 4px;
                      border: none;
                      background-color: #007bff;
                      color: white;
                      cursor: pointer;
                      transition: background-color 0.2s;
                    }
                    
                    .form-container button:hover {
                        background-color: #0056b3;
                    }
                    
                    .coefficients-container, .results-container {
                      margin-top: 2rem;
                      background-color: #2a2a2a;
                      padding: 1.5rem;
                      border-radius: 8px;
                    }
                    
                    .coeff-inputs {
                        display: flex;
                        gap: 20px;
                        flex-wrap: wrap;
                    }
                    
                    .coeff-inputs label {
                        display: flex;
                        flex-direction: column;
                        gap: 5px;
                        font-size: 0.9rem;
                    }
                    
                    .coeff-inputs input {
                        width: 80px;
                        padding: 8px;
                        border-radius: 4px;
                        border: 1px solid #555;
                        background-color: #222;
                        color: #e0e0e0;
                    }
                    
                    .results-grid {
                      display: grid;
                      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                      gap: 1rem;
                    }
                    
                    .result-item {
                      background-color: #333;
                      padding: 1rem;
                      border-radius: 6px;
                      display: flex;
                      flex-direction: column;
                      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                    }
                    
                    .result-item .label {
                      font-size: 0.9em;
                      color: #aaa;
                      margin-bottom: 0.5rem;
                    }
                    
                    .result-item .value {
                      font-size: 1.5em;
                      font-weight: bold;
                      color: #fff;
                    }
                    
                    .result-item.primary {
                      background: linear-gradient(45deg, #007bff, #0056b3);
                      color: white;
                    }
                    
                    .result-item.primary .label {
                        color: #e0e0e0;
                    }
                    
                    .action-btn {
                      padding: 5px 10px;
                      border-radius: 4px;
                      border: none;
                      color: white;
                      cursor: pointer;
                      margin-right: 5px;
                      font-size: 0.8em;
                    }
                    
                    .action-btn.edit { background-color: #ffc107; color: #111; }
                    .action-btn.delete { background-color: #dc3545; }
                    .action-btn.save { background-color: #28a745; }
                    .action-btn.cancel { background-color: #6c757d; }
                    
                    td input {
                      width: 90%;
                      padding: 8px;
                      background-color: #333;
                      color: #fff;
                      border: 1px solid #555;
                      border-radius: 4px;
                    }
                    
                    .results-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        border-bottom: 1px solid #444;
                        padding-bottom: 10px;
                        margin-bottom: 1rem;
                    }
                    
                    .results-header h2 {
                        margin: 0;
                        border: none;
                    }
                    
                    .download-btn {
                        background-color: #17a2b8;
                        color: white;
                        padding: 8px 15px;
                        border-radius: 4px;
                        text-decoration: none;
                        font-weight: bold;
                        transition: background-color 0.2s;
                    }
                    
                    .download-btn:hover {
                        background-color: #138496;
                    }
                    
                    .error-message {
                        color: #dc3545;
                        background-color: rgba(220, 53, 69, 0.1);
                        border: 1px solid #dc3545;
                        padding: 1rem;
                        border-radius: 4px;
                    }
                    ```
                    
                - ForgotPasswordPage.tsx (file)
                    
                    ```jsx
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
                    ```
                    
                - LoginPage.tsx (file)
                    
                    ```jsx
                    import { useState, type FormEvent } from 'react';
                    import { useAuth } from '../context/AuthContext';
                    import { Link, useNavigate } from 'react-router-dom';
                    
                    // --- MUI Imports ---
                    import {
                        Box, Button, Card, CardContent, Container,
                        TextField, Typography, CircularProgress, Alert, Divider, Stack
                    } from '@mui/material';
                    
                    function LoginPage() {
                        const [email, setEmail] = useState('');
                        const [password, setPassword] = useState('');
                        const [error, setError] = useState('');
                        const [isLoading, setIsLoading] = useState(false);
                        const { login } = useAuth();
                        const navigate = useNavigate();
                    
                        const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
                            event.preventDefault();
                            setIsLoading(true);
                            setError('');
                            try {
                                await login(email, password);
                                navigate('/'); // Redirect to the main dashboard on successful login
                            } catch (err) {
                                setError('Failed to log in. Please check your credentials.');
                                setIsLoading(false);
                            }
                        };
                    
                        return (
                            <Container
                                component="main"
                                maxWidth="xs"
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    minHeight: '100vh',
                                }}
                            >
                                <Card sx={{ width: '100%', p: 2 }}>
                                    <CardContent>
                                        <Typography component="h1" variant="h4" align="center" gutterBottom>
                                            Energy Platform
                                        </Typography>
                                        <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
                                            Please sign in to continue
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
                                            <TextField
                                                margin="normal"
                                                required
                                                fullWidth
                                                name="password"
                                                label="Password"
                                                type="password"
                                                id="password"
                                                autoComplete="current-password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                            />
                                            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                                            <Button
                                                type="submit"
                                                fullWidth
                                                variant="contained"
                                                sx={{ mt: 3, mb: 2, py: 1.5 }}
                                                disabled={isLoading}
                                            >
                                                {isLoading ? <CircularProgress size={24} /> : 'Login'}
                                            </Button>
                                            
                                            {/* ✅ UPDATED SECTION WITH BOTH LINKS */}
                                            <Stack spacing={1.5} sx={{ textAlign: 'center', mt: 2 }}>
                                                <Typography variant="body2">
                                                    <Link to="/forgot-password" style={{ color: '#367CF7', textDecoration: 'none' }}>
                                                        Forgot Password?
                                                     </Link>
                                                </Typography>
                                                 <Divider>or</Divider>
                                                <Typography variant="body2">
                                                    Don't have an account?{' '}
                                                    <Link to="/request-access" style={{ color: '#367CF7', textDecoration: 'none' }}>
                                                        Request Access
                                                    </Link>
                                                </Typography>
                                            </Stack>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Container>
                        );
                    }
                    
                    export default LoginPage;
                    ```
                    
                - ProfilePage.tsx (file)
                    
                    ```jsx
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
                    ```
                    
                - RegisterPage.tsx (file)
                    
                    ```jsx
                    import { useState, type FormEvent, useContext } from 'react';
                    import { AuthContext } from '../context/AuthContext';
                    import { Link, useNavigate } from 'react-router-dom';
                    
                    function RegisterPage() {
                      const [email, setEmail] = useState('');
                      const [password, setPassword] = useState('');
                      const [error, setError] = useState('');
                      const [showPassword, setShowPassword] = useState(false); // NEW: State for visibility
                      const auth = useContext(AuthContext); // FIX: Use the context directly
                      const navigate = useNavigate();
                    
                      const handleSubmit = async (e: FormEvent) => {
                        e.preventDefault();
                        setError('');
                        try {
                          if (auth) { // Check if context is available
                            await auth.register(email, password);
                            navigate('/login');
                          }
                        } catch (err) {
                          setError('Failed to register. This email may already be in use.');
                        }
                      };
                      return (
                        <div className="auth-container">
                          <form className="auth-form" onSubmit={handleSubmit}>
                            <h2>Register New Account</h2>
                            {error && <p className="error-message">{error}</p>}
                            <div className="form-group">
                              <label htmlFor="email">Email</label>
                              <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                            </div>
                            <div className="form-group">
                              <label htmlFor="password">Password</label>
                              <div className="password-wrapper"> {/* NEW: Wrapper for input and button */}
                                <input
                                  type={showPassword ? 'text' : 'password'} // NEW: Dynamic type
                                  id="password"
                                  value={password}
                                  onChange={(e) => setPassword(e.target.value)}
                                  required
                                />
                                {/* NEW: Toggle button */}
                                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                                  {showPassword ? 'Hide' : 'Show'}
                                </button>
                              </div>
                            </div>
                            <button type="submit">Register</button>
                            <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
                          </form>
                        </div>
                      );
                    }
                    export default RegisterPage;
                    ```
                    
                - RequestAccessPage.tsx (file)
                    
                    ```jsx
                    import React, { useState, type FormEvent } from 'react';
                    import apiClient from '../api/apiClient';
                    import { Link } from 'react-router-dom';
                    
                    // NEW: Import Material-UI components
                    import { Box, TextField, Button, Typography, CircularProgress, Alert } from '@mui/material';
                    
                    function RequestAccessPage() {
                      const [formData, setFormData] = useState({
                        email: '',
                        contactInfo: '',
                        companyName: '',
                        companyLocation: '',
                      });
                      const [message, setMessage] = useState('');
                      const [error, setError] = useState('');
                      const [isLoading, setIsLoading] = useState(false);
                    
                      const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                        setFormData({ ...formData, [e.target.name]: e.target.value });
                      };
                    
                      const handleSubmit = async (e: FormEvent) => {
                        e.preventDefault();
                        setError('');
                        setMessage('');
                        setIsLoading(true);
                        try {
                          const response = await apiClient.post('/request-access', formData);
                          setMessage(response.data.message);
                        } catch (err) {
                          setError('Something went wrong. Please try again later.');
                        } finally {
                            setIsLoading(false);
                        }
                      };
                    
                      return (
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            minHeight: '100vh',
                            bgcolor: '#121212'
                        }}>
                          <Box 
                            component="form" 
                            onSubmit={handleSubmit}
                            sx={{
                                bgcolor: '#1e1e1e',
                                p: 4,
                                borderRadius: 2,
                                boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.5)',
                                width: '100%',
                                maxWidth: '400px',
                                color: '#e0e0e0',
                                border: '1px solid #333'
                            }}
                          >
                            <Typography variant="h4" component="h1" gutterBottom textAlign="center" fontWeight="bold">
                              Request Access
                            </Typography>
                    
                            {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
                            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                            
                            {!message && (
                              <>
                                <Typography variant="body1" textAlign="center" mb={2} color="text.secondary">
                                  Submit your details and our team will contact you to set up your organization.
                                </Typography>
                                
                                <TextField label="Company Name" name="companyName" fullWidth required margin="normal" onChange={handleChange} autoComplete="organization" />
                                <TextField label="Company Location" name="companyLocation" fullWidth required margin="normal" onChange={handleChange} autoComplete="address-line1" />
                                <TextField label="Your Contact Email" name="email" type="email" fullWidth required margin="normal" onChange={handleChange} autoComplete="email" />
                                <TextField label="Contact Info (Phone, etc.)" name="contactInfo" fullWidth required margin="normal" onChange={handleChange} autoComplete="tel" />
                                
                                <Button 
                                  type="submit" 
                                  variant="contained" 
                                  fullWidth 
                                  size="large"
                                  disabled={isLoading}
                                  sx={{ mt: 2, mb: 2, py: 1.5, fontWeight: 'bold' }}
                                >
                                  {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Submit Request'}
                                </Button>
                              </>
                            )}
                            
                            <Typography textAlign="center" color="text.secondary">
                              Already have an account? <Link to="/login" style={{ color: '#90caf9' }}>Login</Link>
                            </Typography>
                          </Box>
                        </Box>
                      );
                    }
                    export default RequestAccessPage;
                    ```
                    
                - ResetPasswordPage.tsx (file)
                    
                    ```jsx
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
                    ```
                    
                - SettingsPage.css (file)
                    
                    ```jsx
                    .settings-list {
                        display: flex;
                        flex-direction: column;
                        gap: 1.5rem;
                        margin-top: 2rem;
                    }
                    .settings-item {
                        background-color: #2a2a2a;
                        padding: 1.5rem;
                        border-radius: 8px;
                        display: flex;
                        align-items: center;
                        gap: 2rem;
                        flex-wrap: wrap;
                        border: 1px solid #444;
                    }
                    .setting-info, .setting-input {
                        display: flex;
                        flex-direction: column;
                        gap: 0.5rem;
                    }
                    .setting-label {
                        font-size: 0.8rem;
                        color: #aaa;
                        font-weight: bold;
                        text-transform: uppercase;
                    }
                    .setting-value-id {
                        font-family: monospace;
                        background-color: #1e1e1e;
                        padding: 8px;
                        border-radius: 4px;
                    }
                    .setting-input input {
                        padding: 8px;
                        border-radius: 4px;
                        border: 1px solid #555;
                        background-color: #333;
                        color: #e0e0e0;
                        font-size: 1rem;
                        min-width: 250px;
                    }
                    .save-btn {
                        padding: 8px 20px;
                        border-radius: 4px;
                        border: none;
                        background-color: #007bff;
                        color: white;
                        font-weight: bold;
                        cursor: pointer;
                        margin-left: auto; /* Pushes button to the right */
                    }
                    .save-btn:hover {
                        background-color: #0056b3;
                    }
                    ```
                    
                - SettingsPage.tsx (file)
                    
                    ```jsx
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
                    ```
                    
            - App.tsx (file)
                
                ```jsx
                import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
                import { useAuth } from './context/AuthContext';
                import Sidebar from './components/Sidebar';
                import LoginPage from './pages/LoginPage';
                import FleetOverviewPage from './pages/FleetOverviewPage';
                import DashboardPage from './pages/DashboardPage';
                import SettingsPage from './pages/SettingsPage';
                import BilanPredictorPage from './pages/BilanPredictorPage';
                import LiveBilanPage from './pages/LiveBilanPage';
                import RequestAccessPage from './pages/RequestAccessPage';
                import ProfilePage from './pages/ProfilePage';
                import './App.css';
                import { Box } from '@mui/material';
                import { Toaster } from 'react-hot-toast'; // Your import is correct
                import ForgotPasswordPage from './pages/ForgotPasswordPage'; // Import new page
                import ResetPasswordPage from './pages/ResetPasswordPage'; // Import new page
                
                // --- Role-Based Protected Route Components ---
                const ProtectedLayout = () => {
                    const { token } = useAuth();
                    if (!token) {
                        return <Navigate to="/login" replace />;
                    }
                    return (
                        <Box sx={{ display: 'flex' }}>
                            <Sidebar />
                            <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
                                <Outlet />
                            </Box>
                        </Box>
                    );
                };
                
                const AdminRoutes = () => {
                    const { user } = useAuth();
                    return user?.role === 'Admin' ? <Outlet /> : <Navigate to="/" replace />;
                };
                
                const OperatorRoutes = () => {
                    const { user } = useAuth();
                    const isAllowed = user?.role === 'Admin' || user?.role === 'Operator';
                    return isAllowed ? <Outlet /> : <Navigate to="/" replace />;
                };
                
                // --- Main App Component ---
                function App() {
                    return (
                        // ✅ Wrap the content in a React Fragment
                        <>
                            {/* ✅ Place the Toaster component here */}
                            <Toaster
                                position="top-right"
                                toastOptions={{
                                    style: {
                                        background: '#333',
                                        color: '#fff',
                                    },
                                }}
                            />
                            <Routes>
                                {/* Public routes */}
                                <Route path="/login" element={<LoginPage />} />
                                <Route path="/request-access" element={<RequestAccessPage />} />
                                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                
                                {/* --- Protected Routes --- */}
                                <Route element={<ProtectedLayout />}>
                                    <Route path="/" element={<FleetOverviewPage />} />
                                    <Route path="/dashboard" element={<DashboardPage />} />
                                    <Route path="/profile" element={<ProfilePage />} />
                
                                    {/* Routes for Operators and Admins */}
                                    <Route element={<OperatorRoutes />}>
                                        <Route path="/bilan-predictor" element={<BilanPredictorPage />} />
                                        <Route path="/live-bilan" element={<LiveBilanPage />} />
                                    </Route>
                
                                    {/* Routes for Admins only */}
                                    <Route element={<AdminRoutes />}>
                                        <Route path="/settings" element={<SettingsPage />} />
                                    </Route>
                                </Route>
                                
                                {/* Fallback route for any other path */}
                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        </>
                    );
                }
                
                export default App;
                ```
                
            - App.css (file)
                
                ```jsx
                /* src/App.css */
                
                /* A simple rule to add a bottom border to main page titles */
                .page-header {
                    border-bottom: 1px solid #333;
                    padding-bottom: 16px;
                    margin-bottom: 24px;
                }
                
                /* --- ✅ NEW: Custom Button Styles --- */
                
                /* Base style for all custom buttons */
                .custom-btn {
                    padding: 8px 16px;
                    border-radius: 8px;
                    border: 1px solid transparent;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s ease-in-out;
                    font-size: 0.9rem;
                }
                
                /* Style for primary actions (e.g., Save, Create) */
                .btn-primary {
                    background-color: #367CF7; /* Accent Blue */
                    color: #fff;
                }
                .btn-primary:hover {
                    background-color: #2a68d1;
                }
                
                /* Style for destructive actions (e.g., Delete) */
                .btn-danger {
                    background-color: #4a2a2a;
                    color: #f44336;
                    border: 1px solid #f44336;
                }
                .btn-danger:hover {
                    background-color: #f44336;
                    color: #fff;
                }
                
                /* --- ✅ NEW: Custom Table Styles for Bilan Predictor --- */
                .bilan-table th {
                    background-color: #2a2a2a !important;
                    font-weight: bold !important;
                    color: #E0E0E0 !important;
                }
                
                .bilan-table .action-cell {
                    display: flex;
                    gap: 8px;
                    justify-content: center;
                }
                
                /* in src/App.css */
                
                /* ✅ Replace the old rule with this one */
                .MuiInputLabel-root.Mui-focused {
                    /* This ensures the label text is the primary blue color when focused */
                    color: #367CF7 !important;
                }
                
                .MuiOutlinedInput-root:not(.Mui-focused) .MuiInputLabel-root {
                    /* When not focused, give it a background that matches the input field */
                    background-color: #1E1E1E; /* This MUST match your theme's 'paper' color */
                    padding: 0 4px;
                }
                ```
                
            - main.tsx (file)
                
                ```jsx
                import React from 'react';
                import ReactDOM from 'react-dom/client';
                import { BrowserRouter } from 'react-router-dom';
                import App from './App.tsx';
                import { AuthProvider } from './context/AuthContext';
                import { CustomThemeProvider } from './context/ThemeContext.tsx'; // Import new provider
                import CssBaseline from '@mui/material/CssBaseline';
                import './index.css';
                
                ReactDOM.createRoot(document.getElementById('root')!).render(
                  <React.StrictMode>
                    <BrowserRouter>
                      <AuthProvider>
                        <CustomThemeProvider> {/* Use the new provider */}
                          <CssBaseline />
                          <App />
                        </CustomThemeProvider>
                      </AuthProvider>
                    </BrowserRouter>
                  </React.StrictMode>,
                );
                ```
                
            - index.css (file)
                
                ```jsx
                /* src/index.css */
                
                /* ----------------------------
                   Base variables & fallback
                   ---------------------------- */
                :root {
                  --bg-gradient: linear-gradient(120deg, #0f172a, #1e293b, #334155, #1e293b, #0f172a); /* default */
                  --bg-size: 300% 300%;
                  --wave-animation: wave 20s ease-in-out infinite;
                  --text-color: #E0E0E0;
                  --font-family: 'Roboto', sans-serif;
                  --overlay: radial-gradient(circle at top left, rgba(255,255,255,0.03), transparent 70%);
                  --fallback-bg-color: #121212;
                }
                
                /* ----------------------------
                   Wave keyframes (multi-step)
                   ---------------------------- */
                @keyframes wave {
                  0% {
                    background-position: 0% 50%;
                    background-size: 200% 200%;
                  }
                  25% {
                    background-position: 50% 100%;
                    background-size: 220% 220%;
                  }
                  50% {
                    background-position: 100% 50%;
                    background-size: 200% 200%;
                  }
                  75% {
                    background-position: 50% 0%;
                    background-size: 220% 220%;
                  }
                  100% {
                    background-position: 0% 50%;
                    background-size: 200% 200%;
                  }
                }
                
                /* ----------------------------
                   Global body style
                   ---------------------------- */
                body {
                  margin: 0;
                  -webkit-font-smoothing: antialiased;
                  -moz-osx-font-smoothing: grayscale;
                
                  font-family: var(--font-family);
                  color: var(--text-color);
                  background-color: var(--fallback-bg-color); /* fallback for very old browsers */
                
                  /* use the CSS variable that themes override */
                  background: var(--bg-gradient);
                  background-size: var(--bg-size);
                  background-attachment: fixed;
                  animation: var(--wave-animation);
                }
                
                /* ----------------------------
                   Theme selectors
                   Use either:
                     document.body.className = 'theme-grey'
                   OR
                     document.body.setAttribute('data-theme', 'grey')
                   ---------------------------- */
                
                /* Dark Blue (default-like) */
                body[data-theme="darkblue"],
                .theme-blue {
                  --bg-gradient: linear-gradient(120deg, #0f172a, #1e293b, #334155, #2563eb, #1a0f1f), var(--overlay);
                  --bg-size: 300% 300%, 200% 200%;
                  --wave-animation: wave 25s ease-in-out infinite, wave 40s linear infinite;
                }
                
                /* Blue (alias for convenience) */
                body[data-theme="blue"],
                .theme-blue { /* same as darkblue for compatibility */
                  --bg-gradient: linear-gradient(120deg, #0f172a, #1e293b, #334155, #2563eb, #1a0f1f), var(--overlay);
                  --bg-size: 300% 300%, 200% 200%;
                  --wave-animation: wave 25s ease-in-out infinite, wave 40s linear infinite;
                }
                
                /* Green Tech */
                body[data-theme="green"],
                .theme-green {
                  --bg-gradient: linear-gradient(120deg, #0d1b1e, #1b3a4b, #2c5364, #1b3a4b), radial-gradient(circle at bottom right, rgba(255,255,255,0.03), transparent 70%);
                  --bg-size: 350% 350%, 200% 200%;
                  --wave-animation: wave 22s ease-in-out infinite, wave 38s linear infinite;
                }
                
                /* Purple (subtle galaxy) */
                body[data-theme="purple"],
                .theme-purple {
                  --bg-gradient: linear-gradient(120deg, #1a0f1f, #2a1b3d, #3f2b5a, #2a1b3d), radial-gradient(circle at center, rgba(255,255,255,0.03), transparent 70%);
                  --bg-size: 320% 320%, 220% 220%;
                  --wave-animation: wave 28s ease-in-out infinite, wave 45s linear infinite;
                }
                
                /* Red / industrial */
                body[data-theme="red"],
                .theme-red {
                  --bg-gradient: linear-gradient(120deg, #1a0f0f, #2a1b1b, #3a2626, #2a1b1b), radial-gradient(circle at center, rgba(255,255,255,0.02), transparent 70%);
                  --bg-size: 300% 300%, 200% 200%;
                  --wave-animation: wave 30s ease-in-out infinite, wave 50s linear infinite;
                }
                
                /* Grey Theme (subtle breathing waves) */
                body[data-theme="grey"],
                .theme-grey {
                  --bg-gradient: linear-gradient(120deg, #0f0f0f, #1a1a1a, #222222, #1a1a1a, #0f0f0f), radial-gradient(circle at center, rgba(255,255,255,0.02), transparent 70%);
                  --bg-size: 500% 500%, 300% 300%;
                  --wave-animation: wave 40s ease-in-out infinite, wave 60s linear infinite;
                }
                
                /* 🌊 Ocean */
                body[data-theme="ocean"],
                .theme-ocean {
                  --bg-gradient: linear-gradient(120deg, #0f2027, #203a43, #2c5364, #38bdf8, #0ea5e9),
                                 radial-gradient(circle at bottom right, rgba(255,255,255,0.05), transparent 70%);
                  --bg-size: 350% 350%, 200% 200%;
                  --wave-animation: wave 20s ease-in-out infinite, wave 35s linear infinite;
                }
                
                /* 🌇 Sunset */
                body[data-theme="sunset"],
                .theme-sunset {
                  --bg-gradient: linear-gradient(120deg, #ff7e5f, #feb47b, #ff9a9e, #fad0c4, #fbc2eb),
                                 radial-gradient(circle at center, rgba(255,255,255,0.1), transparent 80%);
                  --bg-size: 400% 400%, 250% 250%;
                  --wave-animation: wave 30s ease-in-out infinite, wave 50s linear infinite;
                }
                
                /* Optional: a quick accessible "flat" fallback theme */
                body[data-theme="flat"],
                .theme-flat {
                  --bg-gradient: linear-gradient(180deg, #121212, #0f0f0f);
                  --bg-size: 100% 100%;
                  --wave-animation: none;
                }
                
                ```
                
            - theme.ts (file)
                
                ```jsx
                // in src/theme.ts
                import { createTheme } from '@mui/material/styles';
                
                const theme = createTheme({
                  palette: {
                    mode: 'dark',
                    primary: {
                      main: '#367CF7', // A vibrant blue for primary actions
                    },
                    secondary: {
                      main: '#6C757D', // A neutral gray for secondary elements
                    },
                    background: {
                      default: '#121212', // A very dark, soft black for the main background
                      paper: '#1E1E1E',   // A slightly lighter shade for cards and surfaces
                    },
                    text: {
                      primary: '#E0E0E0', // A light gray for primary text, not pure white
                      secondary: '#B0B0B0', // A dimmer gray for secondary text
                    },
                    error: {
                      main: '#F44336',
                    },
                    success: {
                        main: '#4CAF50',
                    }
                  },
                  typography: {
                    fontFamily: "'Inter', sans-serif", // Set the default font
                    h1: { fontSize: '2.5rem', fontWeight: 700 },
                    h2: { fontSize: '2rem', fontWeight: 700 },
                    h3: { fontSize: '1.5rem', fontWeight: 500 },
                    body1: { fontSize: '1rem' },
                  },
                  // --- Component Overrides ---
                  // This is where we customize the default look of MUI components
                  components: {
                    MuiButton: {
                      styleOverrides: {
                        root: {
                          textTransform: 'none', // Use normal case for buttons, not all caps
                          borderRadius: '8px',   // Slightly more rounded corners
                          fontWeight: 500,
                        },
                      },
                    },
                    MuiCard: {
                      styleOverrides: {
                        root: {
                          borderRadius: '12px', // More rounded corners for cards
                          border: '1px solid #333',
                        },
                      },
                    },
                    MuiOutlinedInput: {
                        styleOverrides: {
                            root: {
                                // Style for text fields and select dropdowns
                                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                    borderColor: '#367CF7', // Use primary blue on focus
                                },
                            }
                        }
                    }
                  },
                });
                
                export default theme;
                ```
                
        - .env (file)
            
            ```jsx
            # Frontend/my-energy-platform/.env
            VITE_API_BASE_URL=/api
            REACT_APP_GRAFANA_BASE_URL=http://localhost:3000
            
            #REACT_APP_GRAFANA_BASE_URL=https://yourdomain.com # Use this for production
            ```
            
        - Dockerfile (file/no file extention)
            
            ```jsx
            # Stage 1: Build the React Application
            FROM node:20-alpine AS build
            
            # Set the working directory
            WORKDIR /usr/src/app
            
            # Copy package.json and package-lock.json
            COPY package*.json ./
            
            # Install dependencies
            RUN npm install
            
            # Copy the rest of the application source code
            COPY . .
            
            # Build the application for production
            RUN npm run build
            
            # Stage 2: Serve the application with Nginx
            FROM nginx:stable-alpine
            
            # Copy the built files from the 'build' stage
            COPY --from=build /usr/src/app/dist /usr/share/nginx/html
            
            # ✅ FIX: Copy the nginx configuration directly into the image
            COPY .nginx/nginx.conf /etc/nginx/conf.d/default.conf
            
            # When the container starts, nginx will automatically serve the files.
            # Expose port 80 for the Nginx server
            EXPOSE 80
            
            # The default nginx command will start the server
            CMD ["nginx", "-g", "daemon off;"]
            ```
            
        - index.html (file)
            
            ```jsx
            <!doctype html>
            <html lang="en">
            <head>
              <meta charset="UTF-8" />
              <link rel="icon" type="image/svg+xml" href="/accent_logo.png" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>Cursen Energy Platform</title>
            
              <link rel="preconnect" href="https://fonts.googleapis.com">
              <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
              <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap" rel="stylesheet">
            </head>
              <body>
                <div id="root"></div>
                <script type="module" src="/src/main.tsx"></script>
              </body>
            </html>
            
            ```
            
- Cloud-infrastructure
    - Docker-deploying-mosquitto //(folder)
        - graffana_data //(folder)
            
            automatic logs generated by graffana
            
        - influxdb_data //(folder)
            
            stuff generated automatically by the influx container, we didn’t do stuff in here, we only changed the influx db as a service in docker-compose.yml
            
        - mosquitto //(folder)
            - config //(folder)
                - mosquitto.conf //(file)
                    
                    ```bash
                    # Enable persistence to ensure that retained messages and client session data
                    # survive container restarts.
                    persistence true
                    persistence_location /mosquitto/data/
                    
                    # Configure logging to a file for easier debugging.
                    log_dest file /mosquitto/log/mosquitto.log
                    
                    # Instruct Mosquitto to listen for connections on port 1883 from ANY network 
                    # interface (localhost, WiFi IP, etc.). This is essential for Docker.
                    listener 1883 0.0.0.0
                    
                    # Deny anonymous connections to enforce authentication.
                    allow_anonymous false
                    
                    # Specify the path to the password file. Must match the file you create.
                    password_file /mosquitto/config/password.txt
                    ```
                    
                - password.txt //(generated by “docker run -it --rm -v "%cd%\mosquitto\config:/mosquitto/config" eclipse-mosquitto mosquitto_passwd -c /mosquitto/config/password.txt Eyet-mosquitto”)
                    
                    ```bash
                    Eyet-mosquitto:$7$101$FDo1igZlK4irqXNy$xIRb4c7qEbBeKv31uD5Rqt3eF5PMJStGv14RLfESEzxhjJ6lZieJD2SMUmS2yQ7BDL9JGjoN5bshinEifVXkPA==
                    
                    ```
                    
            - data  //(folder)
            - log  //(folder)
        - .env //(file)
            
            ```jsx
            # .env file for the application
            
            JWT_SECRET="k3j4b5k3j-SDFjbsd87b_dshb!@#87dsfbjSDf-d99dfg"
            EMAIL_USER="eyettt04@gmail.com"
            EMAIL_PASS="jkaclrjwxssjypmr"
            
            CLIENT_URL=http://localhost:5173
            
            # The admin token for InfluxDB
            INFLUX_TOKEN="my-super-strong-token"
            INFLUX_ORG="my-org"
            INFLUX_BUCKET="my-bucket"
            ```
            
        - .env.production //(file)
            
            ```jsx
            # in Cloud-Infrastructure/Docker-deploying-mosquitto/.env.production
            
            # --- Production Secrets ---
            
            # Generate a new, very long, random string for your live application
            JWT_SECRET="YOUR_NEW_PRODUCTION_SUPER_SECRET_JWT_KEY"
            
            # Your Gmail account for sending emails
            EMAIL_USER="eyettt04@gmail.com"
            # The 16-character App Password from your Google Account
            EMAIL_PASS="your_production_16_character_app_password"
            
            # The public URL of your frontend (e.g., your server's IP or domain)
            CLIENT_URL=http://your_server_ip:5173
            
            # A new, strong admin token for InfluxDB
            INFLUX_TOKEN="YOUR_NEW_PRODUCTION_INFLUXDB_TOKEN"
            ```
            
        - docker-compose.yml //(file)
            
            ```bash
            services:
              # --- Service 1: The MQTT Broker ---
              mosquitto:
                image: eclipse-mosquitto:latest
                container_name: mosquitto-broker
                ports:
                  - "1883:1883"
                volumes:
                  - ./mosquitto/config:/mosquitto/config
                  - ./mosquitto/data:/mosquitto/data
                  - ./mosquitto/log:/mosquitto/log
                restart: unless-stopped
                networks:
                  - app-network
            
              # --- Service 2: The Time-Series Database ---
              influxdb:
                image: influxdb:latest
                container_name: influxdb
                ports:
                  - "8086:8086"
                volumes:
                  - ./influxdb_data:/var/lib/influxdb2
                environment:
                  - DOCKER_INFLUXDB_INIT_MODE=setup
                  - DOCKER_INFLUXDB_INIT_USERNAME=my-user
                  - DOCKER_INFLUXDB_INIT_PASSWORD=my-super-secret-password
                  - DOCKER_INFLUXDB_INIT_ORG=my-org
                  - DOCKER_INFLUXDB_INIT_BUCKET=3-phase-data
                  - DOCKER_INFLUXDB_INIT_ADMIN_TOKEN=my-super-strong-token
                healthcheck:
                  test: ["CMD", "influx", "ping"]
                  interval: 10s
                  timeout: 5s
                  retries: 5
                  start_period: 20s
                restart: unless-stopped
                networks:
                  - app-network
            
              # --- Service 3: The Visualization Dashboard ---
              grafana:
                image: grafana/grafana-oss:latest
                container_name: grafana
                ports:
                  - "3000:3000"
                volumes:
                  - ./grafana_data:/var/lib/grafana
                environment:
                  - GF_SECURITY_ALLOW_EMBEDDING=true
                  - GF_AUTH_ANONYMOUS_ENABLED=true
                  - GF_AUTH_ANONYMOUS_ORG_ROLE=Viewer
                  - GF_SERVER_ROOT_URL=http://localhost:3000
                  - GF_AUTH_CORS_ALLOWED_ORIGINS=http://localhost:5173
                restart: unless-stopped
                networks:
                  - app-network
            
            # --- Service 4: The Application Database ---
              mongo:
                image: mongo:latest
                container_name: mongodb
                restart: unless-stopped
                ports: # <-- THIS IS THE FIX
                  - "27017:27017" # <-- Exposes the database port to localhost
                volumes:
                  - ./mongo_data:/data/db
                # NEW: Add credentials for the database itself
                environment:
                  - MONGO_INITDB_ROOT_USERNAME=mongoadmin
                  - MONGO_INITDB_ROOT_PASSWORD=secret
                healthcheck:
                  test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
                  interval: 10s
                  timeout: 5s
                  retries: 5
                  start_period: 20s
                networks:
                  - app-network
            
              # --- Service 5: Database Management UI  ---
              mongo-express:
                image: mongo-express:latest
                container_name: mongo-express
                restart: unless-stopped
                ports:
                  - "8081:8081"
                # NEW: Add credentials for Mongo Express to connect to Mongo
                environment:
                  - ME_CONFIG_MONGODB_SERVER=mongo
                  - ME_CONFIG_MONGODB_ADMINUSERNAME=mongoadmin
                  - ME_CONFIG_MONGODB_ADMINPASSWORD=secret
                  - ME_CONFIG_BASICAUTH_USERNAME=mexpressadmin # Login for the website itself
                  - ME_CONFIG_BASICAUTH_PASSWORD=mexpresspass   # Login for the website itself
                depends_on:
                  - mongo
                networks:
                  - app-network
            
              # --- Service 6: Your Backend API Server ---
              api-server:
                build:
                  context: ../../Backend/Data-consumer # Path to your Node.js app
                container_name: api-server
                restart: unless-stopped
                # The port is no longer exposed to the host machine.
                # All traffic now goes through the Nginx proxy in the frontend container.
                # ports:
                #   - "3001:3001" 
                environment:
                  # Pass your JWT_SECRET to the container
                  - JWT_SECRET=${JWT_SECRET}      
                  - EMAIL_USER=${EMAIL_USER}     # <-- ADD THIS LINE
                  - EMAIL_PASS=${EMAIL_PASS}     # <-- ADD THIS LINE
                  - CLIENT_URL=${CLIENT_URL}
                depends_on:
                  mongo:
                    condition: service_healthy
                  influxdb:
                    condition: service_healthy
                  mosquitto:
                    condition: service_started
                networks:
                  - app-network
            
              # --- Service 7: Frontend Service ---
              frontend:
                container_name: frontend
                build:
                  context: ../../Frontend/my-energy-platform # Path to your React app
                  dockerfile: Dockerfile
                ports:
                  - "5173:80" # Map host port 5173 to the container's Nginx port 80
                #volumes:
                  # Mount our custom Nginx config into the container
                #  - ../../Frontend/my-energy-platform/.nginx/nginx.conf:/etc/nginx/conf.d/default.conf
                depends_on:
                  - api-server
                networks:
                  - app-network
            
            # --- Define the custom network ---
            networks:
              app-network:
                driver: bridge
            
            # --- Define named volumes for data persistence ---
            volumes:
              influxdb_data:
              grafana_data:
              mongo_data:
            ```
            
- Backend
    - Data-consumer
        - src (folder)
            - services (folder)
                - bilanService.js (file)
                    
                    ```jsx
                    // bilanService.js
                    
                    function calculatePredictiveBilan(equipmentList, coefficients) {
                      const { ku, ks, kr } = coefficients;
                    
                      if (!equipmentList || !ku || !ks || !kr) {
                        throw new Error('Invalid input: Missing equipment list or coefficients.');
                      }
                    
                      // P_total = Σ (Quantity * Pn * Ku * Ks)
                      const totalActivePowerW = equipmentList.reduce((sum, item) => {
                        return sum + (item.quantity * item.powerW * ku * ks);
                      }, 0);
                    
                      // Q_total = Σ (P_calc * tan(acos(cosφ)))
                      const totalReactivePowerVAR = equipmentList.reduce((sum, item) => {
                        const pCalc = item.quantity * item.powerW * ku * ks;
                        const validPowerFactor = Math.max(-1, Math.min(1, item.powerFactor));
                        const qCalc = pCalc * Math.tan(Math.acos(validPowerFactor));
                        return sum + qCalc;
                      }, 0);
                      
                      // S_total = sqrt(P_total² + Q_total²)
                      const totalApparentPowerVA = Math.sqrt(
                        Math.pow(totalActivePowerW, 2) + Math.pow(totalReactivePowerVAR, 2)
                      );
                        
                      // S_design = S_total * Kr
                      const designApparentPowerVA = totalApparentPowerVA * kr;
                    
                      return {
                        totalActivePowerW,
                        totalReactivePowerVAR,
                        totalApparentPowerVA,
                        designApparentPowerVA,
                      };
                    }
                    
                    module.exports = { calculatePredictiveBilan };
                    ```
                    
                - liveBilanService.js (file)
                    
                    ```jsx
                    // backend/Data-consumer/src/services/liveBilanService.js
                    const { InfluxDB } = require('@influxdata/influxdb-client');
                    
                    async function executeBilanQuery(queryApi, fluxQuery) {
                      const results = {};
                      await new Promise((resolve, reject) => {
                        queryApi.queryRows(fluxQuery, {
                          next(row, tableMeta) {
                            const o = tableMeta.toObject(row);
                            // Group results by machine name
                            if (!results[o.machine_name]) {
                              results[o.machine_name] = { machine_name: o.machine_name };
                            }
                            // Add the metric to the correct machine
                            results[o.machine_name][o.metric] = o._value;
                          },
                          error(error) {
                            console.error('Error executing Live Bilan query:', error);
                            reject(error);
                          },
                          complete() {
                            console.log('Live Bilan analysis finished successfully.');
                            resolve();
                          },
                        });
                      });
                      return Object.values(results);
                    }
                    
                    // These two functions call the new, more robust query generator
                    async function analyzeMachinePerformance(queryApi, bucket, machineName, startTime, endTime) {
                      const fluxQuery = createFluxQuery(bucket, startTime, endTime, `|> filter(fn: (r) => r.machine_name == "${machineName}")`);
                      return executeBilanQuery(queryApi, fluxQuery);
                    }
                    
                    async function analyzeAllMachines(queryApi, bucket, startTime, endTime) {
                      const fluxQuery = createFluxQuery(bucket, startTime, endTime, ""); // No machine filter
                      return executeBilanQuery(queryApi, fluxQuery);
                    }
                    
                    // NEW: More robust, simplified query generator without pivot()
                    function createFluxQuery(bucket, startTime, endTime, machineFilter) {
                      const priceDay = 0.290;
                      const priceSummerPeak = 0.417;
                      const priceEveningPeak = 0.377;
                      const priceNight = 0.222;
                    
                      return `
                        import "timezone"
                        import "date"
                        option location = timezone.location(name: "Africa/Tunis")
                    
                        data = from(bucket: "${bucket}")
                          |> range(start: ${startTime}, stop: ${endTime})
                          |> filter(fn: (r) => r._measurement == "power_metrics")
                          ${machineFilter} // Apply machine filter here
                    
                        data_grouped = data |> group(columns: ["machine_name"])
                    
                        peakVA = data_grouped |> filter(fn: (r) => r.group == "totals" and r._field == "total_apparent_power") |> max() |> map(fn: (r) => ({ machine_name: r.machine_name, _value: r._value / 1000.0, metric: "peak_kVA" }))
                        avgPF = data_grouped |> filter(fn: (r) => r.group == "totals" and r._field == "total_power_factor") |> mean() |> map(fn: (r) => ({ machine_name: r.machine_name, _value: r._value, metric: "avg_power_factor" }))
                        
                        energyData = data_grouped |> filter(fn: (r) => r.group == "energy" and r._field == "active_energy") |> difference(nonNegative: true)
                        
                        totalKWh = energyData |> sum() |> map(fn: (r) => ({ machine_name: r.machine_name, _value: r._value / 1000.0, metric: "total_kWh" }))
                          
                        totalCost = energyData
                          |> map(fn: (r) => {
                              month = date.month(t: r._time)
                              hour = date.hour(t: r._time)
                              currentPrice = if month >= 6 and month <= 8 then
                                if hour >= 8 and hour < 14 then ${priceSummerPeak} else if hour >= 19 and hour < 22 then ${priceEveningPeak} else if (hour >= 6 and hour < 8) or (hour >= 14 and hour < 19) then ${priceDay} else ${priceNight}
                              else
                                if hour >= 18 and hour < 21 then ${priceEveningPeak} else if hour >= 7 and hour < 18 then ${priceDay} else ${priceNight}
                              return {r with _value: (r._value / 1000.0) * currentPrice}
                          })
                          |> sum()
                          |> map(fn: (r) => ({ machine_name: r.machine_name, _value: r._value, metric: "total_cost_dnt" }))
                    
                        union(tables: [peakVA, avgPF, totalKWh, totalCost])
                      `;
                    }
                    
                    module.exports = { analyzeMachinePerformance, analyzeAllMachines };
                    ```
                    
                - emailService.js (file)
                    
                    ```jsx
                    const nodemailer = require('nodemailer');
                    
                    const transporter = nodemailer.createTransport({
                      service: 'gmail',
                      auth: {
                        user: process.env.EMAIL_USER,
                        pass: process.env.EMAIL_PASS,
                      },
                    });
                    
                    const sendAccessRequestEmail = async (details) => {
                      const mailOptions = {
                        // FIX: Changed this line to add a display name
                        from: `Energy Platform <${process.env.EMAIL_USER}>`, 
                        to: process.env.EMAIL_USER, // Send the email to yourself
                        subject: 'New Access Request for Energy Platform',
                        html: `
                          <h1>New Access Request</h1>
                          <p><strong>Company:</strong> ${details.companyName}</p>
                          <p><strong>Location:</strong> ${details.companyLocation}</p>
                          <p><strong>Contact Email:</strong> ${details.email}</p>
                          <p><strong>Contact Info:</strong> ${details.contactInfo}</p>
                        `,
                      };
                    
                      try {
                        await transporter.sendMail(mailOptions);
                        console.log('Access request email sent successfully.');
                      } catch (error) {
                        console.error('Error sending email:', error);
                        throw error;
                      }
                    };
                    
                    const sendPasswordResetEmail = async (email, token) => {
                        const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
                        
                        const mailOptions = {
                            from: `Energy Platform <${process.env.EMAIL_USER}>`,
                            to: email,
                            subject: 'Password Reset Request for Energy Platform',
                            html: `
                                <p>You are receiving this email because you (or someone else) have requested the reset of the password for your account.</p>
                                <p>Please click on the following link, or paste this into your browser to complete the process:</p>
                                <p><a href="${resetUrl}">${resetUrl}</a></p>
                                <p>This link will expire in one hour.</p>
                                <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
                            `,
                        };
                    
                        try {
                            await transporter.sendMail(mailOptions);
                            console.log('Password reset email sent successfully.');
                        } catch (error) {
                            console.error('Error sending password reset email:', error);
                            throw error;
                        }
                    };
                    
                    // ✅ EXPORT THE NEW FUNCTION
                    module.exports = { sendAccessRequestEmail, sendPasswordResetEmail };
                    ```
                    
            - routes (folder)
                - auth.js (file)
                    
                    ```jsx
                    // backend/Data-consumer/src/routes/auth.js
                    const express = require('express');
                    const bcrypt = require('bcryptjs');
                    const jwt = require('jsonwebtoken');
                    const crypto = require('crypto'); // Import for token generation
                    const User = require('../models/User');
                    const Organization = require('../models/Organization');
                    const { protect } = require('../middleware/authMiddleware');
                    const { sendPasswordResetEmail } = require('../services/emailService');
                    
                    const router = express.Router();
                    
                    // This reads the secret from your .env file locally, or from the cloud provider in production.
                    const JWT_SECRET = process.env.JWT_SECRET;
                    
                    // --- REGISTRATION ENDPOINT ---
                    router.post('/register', async (req, res) => {
                      const { email, password } = req.body;
                      try {
                        // NEW: Check if the secret key is loaded
                        if (!JWT_SECRET) {
                          throw new Error('JWT_SECRET is not defined in environment variables.');
                        }
                        const existingUser = await User.findOne({ email });
                        if (existingUser) {
                          return res.status(400).json({ error: 'User already exists' });
                        }
                        
                        const defaultOrg = await Organization.findOne({ name: 'Default Org' });
                        if (!defaultOrg) {
                          return res.status(500).json({ error: 'Default organization not found. Please seed the database.' });
                        }
                    
                        const hashedPassword = await bcrypt.hash(password, 10);
                        const user = new User({ 
                            email, 
                            password: hashedPassword, 
                            organization: defaultOrg._id 
                        });
                        await user.save();
                        res.status(201).json({ message: 'User registered successfully' });
                      } catch (error) {
                        console.error("Registration error:", error.message);
                        res.status(500).json({ error: 'Server error' });
                      }
                    });
                    
                    // --- LOGIN ENDPOINT ---
                    router.post('/login', async (req, res) => {
                      const { email, password } = req.body;
                      try {
                        // NEW: Check if the secret key is loaded
                        if (!JWT_SECRET) {
                          throw new Error('JWT_SECRET is not defined in environment variables.');
                        }
                        const user = await User.findOne({ email });
                        if (!user) {
                          return res.status(400).json({ error: 'Invalid credentials' });
                        }
                    
                        const isMatch = await bcrypt.compare(password, user.password);
                        if (!isMatch) {
                          return res.status(400).json({ error: 'Invalid credentials' });
                        }
                    
                        // ✅ ADD THIS LINE to see exactly what is going into the token
                        console.log('User object for token payload:', { userId: user._id, role: user.role, orgId: user.organization });
                    
                        const token = jwt.sign(
                          { userId: user._id, role: user.role, orgId: user.organization },
                          JWT_SECRET,
                          { expiresIn: '24h' }
                        );
                            // FIX: Send back a 'user' object along with the token
                        res.json({ 
                          token, 
                          user: {
                            _id: user._id,
                            email: user.email,
                            role: user.role,
                            themePreference: user.themePreference
                          } 
                        });
                      } catch (error) {
                        console.error("Login error:", error.message);
                        res.status(500).json({ error: 'Server error' });
                      }
                    });
                    
                    // --- CHANGE PASSWORD (for logged-in users) ---
                    router.put('/change-password', protect, async (req, res) => {
                        const { oldPassword, newPassword } = req.body;
                        if (!oldPassword || !newPassword) {
                            return res.status(400).json({ error: 'Please provide old and new passwords.' });
                        }
                        try {
                            const user = await User.findById(req.user.userId);
                            if (!user) {
                                return res.status(404).json({ error: 'User not found.' });
                            }
                            const isMatch = await bcrypt.compare(oldPassword, user.password);
                            if (!isMatch) {
                                return res.status(401).json({ error: 'Invalid credentials. Old password does not match.' });
                            }
                            user.password = await bcrypt.hash(newPassword, 10);
                            await user.save();
                            res.status(200).json({ message: 'Password updated successfully.' });
                        } catch (error) {
                            res.status(500).json({ error: 'Server error while changing password.' });
                        }
                    });
                    
                    // --- FORGOT PASSWORD ---
                    router.post('/forgot-password', async (req, res) => {
                        try {
                            const { email } = req.body;
                            const user = await User.findOne({ email });
                            if (!user) {
                                return res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' });
                            }
                            const resetToken = crypto.randomBytes(20).toString('hex');
                            user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
                            user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
                            await user.save();
                            await sendPasswordResetEmail(user.email, resetToken);
                            res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' });
                        } catch (error) {
                            console.error('🔥 NODEMAILER ERROR:', error); 
                            res.status(500).json({ error: 'Server error while processing forgot password request.' });
                        }
                    });
                    
                    // --- RESET PASSWORD ---
                    router.post('/reset-password/:token', async (req, res) => {
                        try {
                            const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
                            const user = await User.findOne({
                                resetPasswordToken: hashedToken,
                                resetPasswordExpires: { $gt: Date.now() }
                            });
                            if (!user) {
                                return res.status(400).json({ error: 'Password reset token is invalid or has expired.' });
                            }
                            user.password = await bcrypt.hash(req.body.password, 10);
                            user.resetPasswordToken = undefined;
                            user.resetPasswordExpires = undefined;
                            await user.save();
                            res.status(200).json({ message: 'Password has been successfully reset.' });
                        } catch (error) {
                            res.status(500).json({ error: 'Server error while resetting password.' });
                        }
                    });
                    
                    module.exports = router;
                    ```
                    
                - machines.js (file)
                    
                    ```jsx
                    // in Backend/Data-consumer/src/routes/machines.js
                    
                    const express = require('express');
                    const { protect, isAdmin, isOperatorOrAdmin, canViewData } = require('../middleware/authMiddleware');
                    const Organization = require('../models/Organization');
                    const Machine = require('../models/Machine');
                    const User = require('../models/User');
                    
                    const router = express.Router();
                    
                    // GET /api/machines - Get all machines for the logged-in user's organization
                    router.get('/', protect, canViewData, async (req, res) => {
                        try {
                            // --- START DEBUG LOGS ---
                            console.log("--- [ machines.js ] Attempting to fetch machines for userId:", req.user.userId);
                    
                            const user = await User.findById(req.user.userId);
                            if (!user) {
                                console.error("--- [ machines.js ] ❌ FAILURE: User not found in database for ID:", req.user.userId);
                                return res.status(404).json({ error: 'User associated with token not found.' });
                            }
                            console.log("--- [ machines.js ] ✅ SUCCESS: Found user. Organization ID is:", user.organization);
                    
                            const org = await Organization.findById(user.organization);
                            if (!org) {
                                console.error("--- [ machines.js ] ❌ FAILURE: Organization not found for ID:", user.organization);
                                return res.status(404).json({ error: 'Organization not found.' });
                            }
                            console.log("--- [ machines.js ] ✅ SUCCESS: Found organization:", org.name);
                    
                            if (!org.machines || org.machines.length === 0) {
                                console.warn("--- [ machines.js ] ⚠️ WARNING: The 'machines' array in this organization is empty or missing.");
                                return res.status(200).json([]); // Return empty array if no machines are listed
                            }
                            console.log("--- [ machines.js ] ✅ SUCCESS: Organization has machine IDs to find:", org.machines);
                            
                            const machines = await Machine.find({ 'machineId': { $in: org.machines } });
                            console.log("--- [ machines.js ] ✅ SUCCESS: MongoDB query found", machines.length, "matching machine documents.");
                            // --- END DEBUG LOGS ---
                            
                            res.status(200).json(machines);
                    
                        } catch (error) {
                            console.error("--- [ machines.js ] 🔥 CRITICAL ERROR during fetch:", error);
                            res.status(500).json({ error: 'Failed to retrieve machine list due to a server error.' });
                        }
                    });
                    
                    // The PUT route remains the same
                    router.put('/:machineId', protect, isAdmin, async (req, res) => {
                        try {
                            const { displayName } = req.body;
                            const machine = await Machine.findOneAndUpdate(
                                { machineId: req.params.machineId },
                                { displayName: displayName },
                                { new: true, upsert: true }
                            );
                            res.status(200).json(machine);
                        } catch (error) {
                            res.status(500).json({ error: 'Failed to update machine alias.' });
                        }
                    });
                    
                    module.exports = router;
                    ```
                    
                - profile.js (file)
                    
                    ```jsx
                    // in src/routes/profile.js
                    const express = require('express');
                    const { protect } = require('../middleware/authMiddleware');
                    const User = require('../models/User');
                    const router = express.Router();
                    
                    router.put('/theme', protect, async (req, res) => {
                        try {
                            const { theme } = req.body;
                            const user = await User.findById(req.user.userId);
                            if (user) {
                                user.themePreference = theme;
                                const updatedUser = await user.save();
                                
                                // ✅ FIX: Return the full user object to keep the frontend in sync
                                res.status(200).json({
                                    _id: updatedUser._id,
                                    email: updatedUser.email,
                                    role: updatedUser.role,
                                    themePreference: updatedUser.themePreference,
                                });
                            } else {
                                res.status(404).json({ error: 'User not found.' });
                            }
                        } catch (error) {
                            console.error('🔥 Error updating theme:', error);
                            res.status(500).json({ error: 'Server error updating theme.' });
                        }
                    });
                    
                    module.exports = router;
                    ```
                    
                - users.js (file)
                    
                    ```jsx
                    const express = require('express');
                    const bcrypt = require('bcryptjs');
                    const { protect, isAdmin } = require('../middleware/authMiddleware');
                    const User = require('../models/User');
                    const Organization = require('../models/Organization');
                    
                    const router = express.Router();
                    
                    // @desc    Get all users for the admin's organization
                    // @route   GET /api/users
                    // @access  Private/Admin
                    router.get('/', protect, isAdmin, async (req, res) => {
                        try {
                            const adminUser = await User.findById(req.user.userId);
                            // Find all users that belong to the same organization as the admin
                            const users = await User.find({ organization: adminUser.organization }).select('-password');
                            res.status(200).json(users);
                        } catch (error) {
                            res.status(500).json({ error: 'Failed to retrieve user list.' });
                        }
                    });
                    
                    // @desc    Create a new user for the admin's organization
                    // @route   POST /api/users
                    // @access  Private/Admin
                    router.post('/', protect, isAdmin, async (req, res) => {
                        const { email, password, role } = req.body;
                        if (!email || !password || !role) {
                            return res.status(400).json({ error: 'Please provide email, password, and role.' });
                        }
                    
                        try {
                            const adminUser = await User.findById(req.user.userId);
                            
                            const userExists = await User.findOne({ email });
                            if (userExists) {
                                return res.status(400).json({ error: 'User with that email already exists.' });
                            }
                    
                            const hashedPassword = await bcrypt.hash(password, 10);
                    
                            const user = new User({
                                email,
                                password: hashedPassword,
                                role,
                                organization: adminUser.organization // Assign to the admin's org
                            });
                    
                            const createdUser = await user.save();
                            res.status(201).json({
                                _id: createdUser._id,
                                email: createdUser.email,
                                role: createdUser.role,
                            });
                        } catch (error) {
                            res.status(500).json({ error: 'Failed to create user.' });
                        }
                    });
                    
                    // @desc    Update a user's role
                    // @route   PUT /api/users/:id
                    // @access  Private/Admin
                    router.put('/:id', protect, isAdmin, async (req, res) => {
                        const { role } = req.body;
                        try {
                            const user = await User.findById(req.params.id);
                            if (user) {
                                user.role = role || user.role;
                                const updatedUser = await user.save();
                                res.status(200).json({
                                    _id: updatedUser._id,
                                    email: updatedUser.email,
                                    role: updatedUser.role,
                                });
                            } else {
                                res.status(404).json({ error: 'User not found.' });
                            }
                        } catch (error) {
                            res.status(500).json({ error: 'Failed to update user role.' });
                        }
                    });
                    
                    // @desc    Delete a user
                    // @route   DELETE /api/users/:id
                    // @access  Private/Admin
                    router.delete('/:id', protect, isAdmin, async (req, res) => {
                        try {
                            const user = await User.findById(req.params.id);
                            if (user) {
                                await user.deleteOne();
                                res.status(200).json({ message: 'User removed successfully.' });
                            } else {
                                res.status(404).json({ error: 'User not found.' });
                            }
                        } catch (error) {
                            res.status(500).json({ error: 'Failed to delete user.' });
                        }
                    });
                    
                    module.exports = router;
                    ```
                    
            - models (folder)
                - Machine.js (file)
                    
                    ```jsx
                    const mongoose = require('mongoose');
                    
                    const MachineSchema = new mongoose.Schema({
                      // The unique ID from the firmware (e.g., "motor_1")
                      machineId: { 
                        type: String, 
                        required: true, 
                        unique: true 
                      },
                      // The friendly, human-readable name (e.g., "Main Workshop Compressor")
                      displayName: { 
                        type: String, 
                        default: '' 
                      },
                    });
                    
                    module.exports = mongoose.model('Machine', MachineSchema);
                    ```
                    
                - Organization.js (file)
                    
                    ```jsx
                    const mongoose = require('mongoose');
                    
                    const OrganizationSchema = new mongoose.Schema({
                      name: { type: String, required: true, unique: true },
                      machines: [{ type: String }] // An array of machineId strings
                    });
                    
                    module.exports = mongoose.model('Organization', OrganizationSchema);
                    ```
                    
                - User.js (file)
                    
                    ```jsx
                    // in src/models/User.js
                    const mongoose = require('mongoose');
                    
                    const UserSchema = new mongoose.Schema({
                      email: { type: String, required: true, unique: true },
                      password: { type: String, required: true },
                      role: { type: String, enum: ['Admin', 'Operator', 'Viewer'], default: 'Viewer' },
                      organization: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: 'Organization',
                        required: true
                      },
                      // ✅ ADD THESE TWO FIELDS
                      resetPasswordToken: { type: String },
                      resetPasswordExpires: { type: Date },
                      themePreference: { type: String, default: 'darkblue' } // ✅ Add this line
                    
                    });
                    
                    module.exports = mongoose.model('User', UserSchema);
                    ```
                    
            - middleware (folder)
                - authMiddleware.js
                    
                    ```jsx
                    const jwt = require('jsonwebtoken');
                    const JWT_SECRET = process.env.JWT_SECRET;
                    
                    const protect = (req, res, next) => {
                      let token;
                      if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
                        try {
                          token = req.headers.authorization.split(' ')[1];
                          const decoded = jwt.verify(token, JWT_SECRET);
                          
                          // ✅ ADD THIS LINE to see what the middleware gets
                          console.log('Decoded token in protect middleware:', decoded);
                    
                          req.user = decoded; // Attach user payload to the request
                          next();
                        } catch (error) {
                    
                          res.status(401).json({ error: 'Not authorized, token failed' });
                        }
                      }
                      if (!token) {
                        res.status(401).json({ error: 'Not authorized, no token' });
                      }
                    };
                    
                    const isAdmin = (req, res, next) => {
                        if (req.user && req.user.role === 'Admin') {
                            next();
                        } else {
                            res.status(403).json({ error: 'Not authorized as an Admin' });
                        }
                    };
                    
                    // ✅ ADD THIS NEW MIDDLEWARE FUNCTION
                    const isOperatorOrAdmin = (req, res, next) => {
                        if (req.user && (req.user.role === 'Operator' || req.user.role === 'Admin')) {
                            next();
                        } else {
                            res.status(403).json({ error: 'Not authorized for this resource.' });
                        }
                    };
                    
                    // ✅ ADD THIS NEW MIDDLEWARE
                    const canViewData = (req, res, next) => {
                        // This middleware only checks if a user is present after the 'protect' middleware has run.
                        // It allows any authenticated role (Admin, Operator, or Viewer) to proceed.
                        if (req.user) {
                            next();
                        } else {
                            res.status(403).json({ error: 'Not authorized for this resource.' });
                        }
                    };
                    
                    // ✅ EXPORT THE NEW FUNCTION
                    module.exports = { protect, isAdmin, isOperatorOrAdmin, canViewData };
                    ```
                    
        - index.js (file)
            
            ```jsx
            require('dotenv').config();
            
            const mqtt = require('mqtt');
            const { InfluxDB, Point } = require('@influxdata/influxdb-client');
            const { BucketsAPI, OrgsAPI } = require('@influxdata/influxdb-client-apis');
            const express = require('express');
            const cors = require('cors');
            const mongoose = require('mongoose');
            
            // Service imports
            const bilanService = require('./src/services/bilanService');
            const liveBilanService = require('./src/services/liveBilanService');
            const { sendAccessRequestEmail } = require('./src/services/emailService');
            
            // Route imports
            const authRoutes = require('./src/routes/auth');
            const machineRoutes = require('./src/routes/machines');
            const userRoutes = require('./src/routes/users');
            const profileRoutes = require('./src/routes/profile');
            
            // --- MongoDB Connection ---
            const MONGO_URL = 'mongodb://mongoadmin:secret@mongo:27017/energy_platform?authSource=admin';
            mongoose.connect(MONGO_URL)
                .then(() => console.log('✅ Connected to MongoDB!'))
                .catch(err => console.error('🔥 MongoDB Connection Error:', err));
            
            // --- InfluxDB Configuration ---
            const influxUrl = 'http://influxdb:8086';
            const influxToken = process.env.INFLUX_TOKEN || '9CkOg-HqsEQGwUXTu0UpQqq4JTwf_wg6IAI_-OHrtZr_1yeZ2fk3LH0bRjOKO839Pb22WxKLdcvEBfXoi8ZjxA==';
            const influxOrg = 'my-org';
            const influxBucket = '3-phase-data';
            
            // --- MQTT Configuration ---
            const mqttBrokerUrl = 'mqtt://mosquitto:1883';
            const mqttUsername = 'Eyet-mosquitto';
            const mqttPassword = 'Eyet@1234';
            const mqttTopic = '/devices/#'; // This will be updated to the org-based topic later
            
            const options = {
                clientId: `node-consumer-${Math.random().toString(16).slice(2, 10)}`,
                username: mqttUsername,
                password: mqttPassword,
                protocolVersion: 4,
                clean: true,
                reconnectPeriod: 1000,
            };
            
            // --- InfluxDB Client ---
            const influxDB = new InfluxDB({ url: influxUrl, token: influxToken });
            const writeApi = influxDB.getWriteApi(influxOrg, influxBucket, 'ns', {
              batchSize: 20,
              flushInterval: 5000,
            });
            const queryApi = influxDB.getQueryApi(influxOrg);
            console.log(`🔌 InfluxDB Client Initialized.`);
            
            // --- MQTT Client ---
            const mqttClient = mqtt.connect(mqttBrokerUrl, options);
            
            mqttClient.on('connect', () => {
                console.log('✅ [connect] - Client connected to MQTT Broker!');
                mqttClient.subscribe(mqttTopic, (err) => {
                    if (!err) console.log(`✅ [subscribe] - Subscribed to topic: ${mqttTopic}`);
                });
            });
            
            mqttClient.on('error', (err) => console.error('🔥 [error] - An MQTT error occurred:', err));
            
            mqttClient.on('message', (topic, payload) => {
                try {
                    const message = payload.toString();
                    const parts = topic.split('/');
                    if (parts.length < 5) return;
                    const machineName = parts[2];
                    const group = parts[3];
                    const metric = parts[4];
                    if (group === 'timestamp') return;
                    const value = parseFloat(message);
                    if (isNaN(value)) return;
                    const point = new Point('power_metrics')
                        .tag('machine_name', machineName)
                        .tag('group', group)
                        .floatField(metric, value);
                    writeApi.writePoint(point);
                } catch (e) {
                    console.error('An error occurred while processing a message:', e);
                }
            });
            
            // --- Express API Server ---
            const app = express();
            const PORT = 3001;
            
            app.use(cors());
            app.use(express.json());
            
            // --- API ROUTES ---
            app.use('/api/auth', authRoutes);
            app.use('/api/machines', machineRoutes); // Handles all machine-related logic
            app.use('/api/users', userRoutes); // Handles user management
            app.use('/api/profile', profileRoutes); // Handles profile-related routes
            
            app.get('/api/health', (req, res) => res.status(200).json({ status: 'API is running' }));
            
            app.post('/api/bilan/predict', (req, res) => {
              try {
                const { equipmentList, coefficients } = req.body;
                if (!equipmentList || !coefficients) return res.status(400).json({ error: 'Missing equipment list or coefficients' });
                const result = bilanService.calculatePredictiveBilan(equipmentList, coefficients);
                res.status(200).json(result);
              } catch (error) {
                console.error('Bilan calculation failed:', error);
                res.status(500).json({ error: 'An internal error occurred during calculation.' });
              }
            });
            
            app.post('/api/live-bilan', async (req, res) => {
              try {
                const { machineName, startTime, endTime } = req.body;
                if (!startTime || !endTime) return res.status(400).json({ error: 'Missing startTime or endTime' });
                let results;
                if (machineName && machineName !== 'all') {
                  results = await liveBilanService.analyzeMachinePerformance(queryApi, influxBucket, machineName, startTime, endTime);
                } else {
                  results = await liveBilanService.analyzeAllMachines(queryApi, influxBucket, startTime, endTime);
                }
                res.status(200).json(results);
              } catch (error) {
                res.status(500).json({ error: 'Failed to perform live bilan analysis.' });
              }
            });
            
            app.post('/api/request-access', async (req, res) => {
                try {
                    await sendAccessRequestEmail(req.body);
                    res.status(200).json({ message: 'Request received. We will contact you shortly.' });
                } catch (error) {
                    res.status(500).json({ error: 'Failed to send access request.' });
                }
            });
            
            app.listen(PORT, () => {
              console.log(`🚀 API server is live and listening on http://localhost:${PORT}`);
            });
            
            // --- GRACEFUL SHUTDOWN ---
            const cleanup = async () => {
                console.log('\nCleaning up resources...');
                try {
                    await writeApi.close();
                    console.log('InfluxDB write buffer flushed and closed.');
                    mqttClient.end();
                    console.log('MQTT client disconnected.');
                    await mongoose.disconnect();
                    console.log('Disconnected from MongoDB.');
                    process.exit(0);
                } catch (e) {
                    console.error('Error during cleanup:', e);
                    process.exit(1);
                }
            };
            process.on('SIGINT', cleanup);
            process.on('SIGTERM', cleanup);
            ```
            
        - seed.js (file)
            
            ```jsx
            const mongoose = require('mongoose');
            const bcrypt = require('bcryptjs');
            const User = require('./src/models/User');
            const Organization = require('./src/models/Organization');
            const Machine = require('./src/models/Machine');
            
            const MONGO_URL = 'mongodb://mongoadmin:secret@mongo:27017/energy_platform?authSource=admin';
            
            const seedDatabase = async () => {
              try {
                await mongoose.connect(MONGO_URL);
                console.log('Connected to MongoDB for seeding...');
            
                // Clear existing data to prevent duplicates
                await User.deleteMany({});
                await Organization.deleteMany({});
                await Machine.deleteMany({});
                console.log('Cleared existing users, organizations, and machines.');
            
                const machineIds = ['motor_1', 'motor_2', 'turbine_1'];
            
                // Create a default organization with a list of machine IDs
                const defaultOrg = new Organization({ 
                    name: 'Default Org',
                    machines: machineIds 
                });
                await defaultOrg.save();
                console.log('Created Default Org with test machines.');
            
                // --- Create a document for each machine ---
                for (const id of machineIds) {
                    // We set the initial displayName to be the same as the machineId
                    const machine = new Machine({ machineId: id, displayName: id });
                    await machine.save();
                }
                console.log('Created individual machine documents.');
            
                // Create a default admin user linked to this organization
                const adminPassword = await bcrypt.hash('admin123', 10);
                const adminUser = new User({
                  email: 'admin@yourapp.com',
                  password: adminPassword,
                  role: 'Admin',
                  organization: defaultOrg._id
                });
                await adminUser.save();
                console.log('Created default admin user (email: admin@yourapp.com, pass: admin123)');
            
              } catch (error) {
                console.error('Error seeding database:', error);
              } finally {
                await mongoose.disconnect();
                console.log('Disconnected from MongoDB.');
              }
            };
            
            seedDatabase();
            ```
            
        - Dockerfile (file/ with no file extention)
            
            ```jsx
            # Use an official Node.js runtime as a parent image
            FROM node:18-alpine
            
            # Set the working directory in the container
            WORKDIR /usr/src/app
            
            # Copy package.json and package-lock.json
            COPY package*.json ./
            
            # Install app dependencies
            RUN npm install
            
            # Copy app source code
            COPY . .
            
            # Your app binds to port 3001
            EXPOSE 3001
            
            # Command to run the app
            CMD [ "node", "index.js" ]
            ```"