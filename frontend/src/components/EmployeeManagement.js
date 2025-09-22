import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
} from '@mui/material';
import { Add, Edit, Delete, Upload } from '@mui/icons-material';
import axios from 'axios';



function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    department: '',
    position: '',
    email: '',
    phone: '',
    hire_date: ''
  });
  const [error, setError] = useState('');



  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/employees');
      if (response.status === 200) {
        setEmployees(response.data);
      } else {      
        setError('Personel listesi yüklenirken bir hata oluştu');
      }
    } catch (error) {
      setError('Personel listesi yüklenirken bir hata oluştu: ' + error.message);
    }
  };

  // Show error message in the UI
  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Personel Yönetimi
        </Typography>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setError('')}
          sx={{ mb: 3 }}
        >
          Yeniden Dene
        </Button>
      </Box>
    );
  }



  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddEmployee = () => {
    setSelectedEmployee(null);
    setFormData({
      name: '',
      surname: '',
    });
    setOpenDialog(true);
  };

  const handleEditEmployee = (employee) => {
    setSelectedEmployee(employee);
    setFormData({
      name: employee.name,
      surname: employee.surname,
    });
    setOpenDialog(true);
  };

  const handleDeleteEmployee = async (id) => {
    if (window.confirm('Bu personeli silmek istediğinizden emin misiniz?')) {
      try {
        await axios.delete(`/api/employees/${id}`);
        fetchEmployees();
      } catch (error) {
        console.error('Error deleting employee:', error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.name || !formData.surname) {
        setError('Lütfen isim ve soyisim alanlarını doldurun');
        return;
      }

      if (selectedEmployee) {
        // Update
        const response = await axios.put(`/api/employees/${selectedEmployee.id}`, formData);
        if (response.status === 200) {
          fetchEmployees();
          setOpenDialog(false);
          alert('Personel başarıyla güncellendi');
        } else {
          setError('Güncelleme sırasında bir hata oluştu: ' + response.data.error);
        }
      } else {
        // Create
        const response = await axios.post('/api/employees', formData);
        if (response.status === 201) {
          fetchEmployees();
          setOpenDialog(false);
          alert('Personel başarıyla eklendi');
        } else {
          setError('Ekleme sırasında bir hata oluştu: ' + response.data.error);
        }
      }
    } catch (error) {
      setError('İşlem sırasında bir hata oluştu: ' + error.message);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        const response = await axios.post('/api/employees/upload', formData);
        if (response.data.message === 'Employees uploaded successfully') {
          fetchEmployees();
          alert('Personeller başarıyla yüklendi');
        } else {
          alert('Yükleme sırasında bir hata oluştu: ' + response.data.error);
        }
      } catch (error) {
        console.error('Error uploading file:', error);
        alert('Yükleme sırasında bir hata oluştu: ' + error.message);
      }
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
    
    
        <Button
          variant="contained"
          color="primary"
          startIcon={<Add />}
          onClick={handleAddEmployee}
        >
          Yeni Personel
        </Button>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Upload />}
          component="label"
        >
          Excel Yükle
          <input
            type="file"
            hidden
            accept=".csv"
            onChange={handleFileUpload}
          />
        </Button>
      
      </Box>

      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Ad</TableCell>
                  <TableCell>Soyad</TableCell>
                  <TableCell>İşlemler</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>{employee.name}</TableCell>
                    <TableCell>{employee.surname}</TableCell>
                    <TableCell>
                      <IconButton
                        color="primary"
                        onClick={() => handleEditEmployee(employee)}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteEmployee(employee.id)}
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>
          {selectedEmployee ? 'Personel Düzenle' : 'Yeni Personel'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              margin="dense"
              name="name"
              label="Ad"
              fullWidth
              value={formData.name}
              onChange={handleInputChange}
              required
            />
            <TextField
              margin="dense"
              name="surname"
              label="Soyad"
              fullWidth
              value={formData.surname}
              onChange={handleInputChange}
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>İptal</Button>
            <Button type="submit" variant="contained" color="primary">
              Kaydet
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

export default EmployeeManagement;
