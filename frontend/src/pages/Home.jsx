import { Container, Typography, Box } from '@mui/material';

export default function Home() {
  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        KP Science Hub
      </Typography>
      <Typography variant="body1">
        Discover researchers and explore research papers across Khyber Pakhtunkhwa. Use the navigation to get started.
      </Typography>
      <Box sx={{ mt: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Backend is proxied at /api to http://127.0.0.1:5000
        </Typography>
      </Box>
    </Container>
  );
}
