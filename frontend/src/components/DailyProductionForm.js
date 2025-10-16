

import React, { useState, useEffect } from 'react';
import {
  Box, Button, Card, CardContent, TextField, Typography,
  FormControl, InputLabel, Select, MenuItem, Grid, Autocomplete, Chip
} from '@mui/material';
import axios from 'axios';
import { format } from 'date-fns';

function DailyProductionForm() {
  const [lines] = useState([
    { id: '1', name: 'Islak Mendil Hattı-1' },
    { id: '2', name: 'Islak Mendil Hattı-2' },
    { id: '3', name: 'Bone ve Kese Hattı-1' },
    { id: '4', name: 'Bone ve Kese Hattı-2' },
    { id: '5', name: 'Bone ve Kese Hattı-3' },
    { id: '6', name: 'Bone ve Kese Hattı-4' },
    { id: '7', name: 'Ultrasonik Kese Hattı-1' },
    { id: '8', name: 'Ultrasonik Kese Hattı-2' },
    { id: '9', name: 'Ultrasonik Kese Hattı-3' },
    { id: '10', name: 'Ultrasonik Kese Hattı-4' },
    { id: '11', name: 'Ultrasonik Kese Hattı-5' },
    { id: '12', name: 'Krem Üretim Hattı' },
    { id: '13', name: 'Hipokloroz Hattı' },
    { id: '14', name: 'Etiketleme Hattı-1' },
    { id: '15', name: 'Etiketleme Hattı-2' },
    { id: '16', name: 'Kuru Bone Hattı' }, 
    { id: '17', name: 'Bone Dikim-1' },
    { id: '18', name: 'Bone Dikim-2' },
    { id: '19', name: 'Bone Dikim-3' },
    { id: '20', name: 'Bone Dikim-4' },
    { id: '21', name: 'Bone Dikim-5' },
    { id: '22', name: 'Kat Atma-1' },
    { id: '23', name: 'Kat Atma-2' },
    { id: '24', name: 'Kat Atma-3' },
    { id: '25', name: 'Bariyer Spray Hattı-1' },
    { id: '26', name: 'Köpük Dolum Hattı-1' },
    { id: '27', name: 'Set'},
    { id: '28', name: 'Boyunluk'},
  ]);

  const [productType]= useState([
    {id:'1', name:'Islak Mendil'},
    {id:'2', name:'Bone ve Kese'},
    {id:'3', name:'Ultrasonik Kese'},
    {id:'4', name:'Krem'},
    {id:'5', name:'Hipokloroz'},
    {id:'6', name:'Etiketleme'},
    {id:'7', name:'Köpük'},
    {id:'8', name:'Bariyer Spray'},
    {id:'9', name:'Kuru Bone'},
  ])

  const [employees, setEmployees] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedProductType, setSelectedProductType] = useState('');
  const [selectedLine, setSelectedLine] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  const [targetQuantity, setTargetQuantity] = useState('');
  const [lotNumber, setLotNumber] = useState('');
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEmployees();
    fetchProducts();
  }, []);

