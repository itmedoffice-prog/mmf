import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Box, AppBar, Toolbar, Typography, Button } from '@mui/material';
import ProductionPanel from './components/ProductionPanel';
import AdminPanel from './components/AdminPanel';
import MachineMaintenanceForm from './helper/MachineMaintenanceForm';
import DailyProductionForm from './components/DailyProductionForm';
import DailyProductionTable from './components/DailyProductionTable';
import EmployeeManagement from './components/EmployeeManagement';
import DisplayedScreen from './components/DisplayedScreen';
import MachineMaintenance from './components/MachineMaintenance';
import ManufactureAnalysis from './components/ManufactureAnalysis';
import ProductManagement from './components/ProductManagement';

function shouldHideNavbar(pathname) {
  const cleanPath = pathname.replace(/\/+$/, ""); // sonda kaç tane / varsa sil

  if (cleanPath === "") return true; // ana sayfa
  if (cleanPath.startsWith("/machines")) return true;

  return false;
}

function App() {
  const location = useLocation();

  // Eğer URL "/machines/" ile başlıyorsa AppBar gösterme
  //const hideNavbar = location.pathname.startsWith("/machines/");

  
    const hideNavbar = shouldHideNavbar(location.pathname);
  
  return (
    <Box sx={{ flexGrow: 1 }}>
      {!hideNavbar && (
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Fabrika Yönetim Sistemi
            </Typography>
            <Link to="/admin" style={{ textDecoration: 'none' }}>
              <Button color="inherit">Yönetici Paneli</Button>
            </Link>
          </Toolbar>
        </AppBar>
      )}

      <Box>
        <Routes>
          <Route path="/" element={<ProductionPanel />} />
          <Route path="/admin/*" element={<AdminPanel />} />
          <Route path="/admin/production" element={<DailyProductionForm />} />
          <Route path="/admin/production-table" element={<DailyProductionTable />} />
          <Route path="/admin/employees" element={<EmployeeManagement />} />
          <Route path="/admin/screen" element={<DisplayedScreen />} />
          <Route path="/admin/machines" element={<MachineMaintenance />} />
          <Route path="/admin/analysis" element={<ManufactureAnalysis />} />
          <Route path="/admin/lines" element={<ProductionPanel />} />
          <Route path="/admin/mes" element={<Typography variant="h4">Mes Üretimi Yönetimi</Typography>} />
          <Route path="/admin/product" element={<ProductManagement />} />
          <Route path="/machines/:id" element={<MachineMaintenanceForm />} />
        </Routes>
      </Box>
    </Box>
  );
}

export default App;
