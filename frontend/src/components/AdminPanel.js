import React from 'react';
import { Box, Button, Grid } from '@mui/material';
import { Link } from 'react-router-dom';
import { ProductionQuantityLimits, Timeline, People, Settings, BarChart,AddAlert  } from '@mui/icons-material';

function AdminPanel() {
  const menuItems = [
    { text: 'Günlük Üretim', path: 'production', icon: <ProductionQuantityLimits /> },
    { text: 'Günlük Üretim Tablosu', path: 'production-table', icon: <Timeline /> },
    { text: 'Personel Yönetimi', path: 'employees', icon: <People /> },
    { text: 'Yayınlanan Ekran', path: 'screen', icon: <Timeline /> },
    { text: 'Makine Takibi', path: 'machines', icon: <Settings /> },
    { text: 'Genel Üretim Analizi', path: 'analysis', icon: <BarChart /> },
    { text: 'Üretim Hatları Yönetimi', path: 'lines', icon: <Timeline /> },
    { text: 'Mes Üretimi Yönetimi', path: 'mes', icon: <Timeline /> },
    { text: 'Ürün Yönetimi', path: 'product', icon: <Timeline /> },
    { text: 'Duyuru', path: 'announce', icon:  <AddAlert  /> }
  ];

  return (
    <Box
      sx={{
        height: '100vh',
        bgcolor: '#2e2e2e', // koyu gri arka plan
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      <Grid
        container
        spacing={3}
        justifyContent="center"
        alignItems="center"
        sx={{ maxHeight: '100%', overflow: 'hidden', width: '100%', maxWidth: 800 }}
      >
        {menuItems.map((item, index) => (
          <Grid item xs={12} sm={6} key={index} display="flex" justifyContent="center">
            <Button
              component={Link}
              to={item.path}
              variant="contained"
              sx={{
                bgcolor: '#4fc3f7',
                color: '#fff',
                height: 100,      // küçültüldü
                width: '80%',     // küçültüldü
                fontSize: '1rem', // biraz daha küçük
                textTransform: 'none',
                borderRadius: 2,
                '&:hover': { bgcolor: '#29b6f6' },
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center'
              }}
              startIcon={item.icon}
            >
              {item.text}
            </Button>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default AdminPanel;
