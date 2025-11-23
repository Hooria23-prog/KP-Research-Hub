import { useState } from 'react';
import { AppBar, Toolbar, Typography, Drawer, List, ListItemButton, ListItemText, Box, IconButton, Tooltip, ListItemIcon, Avatar } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useNavigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import ThemeModeContext from '../ThemeModeContext';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupIcon from '@mui/icons-material/Group';
import DescriptionIcon from '@mui/icons-material/Description';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

const drawerWidth = 240;

export default function AdminLayout({ title = 'Dashboard', children }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const items = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Researchers', path: '/researchers', icon: <GroupIcon /> },
    { label: 'Papers', path: '/papers', icon: <DescriptionIcon /> },
    { label: 'Upload Paper', path: '/papers/new', icon: <CloudUploadIcon /> },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f4f6f8' }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          borderBottom: (theme) => `1px solid ${theme.palette.mode === 'light' ? '#e5e7eb' : '#2d3748'}`,
          ml: { md: 240, lg: 280 },
          width: { md: 'calc(100% - 240px)', lg: 'calc(100% - 280px)' },
        }}
      >
        <Toolbar>
          <IconButton color="inherit" edge="start" sx={{ mr: 2, display: { md: 'none' } }} onClick={() => setOpen(true)}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>KP Science Hub — {title}</Typography>
          <IconButton sx={{ mr: 1 }}>
            <Avatar sx={{ width: 28, height: 28 }}>K</Avatar>
          </IconButton>
          <ThemeToggle />
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: { md: 240, lg: 280 },
            boxSizing: 'border-box',
            backgroundImage: (theme) =>
              theme.palette.mode === 'dark'
                ? 'linear-gradient(180deg, #0d47a1 0%, #1565c0 100%)'
                : 'linear-gradient(180deg, #1565c0 0%, #1e88e5 100%)',
            color: '#fff',
          },
        }}
        open
      >
        <Toolbar />
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.9)', mb: 1 }}>Navigation</Typography>
        </Box>
        <Box sx={{ overflow: 'auto' }}>
          <List dense>
            {items.map((it) => {
              const selected = location.pathname.startsWith(it.path);
              return (
                <ListItemButton
                  key={it.path}
                  selected={selected}
                  sx={{
                    '&.Mui-selected': { bgcolor: 'rgba(255,255,255,0.14)', borderLeft: '3px solid #fff' },
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                  }}
                  onClick={() => navigate(it.path)}
                >
                  <ListItemIcon sx={{ color: '#fff', minWidth: 36 }}>
                    {it.icon}
                  </ListItemIcon>
                  <ListItemText primary={it.label} sx={{ '& .MuiListItemText-primary': { color: '#fff' } }} />
                </ListItemButton>
              );
            })}
          </List>
        </Box>
      </Drawer>

      <Drawer anchor="left" open={open} onClose={() => setOpen(false)} sx={{ display: { md: 'none' } }}>
        <Box sx={{ width: drawerWidth }}>
          <Toolbar />
          <List>
            {items.map((it) => (
              <ListItemButton key={it.path} onClick={() => { navigate(it.path); setOpen(false); }}>
                <ListItemIcon>
                  {it.icon}
                </ListItemIcon>
                <ListItemText primary={it.label} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          bgcolor: (theme) => theme.palette.background.default,
          minHeight: '100vh',
          overflow: 'auto',
          ml: { md: 240, lg: 280 },
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}

function ThemeToggle() {
  const { mode, toggle } = useContext(ThemeModeContext);
  return (
    <Tooltip title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}>
      <IconButton color="inherit" onClick={toggle} aria-label="toggle theme">
        {mode === 'light' ? <Brightness4Icon /> : <Brightness7Icon />}
      </IconButton>
    </Tooltip>
  );
}
