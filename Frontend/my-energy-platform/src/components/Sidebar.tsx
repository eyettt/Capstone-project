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
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';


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

    // --- RENDER LOGIC ---

    // If the user is a SuperAdmin, render a completely different sidebar
    if (user?.role === 'SuperAdmin') {
        return (
            <Drawer variant="permanent" /* ... existing sx props ... */>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', p: 1, minHeight: '64px' }}>
                    <Typography variant="h5" sx={{ ml: 1, fontWeight: 'bold' }}>Platform Control</Typography>
                </Box>
                <Divider />
                
                {/* Navigation */}
                <List sx={{ flexGrow: 1 }}>
                    <ListItem disablePadding>
                        <ListItemButton component={NavLink} to="/super-admin">
                            <ListItemIcon><SupervisorAccountIcon /></ListItemIcon>
                            <ListItemText primary="Organizations" />
                        </ListItemButton>
                    </ListItem>
                </List>

                {/* Added the footer with Profile and Logout */}
                <Box>
                    <Divider />
                    <List>
                        <ListItem disablePadding>
                            <ListItemButton component={NavLink} to="/profile">
                                <ListItemIcon>
                                    <Avatar sx={{ width: 24, height: 24, fontSize: '0.8rem' }}>S</Avatar>
                                </ListItemIcon>
                                <ListItemText primary={user?.email} secondary={user?.role} />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton onClick={logout}>
                                <ListItemIcon><LogoutIcon /></ListItemIcon>
                                <ListItemText primary="Logout" />
                            </ListItemButton>
                        </ListItem>
                    </List>
                </Box>
            </Drawer>
        );
    }

    // --- Otherwise, render the normal client-facing sidebar ---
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