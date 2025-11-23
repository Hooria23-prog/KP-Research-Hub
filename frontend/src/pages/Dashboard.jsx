import { useEffect, useState } from 'react';
import { Grid, Card, CardContent, Typography, Box, Button, Stack, Tabs, Tab, TextField, Pagination } from '@mui/material';
import { LineChart, BarChart } from '@mui/x-charts';
import PersonIcon from '@mui/icons-material/Person';
import ArticleIcon from '@mui/icons-material/Article';
import SchoolIcon from '@mui/icons-material/School';
import CategoryIcon from '@mui/icons-material/Category';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import api from '../services/api';
import NewPaper from './NewPaper';

export default function Dashboard() {
  const [metrics, setMetrics] = useState({ users: 0, papers: 0, institutions: 0, research_areas: 0 });
  const [tab, setTab] = useState(0);
  const [analytics, setAnalytics] = useState({ months: [], users_monthly: [], papers_monthly: [], top_areas: [] });
  const [latestPapers, setLatestPapers] = useState([])
  const [latestResearchers, setLatestResearchers] = useState([])
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/metrics');
        setMetrics(data);
      } catch (e) {
        // keep defaults
      }
    };
    load();
    const loadAnalytics = async () => {
      try {
        const { data } = await api.get('/analytics');
        setAnalytics(data);
      } catch (e) {}
    };
    loadAnalytics();

    // Latest lists
    const loadLatest = async () => {
      try {
        const [papersRes, usersRes] = await Promise.all([
          api.get('/research/', { params: { page: 1, per_page: 5 } }),
          api.get('/researchers/', { params: { page: 1, per_page: 5 } }),
        ])
        setLatestPapers(papersRes.data.items || [])
        setLatestResearchers(usersRes.data.items || [])
      } catch (e) {}
    }
    loadLatest()
  }, []);

  const SmallBox = ({ color, icon, label, value, onClick }) => (
    <Card onClick={onClick} sx={{ cursor: onClick ? 'pointer' : 'default', bgcolor: color, color: '#fff' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>{value}</Typography>
            <Typography variant="subtitle2" sx={{ opacity: 0.9 }}>{label}</Typography>
          </Box>
          <Box sx={{ fontSize: 48, opacity: 0.9 }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout title="Dashboard">
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <SmallBox color="#1976d2" icon={<PersonIcon fontSize="inherit" />} label="Researchers" value={metrics.users} onClick={() => navigate('/researchers')} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SmallBox color="#2e7d32" icon={<ArticleIcon fontSize="inherit" />} label="Papers" value={metrics.papers} onClick={() => navigate('/papers')} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SmallBox color="#9c27b0" icon={<SchoolIcon fontSize="inherit" />} label="Institutions" value={metrics.institutions} onClick={() => navigate('/institutions')} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SmallBox color="#ff9800" icon={<CategoryIcon fontSize="inherit" />} label="Research Areas" value={metrics.research_areas} />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <SmallBox color="#455a64" icon={<PersonIcon fontSize="inherit" />} label="Users" value={metrics.users} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SmallBox color="#00897b" icon={<ArticleIcon fontSize="inherit" />} label="Published Papers" value={metrics.published_papers ?? metrics.papers} onClick={() => navigate('/papers')} />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Quick Actions</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={() => navigate('/papers/new')}>
                  Upload Paper
                </Button>
                <Button variant="outlined" startIcon={<SearchIcon />} onClick={() => navigate('/researchers')}>
                  Find Researchers
                </Button>
                <Button variant="outlined" startIcon={<SearchIcon />} onClick={() => navigate('/papers')}>
                  Explore Papers
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>About</Typography>
              <Typography variant="body2" color="text.secondary">
                KP Science Hub is a centralized directory and repository for KP researchers and their work. Use the quick actions to get started.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Recent Papers</Typography>
              {latestPapers.length === 0 && (
                <Typography variant="body2" color="text.secondary">No papers yet. Upload your first paper using the Upload tab.</Typography>
              )}
              {latestPapers.map((p) => (
                <Box key={p.id} sx={{ py: 1.0, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{p.title}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {p.publication_venue || '—'}{p.publication_date ? ` • ${p.publication_date}` : ''}
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>New Researchers</Typography>
              {latestResearchers.length === 0 && (
                <Typography variant="body2" color="text.secondary">No researchers yet. Create an account to appear here.</Typography>
              )}
              {latestResearchers.map((u) => (
                <Box key={u.id} sx={{ py: 1.0, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{u.title ? `${u.title} ` : ''}{u.first_name} {u.last_name}</Typography>
                  {u.institution && (
                    <Typography variant="caption" color="text.secondary">{u.institution.name}</Typography>
                  )}
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Monthly Trends</Typography>
              <LineChart
                xAxis={[{ scaleType: 'point', data: analytics.months }]}
                series={[
                  { data: analytics.users_monthly, label: 'Users' },
                  { data: analytics.papers_monthly, label: 'Papers' },
                ]}
                height={280}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Top Research Areas</Typography>
              <BarChart
                xAxis={[{ scaleType: 'band', data: analytics.top_areas.map(a => a.name) }]}
                series={[{ data: analytics.top_areas.map(a => a.count), label: 'Papers' }]}
                height={280}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
            <Tab label="Researchers" />
            <Tab label="Papers" />
            <Tab label="Upload Paper" />
          </Tabs>

          {tab === 0 && <ResearchersPanel />}
          {tab === 1 && <PapersPanel />}
          {tab === 2 && <UploadPanel />}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}

function ResearchersPanel() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchData = async (params = {}) => {
    const { data } = await api.get('/researchers/', { params: { q, page, per_page: 6, ...params } });
    setItems(data.items || []);
    setPages(data.pages || 1);
  };
  useEffect(() => { fetchData(); // eslint-disable-next-line
  }, [page]);

  return (
    <Box sx={{ mt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField label="Search Researchers" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key==='Enter' && (setPage(1), fetchData({ page: 1 }))} fullWidth />
      </Stack>
      <Grid container spacing={2}>
        {items.map((u) => (
          <Grid item xs={12} md={6} lg={4} key={u.id}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6">{u.title ? `${u.title} ` : ''}{u.first_name} {u.last_name}</Typography>
                <Typography variant="body2" color="text.secondary">{u.email}</Typography>
                {!!u.bio && <Typography variant="body2" sx={{ mt: 1 }}>{u.bio}</Typography>}
                <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {(u.research_interests || []).map((ri) => (
                    <Box key={ri.id || ri.name} sx={{ bgcolor: 'action.selected', px: 1, py: 0.25, borderRadius: 1, fontSize: 12 }}>{ri.name}</Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination count={pages} page={page} onChange={(_, p) => setPage(p)} />
        </Box>
      )}
    </Box>
  );
}

function PapersPanel() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchData = async (params = {}) => {
    const { data } = await api.get('/research/', { params: { q, page, per_page: 6, ...params } });
    setItems(data.items || []);
    setPages(data.pages || 1);
  };
  useEffect(() => { fetchData(); // eslint-disable-next-line
  }, [page]);

  return (
    <Box sx={{ mt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField label="Search Papers" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key==='Enter' && (setPage(1), fetchData({ page: 1 }))} fullWidth />
      </Stack>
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
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination count={pages} page={page} onChange={(_, p) => setPage(p)} />
        </Box>
      )}
    </Box>
  );
}

function UploadPanel() {
  return (
    <Box sx={{ mt: 2 }}>
      <NewPaper />
    </Box>
  )
}
