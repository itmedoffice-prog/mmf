import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button } from '@mui/material';
import axios from 'axios';
import { useParams } from 'react-router-dom';

function MachineMaintenanceForm() {
  const { id } = useParams();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    machine_id: "",
    machine_name: "",
    reported_by: "",
    description: "",
    status: "Pending"
  });

  useEffect(() => {
    if (id) {
      setFormData((prev) => ({ ...prev, machine_id: id }));
      axios.get(`/api/machines/${id}`)
        .then((res) => {
          setFormData((prev) => ({
            ...prev,
            machine_id: id,
            machine_name: res.data.name
          }));
        })
        .catch((err) => {
          console.error("Makine bilgisi alınamadı ❌", err);
        });
    }
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        machine_id: formData.machine_id,
        reported_by: formData.reported_by,
        description: formData.description,
        status: formData.status
      };

      await axios.post('/api/maintenance-requests', payload);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert("Kayıt başarısız ❌");
    }
  };

  if (submitted) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          px: 2
        }}
      >
        <Card sx={{ width: { xs: "95%", sm: 400 }, p: 3, boxShadow: 3 }}>
          <CardContent sx={{ textAlign: "center" }}>
            <Typography variant="h5" color="success.main" gutterBottom>
              ✅ Talebiniz alınmıştır
            </Typography>
            <Typography variant="body1">
              En kısa sürede işleme alınacaktır.
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        px: 2
      }}
    >
      <Card sx={{ width: { xs: "95%", sm: 400 }, p: 3, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Makine Bakım Formu
          </Typography>

          <TextField
            fullWidth
            label="Makine ID"
            name="machine_id"
            value={formData.machine_id}
            sx={{ my: 2 }}
            disabled
          />

          <TextField
            fullWidth
            label="Makine Adı"
            name="machine_name"
            value={formData.machine_name}
            sx={{ my: 2 }}
            disabled
          />

          <TextField
            fullWidth
            label="Bildiren Kişi"
            name="reported_by"
            value={formData.reported_by}
            onChange={handleChange}
            sx={{ my: 2 }}
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Açıklama"
            name="description"
            value={formData.description}
            onChange={handleChange}
            sx={{ my: 2 }}
          />

          <Button
            fullWidth
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            sx={{ mt: 2 }}
          >
            Kaydet
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}

export default MachineMaintenanceForm;