useEffect(() => {
  const ws = new WebSocket("ws://192.168.10.4:4001");

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.type === "new_job") {
      console.log("Yeni iş emri geldi:", data.job);
      // İş emirlerini React state’ine ekle
      //setJobs(prev => [...prev, data.job]);
    }
  };

  return () => ws.close();
}, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/upload-image');
      if (res.status === 200) {
        setProducts(res.data.data);
      }
    } catch (err) {
      setError('Ürün listesi yüklenemedi: ' + err.message);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/employees/available');
      if (response.status === 200) {
        setEmployees(response.data);
      } else {
        setError('Personel listesi yüklenirken bir hata oluştu');
      }
    } catch (err) {
      setError('Personel listesi yüklenirken bir hata oluştu: ' + err.message);
    }
  };

  const handleEmployeeSelect = (event) => {
    let value = event.target.value;
    if (typeof value === 'string') value = value.split(',');
    const uniqueValues = Array.from(new Set(value));
    setSelectedEmployees(uniqueValues);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setLoading(true);
    setError('');
    
    try {
      const employeesToSend = selectedEmployees.map(empId => {
        const emp = employees.find(e => e.id === empId);
        return { name: emp.name, surname: emp.surname };
      });
    
      const formData = new FormData();
      formData.append('name', lines.find(line => line.id === selectedLine)?.name || '');
      formData.append('image_id', selectedProduct);
      formData.append('product_type', selectedProductType);
      formData.append('target_quantity', targetQuantity);
      formData.append('start_time', selectedDate);
      formData.append('employees', JSON.stringify(employeesToSend));
      formData.append('lot_number', lotNumber);
    
      const response = await axios.post('/api/daily-production', formData, {
        headers: { 'Content-Type': 'application/json' }
      });
         
      if (response.data.message.includes('başarıyla')) {
        alert('Günlük üretim ve personel ataması başarıyla oluşturuldu');
        setSelectedLine('');
        setSelectedProduct('');
        setSelectedProductType('');
        setTargetQuantity('');
        setLotNumber('');
        setSelectedDate(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
        setSelectedEmployees([]);
        fetchEmployees();
      } else {
        setError('Üretim oluşturulurken bir hata oluştu');
      }
    } catch (err) {
      setError('İşlem sırasında bir hata oluştu: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Arama filtresi
  const filteredEmployees = employees.filter((e) =>
    `${e.name} ${e.surname}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Günlük Üretim Atama
      </Typography>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Hat Seçimi</InputLabel>
                  <Select
                    value={selectedLine}
                    onChange={(e) => setSelectedLine(e.target.value)}
                    label="Hat Adı"
                  >
                    <MenuItem value="">Seçiniz</MenuItem>
                    {lines.map((line) => (
                      <MenuItem key={line.id} value={line.id}>
                        {line.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Ürün Türü Seçimi</InputLabel>
                  <Select
                    value={selectedProductType}
                    onChange={(e) => setSelectedProductType(e.target.value)}
                    label="Ürün Türü"
                  >
                    <MenuItem value="">Seçiniz</MenuItem>
                    {productType.map((line) => (
                      <MenuItem key={line.id} value={line.id}>
                        {line.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <Autocomplete
                  options={products}
                  getOptionLabel={(option) => option.product_name || ''}
                  value={products.find(p => p.id === selectedProduct) || null}
                  onChange={(event, newValue) => {
                    setSelectedProduct(newValue ? newValue.id : '');
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Ürün Seçimi"
                      variant="outlined"
                      fullWidth
                    />
                  )}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  clearOnEscape
                />
              </Grid>

              {selectedProduct && (
                <Grid item xs={12}>
                  {products
                    .filter((prod) => prod.id === selectedProduct)
                    .map((prod) => (
                      <Box key={prod.id} sx={{ display: 'flex', justifyContent: 'center' }}>
                        {prod.filepath ? (
                          <img
                            src={`http://localhost:5000/${prod?.filepath}`}
                            alt={prod.name}
                            style={{
                              width: '100%',
                              maxWidth: 200,
                              maxHeight: 200,
                              objectFit: 'contain',
                              borderRadius: 8,
                            }}
                          />
                        ) : (
                          <Typography>Resim yok</Typography>
                        )}
                      </Box>
                    ))}
                </Grid>
              )}

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="LOT numarası"
                  name="lot_number"
                  type="text"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Hedef Adet"
                  name="target_quantity"
                  type="number"
                  value={targetQuantity}
                  onChange={(e) => setTargetQuantity(e.target.value)}
                  inputProps={{ min: 1 }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Tarih ve Saat"
                  type="datetime-local"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
              <Grid item xs={12}>
  <FormControl fullWidth>
    <InputLabel>Personel Seçimi</InputLabel>
    <Select
      multiple
      value={selectedEmployees}
      onChange={handleEmployeeSelect}
      renderValue={(selected) => (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
          {selected.map((id) => {
            const emp = employees.find((e) => e.id === id);
            return (
              <Chip
                key={id}
                label={`${emp?.name} ${emp?.surname}`}
                sx={{ borderRadius: "50px" }}
                onMouseDown={(event) => event.stopPropagation()}

                onDelete={() =>
                  setSelectedEmployees((prev) => prev.filter((empId) => empId !== id))
                }
              />
            );
          })}
        </Box>
      )}
    >
      {/* Arama alanı */}
      <MenuItem>
  <TextField
    autoFocus
    placeholder="Ara..."
    fullWidth
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    onKeyDown={(e) => {
      // Menü kapanmasın diye event'i durduruyoruz
      e.stopPropagation();
    }}
  />
</MenuItem>
      {filteredEmployees.map((employee) => (
  <MenuItem key={employee.id} value={employee.id}>
    {employee.name} {employee.surname}
  </MenuItem>
))}
    </Select>
  </FormControl>
</Grid>



              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={loading}
                >
                  {loading ? 'İşleniyor...' : 'Üretim Ata'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}

export default DailyProductionForm;
