import { useState } from 'react';
import { Container, TextField, Button, Typography, Box, Alert } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import api, { setAuthToken } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', first_name: '', last_name: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      setAuthToken(data.access_token);
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Typography variant="h5" gutterBottom>Register</Typography>
      {!!error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box component="form" onSubmit={onSubmit} sx={{ display: 'grid', gap: 2 }}>
        <TextField label="First Name" name="first_name" value={form.first_name} onChange={handleChange} required />
        <TextField label="Last Name" name="last_name" value={form.last_name} onChange={handleChange} required />
        <TextField label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
        <TextField label="Password" type="password" name="password" value={form.password} onChange={handleChange} required />
        <Button type="submit" variant="contained" disabled={loading}>{loading ? 'Registering...' : 'Register'}</Button>
      </Box>
      <Box sx={{ mt: 2 }}>
        <Typography variant="body2">Already have an account? <Link to="/login">Login</Link></Typography>
      </Box>
    </Container>
  );
}
