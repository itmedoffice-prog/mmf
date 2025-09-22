import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import axios from 'axios';

function ProductionLinesManagement() {
  const [lines, setLines] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedLine, setSelectedLine] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    product_type: '',
    start_time: '',
    end_time: '',
    target_quantity: '',
    status: 'active'
  });

  useEffect(() => {
    fetchLines();
  }, []);

  const fetchLines = async () => {
    try {
      const response = await axios.get('/api/production-lines');
      setLines(response.data);
    } catch (error) {
      console.error('Error fetching production lines:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddLine = () => {
    setSelectedLine(null);
    setFormData({
      name: '',
      product_type: '',
      start_time: '',
      end_time: '',
      target_quantity: '',
      status: 'active'
    });
    setOpenDialog(true);
  };

  const handleEditLine = (line) => {
    setSelectedLine(line);
    setFormData({
      name: line.name,
      product_type: line.product_type,
      start_time: line.start_time,
      end_time: line.end_time,
      target_quantity: line.target_quantity,
      status: line.status
    });
    setOpenDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!selectedLine) {
        // Create new line
        await axios.post('/api/production-lines', formData);
      } else {
        // Update existing line
        await axios.put(`/api/production-lines/${selectedLine.id}`, formData);
      }
      fetchLines();
      setOpenDialog(false);
    } catch (error) {
      console.error('Error saving production line:', error);
    }
  };

  const handleDeleteLine = async (id) => {
    if (window.confirm('Bu üretim hattını silmek istediğinize emin misiniz?')) {
      try {
        await axios.delete(`/api/production-lines/${id}`);
        fetchLines();
      } catch (error) {
        console.error('Error deleting production line:', error);
      }
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Üretim Hatları Yönetimi
      </Typography>

      <Button
        variant="contained"
        color="primary"
        onClick={handleAddLine}
        sx={{ mb: 2 }}
      >
        Yeni Üretim Hattı Ekle
      </Button>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>İsim</TableCell>
              <TableCell>Ürün Türü</TableCell>
              <TableCell>Başlangıç</TableCell>
              <TableCell>Bitiş</TableCell>
              <TableCell>Hedef Miktar</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell>İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {lines.map((line) => (
              <TableRow key={line.id}>
                <TableCell>{line.id}</TableCell>
                <TableCell>{line.name}</TableCell>
                <TableCell>{line.product_type}</TableCell>
                <TableCell>{new Date(line.start_time).toLocaleString()}</TableCell>
                <TableCell>{new Date(line.end_time).toLocaleString()}</TableCell>
                <TableCell>{line.target_quantity}</TableCell>
                <TableCell>{line.status}</TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleEditLine(line)}
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteLine(line.id)}
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>
          {selectedLine ? 'Üretim Hattını Düzenle' : 'Yeni Üretim Hattı'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              fullWidth
              label="İsim"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              margin="dense"
              required
            />
            <TextField
              fullWidth
              label="Ürün Türü"
              name="product_type"
              value={formData.product_type}
              onChange={handleInputChange}
              margin="dense"
              required
            />
            <TextField
              fullWidth
              type="datetime-local"
              label="Başlangıç Zamanı"
              name="start_time"
              value={formData.start_time}
              onChange={handleInputChange}
              margin="dense"
              required
            />
            <TextField
              fullWidth
              type="datetime-local"
              label="Bitiş Zamanı"
              name="end_time"
              value={formData.end_time}
              onChange={handleInputChange}
              margin="dense"
              required
            />
            <TextField
              fullWidth
              type="number"
              label="Hedef Miktar"
              name="target_quantity"
              value={formData.target_quantity}
              onChange={handleInputChange}
              margin="dense"
              required
            />
            <FormControl fullWidth margin="dense">
              <InputLabel>Durum</InputLabel>
              <Select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                label="Durum"
              >
                <MenuItem value="active">Aktif</MenuItem>
                <MenuItem value="inactive">Pasif</MenuItem>
              </Select>
            </FormControl>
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

export default ProductionLinesManagement;
