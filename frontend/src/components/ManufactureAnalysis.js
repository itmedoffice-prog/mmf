import React, { useEffect, useState } from "react";
import {
  Box, Card, CardContent, Button, Typography, Grid, FormControl, InputLabel, Select, MenuItem
} from "@mui/material";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar
} from "recharts";
 
import * as XLSX from 'xlsx';


export default function ManufactureDashboard() {
  useEffect(() => {
    const fetchProduction = async () => {
      try {
        const res = await fetch("/api/daily-production");
        const json = await res.json();
  
        // Gelen veriyi normalize et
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
  
        setData(mapped); // Artık chart ve KPI'lar doğru çalışır
      } catch (err) {
        console.error("Üretim verisi alınamadı", err);
      }
    };
  
    fetchProduction();
  }, []);
  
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
      {id:'10', name:'Set'},
      {id:'11', name:'Boyunluk'},
    ])
  const [data, setData] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("all");
  const [selectedProductType, setSelectedProductType] = useState("all");
  // KPI Hesaplama
  const totalTarget = data.reduce((acc, d) => acc + d.target, 0);
  const totalResult = data.reduce((acc, d) => acc + d.result, 0);
  const performance = ((totalResult / totalTarget) * 100).toFixed(2);
  
  const filteredData = data.filter(d =>
    selectedProduct === "all" ? true : d.product_type === selectedProduct
  );

  const exportToExcel = () => {
    console.log("Filtered Data:", filteredData);
  
    const exportData = data.map(d => ({
      Tarih: d.date || (d.start_time ? d.start_time.split("T")[0] : ""),
      Hattı: d.line || d.name || "",
      Ürün: d.image?.product_name || "",
      ÜrünTürü: d.product_type || "",
      Planlanan: d.target || d.target_quantity || 0,
      Gerçekleşen: d.result || d.result_quantity || 0,
      Performans: (d.target_quantity || d.target) 
        ? (((d.result || d.result_quantity) / (d.target || d.target_quantity)) * 100).toFixed(2) + "%"
        : "0%",
      Lot: d.lot_number || "",
      Tamamlandı: d.is_completed ? "Evet" : "Hayır",
      Çalışanlar: Array.isArray(d.employees)
        ? d.employees.map(e => `${e.name} ${e.surname}`).join(", ")
        : ""
    }));
    
  
    console.log("Export Data:", exportData);
  
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Üretim Raporu");
    XLSX.writeFile(workbook, "uretim_raporu.xlsx");
  };
  

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        📊 Üretim Anlık Analiz Dashboard
      </Typography>
      <Button variant="contained" color="primary" onClick={exportToExcel}>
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
      <FormControl sx={{ minWidth: 200, mb: 3 }}>
        <InputLabel>Ürün Seç</InputLabel>
        <Select
          value={selectedProductType}
          label="Ürün Seç"
          onChange={(e) => setSelectedProductType(e.target.value)}
        >
          <MenuItem value="all">Tümü</MenuItem>
          <MenuItem value="1">Islak Mendil</MenuItem>
          <MenuItem value="2">Bone ve Kese</MenuItem>
          <MenuItem value="3">Ultrasonik Kese</MenuItem>
          <MenuItem value="4">Krem</MenuItem>
          <MenuItem value="5">Hipokloroz</MenuItem>
          <MenuItem value="6">Etiketleme</MenuItem>
        </Select>
      </FormControl>

      {/* Line Chart: Günlük Trend */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Günlük Üretim Trend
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

      {/* Bar Chart: Hat Bazlı Toplamlar */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Hattına Göre Toplam Üretim
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={Object.values(
             data.reduce((acc, d) => {
              acc[d.line] = acc[d.line] || { line: d.line, total: 0 };
              acc[d.line].total += d.result;
              return acc;
            }, {})
            
            )}>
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
