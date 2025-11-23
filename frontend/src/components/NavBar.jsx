import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { setAuthToken } from '../services/api';

export default function NavBar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const logout = () => {
    setAuthToken(null);
    navigate('/login');
  };

  return (
    <AppBar position="static" color="primary">
      <Toolbar>
        <Typography variant="h6" component={Link} to="/" sx={{ flexGrow: 1, color: '#fff', textDecoration: 'none' }}>
          KP Science Hub
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {token && (
            <>
              <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>
              <Button color="inherit" component={Link} to="/researchers">Researchers</Button>
              <Button color="inherit" component={Link} to="/papers">Papers</Button>
              <Button color="inherit" variant="outlined" component={Link} to="/papers/new">New Paper</Button>
            </>
          )}
          {token ? (
            <Button color="inherit" onClick={logout}>Logout</Button>
          ) : (
            <>
              <Button color="inherit" component={Link} to="/login">Login</Button>
              <Button color="inherit" component={Link} to="/register">Register</Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
