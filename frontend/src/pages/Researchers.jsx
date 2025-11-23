import { useEffect, useState } from 'react';
import { Container, Typography, TextField, Box, Grid, Card, CardContent, Chip, Pagination, Stack } from '@mui/material';
import api from '../services/api';

export default function Researchers() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/researchers/', { params: { q, page, per_page: 9, ...params } });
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
      <Typography variant="h5" gutterBottom>Researchers</Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField label="Search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onSearchKey} fullWidth />
      </Box>
      <Grid container spacing={2}>
        {items.map((u) => (
          <Grid item xs={12} md={6} lg={4} key={u.id}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6">{u.title ? `${u.title} ` : ''}{u.first_name} {u.last_name}</Typography>
                <Typography variant="body2" color="text.secondary">{u.email}</Typography>
                {!!u.bio && <Typography variant="body2" sx={{ mt: 1 }}>{u.bio}</Typography>}
                <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                  {(u.research_interests || []).map((ri) => (
                    <Chip key={ri.id || ri.name} size="small" label={ri.name} />
                  ))}
                </Stack>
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
