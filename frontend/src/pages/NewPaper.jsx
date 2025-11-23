import { useState } from 'react';
import { Container, Typography, TextField, Button, Box, Stack, Chip, Alert } from '@mui/material';
import api from '../services/api';

export default function NewPaper() {
  const [form, setForm] = useState({ title: '', abstract: '', publication_venue: '', publication_date: '', doi: '', url: '' });
  const [areas, setAreas] = useState([]);
  const [areaInput, setAreaInput] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const addArea = () => {
    if (areaInput && !areas.includes(areaInput)) setAreas([...areas, areaInput]);
    setAreaInput('');
  };

  const removeArea = (name) => setAreas(areas.filter((a) => a !== name));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => v && data.append(k, v));
      areas.forEach((a) => data.append('research_areas[]', a));
      if (file) data.append('file', file);
      const res = await api.post('/research/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess(`Paper created: ${res.data.title}`);
      setForm({ title: '', abstract: '', publication_venue: '', publication_date: '', doi: '', url: '' });
      setAreas([]); setFile(null);
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to create paper');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h5" gutterBottom>Upload Research Paper</Typography>
      {!!error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {!!success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      <Box component="form" onSubmit={onSubmit} sx={{ display: 'grid', gap: 2 }}>
        <TextField label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <TextField label="Abstract" value={form.abstract} onChange={(e) => setForm({ ...form, abstract: e.target.value })} multiline rows={4} />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label="Publication Venue" fullWidth value={form.publication_venue} onChange={(e) => setForm({ ...form, publication_venue: e.target.value })} />
          <TextField label="Publication Date" type="date" fullWidth InputLabelProps={{ shrink: true }} value={form.publication_date} onChange={(e) => setForm({ ...form, publication_date: e.target.value })} />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label="DOI" fullWidth value={form.doi} onChange={(e) => setForm({ ...form, doi: e.target.value })} />
          <TextField label="External URL" fullWidth value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <TextField label="Add Research Area" value={areaInput} onChange={(e) => setAreaInput(e.target.value)} fullWidth onKeyDown={(e) => e.key==='Enter' && (e.preventDefault(), addArea())} />
          <Button variant="outlined" onClick={addArea}>Add</Button>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          {areas.map((a) => (<Chip key={a} label={a} onDelete={() => removeArea(a)} />))}
        </Stack>
        <Button variant="contained" component="label">
          {file ? `Selected: ${file.name}` : 'Attach PDF (optional)'}
          <input type="file" accept="application/pdf" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </Button>
        <Button type="submit" disabled={loading} variant="contained">{loading ? 'Uploading...' : 'Create Paper'}</Button>
      </Box>
    </Container>
  );
}
