// DailyProductionTable.js
import React, { useState, useEffect } from 'react';
import {
  Box, Button, Typography, Pagination,
  Card, CardContent
} from '@mui/material';
import axios from 'axios';
import { format } from 'date-fns';

import GroupedTable from './GroupedTable';

function DailyProductionTable() {
  const [productionLines, setProductionLines] = useState([]);
  const [lastUpdatedDate, setLastUpdatedDate] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 7;

  const fetchProductionLines = async () => {
    try {
      const res = await axios.get('/api/daily-production');
      setProductionLines(res.data);
      setLastUpdatedDate(new Date().toISOString());
    } catch (err) {
      console.error('Veri çekme hatası:', err);
    }
  };

  useEffect(() => {
    fetchProductionLines();
    const interval = setInterval(fetchProductionLines, 120000);
    return () => clearInterval(interval);
  }, []);

  const groupedByDate = productionLines.reduce((acc, line) => {
    const dateKey = format(new Date(line.start_time), 'yyyy-MM-dd');
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(line);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => new Date(b) - new Date(a));
  const totalPages = Math.ceil(sortedDates.length / itemsPerPage);

  const handleDeleteLine = async (deletedId) => {
    try {
      const response = await fetch(`/api/daily-production/${deletedId}`, {
        method: 'DELETE',
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        alert('Silme işlemi başarısız: ' + errorData.error);
        return;
      }
  
      // Başarılıysa frontend state güncelle
      setProductionLines(prev =>
        prev.filter(line => line.id !== deletedId)
      );
  
      alert('Üretim hattı başarıyla silindi!');
    } catch (error) {
      console.error('Silme hatası:', error);
      alert('Sunucu hatası oluştu.');
    }
  };
  
const handleUpdateQuantity = async (id, newQuantity, end_time) => {
  try {
    // Burada end_time'i otomatik oluşturma — doğrudan parametreden gelen değeri kullan
    await axios.put(`/api/daily-production/${id}`, {
      result_quantity: newQuantity,
      end_time: end_time
    });

    // Güncellenmiş verileri yeniden çek
    fetchProductionLines();
  } catch (err) {
    console.error('Güncelleme hatası:', err);
  }
};


  const handleCompleteLine = async (lineId) => {
    try {
      await axios.post(`/api/production/complete/${lineId}`);
      alert('Üretim tamamlandı.');
      fetchProductionLines();
    } catch (err) {
      alert('Tamamlama sırasında hata oluştu.');
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>Üretim Listesi (Haftalık)</Typography>
      <Typography variant="subtitle1" color="textSecondary">
        Son Güncelleme: {lastUpdatedDate && new Date(lastUpdatedDate).toLocaleString('tr-TR')}
      </Typography>

      {sortedDates.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage).map((date) => (
        <Card sx={{ mb: 3 }} key={date}>
          <CardContent>
            <GroupedTable
              date={date}
              data={groupedByDate[date]}
              onUpdateQuantity={handleUpdateQuantity}
              onDeleteLine={handleDeleteLine}
              onCompleteLine={handleCompleteLine}
            />
          </CardContent>
        </Card>
      ))}

      <Pagination
        count={totalPages}
        page={currentPage + 1}
        onChange={(e, value) => setCurrentPage(value - 1)}
        sx={{ mt: 2 }}
      />
    </Box>
  );
}

export default DailyProductionTable;
