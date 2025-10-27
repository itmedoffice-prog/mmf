import React, { useEffect, useState } from "react";
import {
  Box, Card, CardContent, Button, Typography, Grid, FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar
} from "recharts";
import * as XLSX from 'xlsx';

export default function ManufactureDashboard() {
  const [data, setData] = useState([]);
  const [selectedProductType, setSelectedProductType] = useState("all");

  const productType = [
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
    { id: '16', name: 'Kuru Bone Hattı' }
  ];

  useEffect(() => {
    const fetchProduction = async () => {
      try {
        const res = await fetch("/api/daily-production");
        const json = await res.json();
        const mapped = json.map(d => ({
          date: d.start_time.split("T")[0],
          line: d.name,
          product: d?.product_type,
          target: Number(d.target_quantity),
          result: Number(d.result_quantity),
          lot: d.lot_number,
          isCompleted: d.is_completed,
          employees: d.employees
        }));
        setData(mapped);
      } catch (err) {
        console.error("Üretim verisi alınamadı", err);
      }
    };
    fetchProduction();
  }, []);

  // KPI
  const totalTarget = data.reduce((acc, d) => acc + d.target, 0);
  const totalResult = data.reduce((acc, d) => acc + d.result, 0);
  const performance = ((totalResult / totalTarget) * 100).toFixed(2);

  // Dropdown seçimine göre filtrelenmiş veri (LineChart 1)
  const filteredData = selectedProductType === "all"
    ? data
    : data.filter(d => d.line === selectedProductType);

  // BarChart için hat bazında toplam üretim
  const barData = Object.values(
    data.reduce((acc, d) => {
      if (!acc[d.line]) acc[d.line] = { line: d.line, total: 0 };
      acc[d.line].total += d.result;
      return acc;
    }, {})
  );
const exportToExcel = () => {
  // ------------------- 1️⃣ GENEL RAPOR -------------------
  const generalData = data.map(d => ({
    Tarih: d.date,
    Hat: d.line,
    Planlanan: d.target,
    Gerçekleşen: d.result,
    Lot: d.lot,
    Tamamlandı: d.isCompleted ? "Evet" : "Hayır",
    Çalışanlar: Array.isArray(d.employees)
      ? d.employees.map(e => `${e.name} ${e.surname}`).join(", ")
      : ""
  }));

  const generalSheet = XLSX.utils.json_to_sheet(generalData);
  const generalWorkbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(generalWorkbook, generalSheet, "Tüm Üretim Verisi");

  // Dosya 1: Genel üretim raporu
  XLSX.writeFile(generalWorkbook, "uretim_raporu.xlsx");

  // ------------------- 2️⃣ HATLARA GÖRE RAPOR -------------------
  const workbookByLine = XLSX.utils.book_new();

  // Hat bazında grupla
  const groupedByLine = data.reduce((acc, d) => {
    if (!acc[d.line]) acc[d.line] = [];
    acc[d.line].push({
      Tarih: d.date,
      Hat: d.line,
      Planlanan: d.target,
      Gerçekleşen: d.result,
      Lot: d.lot,
      Tamamlandı: d.isCompleted ? "Evet" : "Hayır",
      Çalışanlar: Array.isArray(d.employees)
        ? d.employees.map(e => `${e.name} ${e.surname}`).join(", ")
        : ""
    });
    return acc;
  }, {});

  // Her hat için ayrı sayfa oluştur
  Object.keys(groupedByLine).forEach(lineName => {
    const sheet = XLSX.utils.json_to_sheet(groupedByLine[lineName]);
    const safeName = lineName.substring(0, 31); // Excel sayfa ismi sınırı
    XLSX.utils.book_append_sheet(workbookByLine, sheet, safeName);
  });

  // Dosya 2: Hatlara göre üretim raporu
  XLSX.writeFile(workbookByLine, "hatlara_gore_uretim_raporu.xlsx");
};


  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        📊 Üretim Anlık Analiz Dashboard
      </Typography>

      <Button variant="contained" color="primary" onClick={exportToExcel} sx={{ mb: 3 }}>
        📥 Rapor Al
      </Button>

      {/* KPI Kartları */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: "#f0f4ff" }}>
            <CardContent>
              <Typography variant="h6">Planlanan Üretim</Typography>
              <Typography variant="h5">{totalTarget}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: "#e8fff0" }}>
            <CardContent>
              <Typography variant="h6">Gerçekleşen Üretim</Typography>
              <Typography variant="h5">{totalResult}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: "#fff6e5" }}>
            <CardContent>
              <Typography variant="h6">Performans</Typography>
              <Typography variant="h5">{performance}%</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Ürün Seçici */}
      <FormControl sx={{ minWidth: 250, mb: 3 }}>
        <InputLabel>Ürün Seç</InputLabel>
        <Select
          value={selectedProductType}
          label="Ürün Seç"
          onChange={(e) => setSelectedProductType(e.target.value)}
        >
          <MenuItem value="all">Tümü</MenuItem>
          {productType.map(line => (
            <MenuItem key={line.id} value={line.name}>{line.name}</MenuItem>
          ))}
        </Select>
        

      </FormControl> 
  
      {/* LineChart: Seçilen Hattın Günlük Trend */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Hatlara Göre Üretim ({selectedProductType === "all" ? "Tümü" : selectedProductType})
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="target" stroke="#8884d8" name="Planlanan" />
              <Line type="monotone" dataKey="result" stroke="#82ca9d" name="Gerçekleşen" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* LineChart: Tüm Hatların Günlük Trend */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Günlük Üretim 
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="target" stroke="#8884d8" name="Planlanan" />
              <Line type="monotone" dataKey="result" stroke="#82ca9d" name="Gerçekleşen" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* BarChart: Hat Bazlı Toplam Üretim */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Hattına Göre Toplam Üretim
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="line" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

    </Box>
  );
}
