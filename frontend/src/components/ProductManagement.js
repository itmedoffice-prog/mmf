import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Input,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';

function ProductManagement() {
  const [productName, setProductName] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imageList, setImageList] = useState([]);
  const [hoveredImageId, setHoveredImageId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  // 📌 Excel'den okunmuş ürün isimleri
  const [excelProducts, setExcelProducts] = useState([]);

  const handleProductNameChange = (e) => setProductName(e.target.value);

  const handleEditClick = (image) => {
    setProductName(image.product_name);
    setImageFile(null);
    setEditMode(true);
    setEditId(image.id);
  };

  const handleUpdate = async () => {
    if (!productName) {
      alert('Lütfen ürün adını giriniz.');
      return;
    }
    const formData = new FormData();
    if (imageFile) formData.append('image', imageFile);
    formData.append('product_name', productName);
    try {
      const response = await fetch(`/api/upload-image/${editId}`, {
        method: 'PUT',
        body: formData
      });
      if (!response.ok) {
        const errorData = await response.json();
        alert('Güncelleme başarısız: ' + errorData.error);
        return;
      }
      alert('Ürün başarıyla güncellendi!');
      setEditMode(false);
      setEditId(null);
      setProductName('');
      setImageFile(null);
      getAllImages();
    } catch (error) {
      console.error('Güncelleme hatası:', error);
      alert('Sunucu hatası oluştu.');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setImageFile(file);
  };

  const getAllImages = async () => {
    try {
      const response = await fetch('/api/upload-image');
      const data = await response.json();
      if (response.ok) {
        setImageList(data.data);
      } else {
        console.error('Resim listeleme hatası:', data.error);
      }
    } catch (error) {
      console.error('Sunucu hatası:', error);
    }
  };

  useEffect(() => {
    getAllImages();
  }, []);
  
  const handleSubmit = async () => {
    if (!productName) {
      alert('Lütfen ürün adı giriniz.');
      return;
    }
  
    const formData = new FormData();
    formData.append('product_name', productName);
  
    if (imageFile) {
      formData.append('image', imageFile);
    }
  
    try {
      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        alert('Yükleme başarısız: ' + errorData.error);
        return;
      }
  
      alert('Ürün başarıyla yüklendi!');
      setProductName('');
      setImageFile(null);
      getAllImages();
    } catch (error) {
      console.error('Yükleme hatası:', error);
      alert('Sunucu hatası oluştu.');
    }
  };
  

  const deleteImage = async () => {
    if (!hoveredImageId) {
      alert('Silinecek görsel seçilemedi.');
      return;
    }
    try {
      const response = await fetch(`/api/upload-image/${hoveredImageId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (response.ok) {
        getAllImages();
      } else {
        alert('Silme hatası: ' + data.error);
      }
    } catch (error) {
      console.error('Silme hatası:', error);
      alert('Sunucu hatası oluştu.');
    }
  };
  

  // 📌 Excel dosyasını okuma fonksiyonu
  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      // İlk sütunu ürün adı olarak al
      const productNames = jsonData.slice(1).map(row => row[0]).filter(Boolean);
      setExcelProducts(productNames);
    };
    reader.readAsArrayBuffer(file);
  };
  const handleBulkUpload = async () => {
    console.log('Gönderilecek ürünler:', excelProducts);
  
    // Excel’den sadece isimler var, onları { name: '...' } objesine çevir
    const products = excelProducts.map(name => ({ name }));
  
    try {
      const response = await fetch('/api/upload-bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(products),  // JSON array olarak gönderiyoruz
      });
  
      const data = await response.json();
      console.log('API yanıtı:', data);
  
      if (!response.ok) {
        alert('Toplu ekleme başarısız: ' + (data.error || 'Bilinmeyen hata'));
        return;
      }
  
      alert('Excel’den ürünler başarıyla eklendi!');
      getAllImages();  // Listeyi güncelle
    } catch (error) {
      console.error('Toplu ekleme hatası:', error);
      alert('Sunucu hatası oluştu.');
    }
  };
  

  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Ürün Ekleme Formu */}
      <Card sx={{ width: '100%', maxWidth: 450, mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Ürün Yönetimi
          </Typography>

          <Stack spacing={2}>
            <TextField
              label="Ürün Adı"
              value={productName}
              onChange={handleProductNameChange}
              size="small"
            />
            <Button variant="outlined" component="label">
              Resim Seç
              <Input type="file" hidden onChange={handleImageChange} />
            </Button>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button variant="contained" color="primary" onClick={handleSubmit}>
                Ürünü Ekle
              </Button>
              {editMode && (
                <Button variant="contained" color="secondary" onClick={handleUpdate}>
                  Güncelle
                </Button>
              )}
            </Box>

            {/* 📌 Excel Yükleme */}
            <Button variant="outlined" component="label">
              Excel Yükle
              <Input type="file" accept=".xlsx,.xls" hidden onChange={handleExcelUpload} />
            </Button>
            {excelProducts.length > 0 && (
              <Button variant="contained" color="success" onClick={handleBulkUpload}>
                Excel Ürünlerini Ekle ({excelProducts.length})
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Ürün Listesi Tablosu */}
      <Box sx={{ width: '100%', maxWidth: 900 }}>
        <Typography variant="h6" gutterBottom>
          Yüklenen Ürünler
        </Typography>
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>NO</TableCell>
                <TableCell>Ürün Adı</TableCell>
                <TableCell>Dosya Adı</TableCell>
                <TableCell>Önizleme</TableCell>
                <TableCell>İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
  {imageList.map((image, index) => (
    <TableRow key={image.id}>
      <TableCell>{index + 1}</TableCell>
      <TableCell>{image.product_name}</TableCell>
      <TableCell>{image.filename}</TableCell>
      <TableCell>
        {image.filepath ? (
          <img
            src={`/${image.filepath.replace(/\\/g, '/')}`}
            alt={image.filename}
            width="60"
          />
        ) : (
          <Typography variant="caption" color="textSecondary">
            Resim yok
          </Typography>
        )}
      </TableCell>
      <TableCell>
        <Button color="error" size="small" onClick={() => setHoveredImageId(image.id)}>
          Sil
        </Button>
        {hoveredImageId === image.id && (
          <Button color="error" size="small" onClick={deleteImage}>
            Gerçekten Sil
          </Button>
        )}
        <Button color="primary" size="small" onClick={() => handleEditClick(image)}>
          Düzenle
        </Button>
      </TableCell>
    </TableRow>
  ))}
</TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
}

export default ProductManagement;
