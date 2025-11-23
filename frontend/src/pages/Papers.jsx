import { useEffect, useState } from 'react';
import { Container, Typography, TextField, Box, Grid, Card, CardContent, Chip, Pagination } from '@mui/material';
import api from '../services/api';

export default function Papers() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/research/', { params: { q, page, per_page: 9, ...params } });
      setItems(data.items || []);
      setPages(data.pages || 1);
    } catch (e) {
      setItems([]);
      setPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const onSearchKey = (e) => {
    if (e.key === 'Enter') {
      setPage(1);
      fetchData({ page: 1 });
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h5" gutterBottom>Papers</Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField label="Search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onSearchKey} fullWidth />
      </Box>
      <Grid container spacing={2}>
        {items.map((p) => (
          <Grid item xs={12} md={6} lg={4} key={p.id}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6">{p.title}</Typography>
                {p.publication_venue && (
                  <Typography variant="body2" color="text.secondary">{p.publication_venue}</Typography>
                )}
                {p.publication_date && (
                  <Typography variant="caption" color="text.secondary">{p.publication_date}</Typography>
                )}
                <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {(p.research_areas || []).map((ra) => (
                    <Chip key={ra.id || ra.name} size="small" label={ra.name} />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination count={pages} page={page} onChange={(_, p) => setPage(p)} />
        </Box>
      )}
      {loading && <Typography sx={{ mt: 2 }} variant="body2">Loading...</Typography>}
    </Container>
  );
}
