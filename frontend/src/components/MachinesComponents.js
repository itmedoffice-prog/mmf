import React, { useEffect, useState, useRef } from 'react';
import { 
  Box, List, ListItem, ListItemText, Typography, Button, Card, CardContent, LinearProgress 
} from '@mui/material';
import { Chart, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import axios from 'axios';

Chart.register(ArcElement, Tooltip, Legend);

// ---------------- MachineState ----------------
export function MachineState() {
  const [machines, setMachines] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMachines = async () => {
      try {
        const res = await axios.get('api/machines/list');
        setMachines(res.data);
      } catch (err) {
        console.error(err);
        setError('Makine listesi alınamadı.');
      } finally {
        setLoading(false);
      }
    };
    fetchMachines();
  }, []);

  if (loading) return <p>Yükleniyor...</p>;
  if (error) return <p>{error}</p>;

  return (
    <Box display="flex" gap={3}>
      {/* Sol panel */}
      <Box width="220px" borderRight="1px solid #ccc" sx={{ maxHeight: '80vh', overflowY: 'auto', p: 1 }}>
        <Typography variant="h6">Makineler</Typography>
        <List>
          {machines.map(machine => (
            <ListItem
              key={machine.id}
              button
              selected={selectedMachine?.id === machine.id}
              onClick={() => setSelectedMachine(machine)}
            >
              <ListItemText primary={machine.name} />
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Sağ panel */}
      <Box flex={1}>
        {selectedMachine ? (
          <Card>
            <CardContent>
              <Typography variant="h5">{selectedMachine.name}</Typography>
              {selectedMachine.image && (
                <img src={selectedMachine.image} alt={selectedMachine.name} style={{ maxWidth: 200, margin: '10px 0' }} />
              )}

              <Typography variant="subtitle1" mt={2}>Bakım Talepleri</Typography>
              {selectedMachine.maintenanceRequests.length > 0 ? (
                <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Durum</th>
                      <th>Şiddet</th>
                      <th>Raporlayan</th>
                      <th>Talep Tarihi</th>
                      <th>Tamamlanma Tarihi</th>
                      <th>Not</th>
                      <th>Resim</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedMachine.maintenanceRequests.map(req => (
                      <tr key={req.id}>
                        <td>{req.id}</td>
                        <td>{req.status}</td>
                        <td>{req.severity || '-'}</td>
                        <td>{req.reported_by}</td>
                        <td>{new Date(req.request_date).toLocaleString()}</td>
                        <td>{req.completed_date ? new Date(req.completed_date).toLocaleString() : '-'}</td>
                        <td>{req.feedback || '-'}</td>
                        <td>
  {req.images?.[0] ? (
    <img 
      src={`http://localhost:5000/${req.images[0]}`} 
      alt="Makine resmi" 
      style={{ width: 50, height: 50, objectFit: 'contain' }} 
    />
  ) : (
    '-'
  )}
</td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <Typography>Bu makineye ait bakım talebi yok.</Typography>
              )}
            </CardContent>
          </Card>
        ) : (
          <Typography>Soldaki makinelerden birini seçin.</Typography>
        )}
      </Box>
    </Box>
  );
}
export function MachineAnalyz() {
  const [machines, setMachines] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("/machines/list")
      .then((res) => setMachines(res.data))
      .catch((err) => {
        console.error(err);
        setError("Makine listesi alınamadı.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Yükleniyor...</p>;
  if (error) return <p>{error}</p>;

  const calculateOEE = (machine) => {
    const planlananSure = 480;
    const durusSure = machine.maintenanceRequests.reduce((sum, req) => {
      if (req.completed_date) {
        const start = new Date(req.request_date);
        const end = new Date(req.completed_date);
        sum += (end - start) / 60000;
      }
      return sum;
    }, 0);

    const availability = Math.max(0, (planlananSure - durusSure) / planlananSure);
    const idealUretim = 400;
    const gercekUretim = machine.maintenanceRequests.length;
    const performance = idealUretim ? gercekUretim / idealUretim : 0;
    const hataliUrun = 0;
    const quality = gercekUretim ? (gercekUretim - hataliUrun) / gercekUretim : 0;
    const oee = availability * performance * quality;

    return {
      availability: (availability * 100).toFixed(1),
      performance: (performance * 100).toFixed(1),
      quality: (quality * 100).toFixed(1),
      oee: (oee * 100).toFixed(1),
    };
  };

  const oee = selectedMachine ? calculateOEE(selectedMachine) : null;

  return (
    <Box
      display="flex"
      flexDirection={{ xs: "column", md: "row" }}
      gap={3}
      sx={{
        p: 2,
        alignItems: "flex-start",
        justifyContent: "center",
        bgcolor: "#f9f9f9",
        minHeight: "100vh",
      }}
    >
      {/* Sol Panel */}
      <Box
        width={{ xs: "100%", md: "240px" }}
        borderRight={{ md: "1px solid #ddd" }}
        sx={{
          maxHeight: "80vh",
          overflowY: "auto",
          p: 1,
          bgcolor: "#fff",
          borderRadius: 2,
          boxShadow: 1,
        }}
      >
        <Typography
          variant="h6"
          textAlign="center"
          sx={{ mb: 1, color: "#333", fontWeight: 600 }}
        >
          Makineler
        </Typography>
        <List>
          {machines.map((machine) => (
            <ListItem
              key={machine.id}
              button
              selected={selectedMachine?.id === machine.id}
              onClick={() => setSelectedMachine(machine)}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                "&.Mui-selected": {
                  backgroundColor: "#1976d21a",
                },
              }}
            >
              <ListItemText primary={machine.name} />
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Sağ Panel */}
      <Box
        flex={1}
        display="flex"
        justifyContent="center"
        alignItems="flex-start"
        sx={{ mt: { xs: 2, md: 0 } }}
      >
        {selectedMachine ? (
          <Card
            sx={{
              width: "100%",
              maxWidth: 500,
              bgcolor: "#fff",
              boxShadow: 3,
              borderRadius: 3,
              p: 1,
            }}
          >
            <CardContent>
              <Typography
                variant="h5"
                sx={{ mb: 1, textAlign: "center", fontWeight: 600 }}
              >
                {selectedMachine.name}
              </Typography>

              {selectedMachine.image && (
                <Box display="flex" justifyContent="center">
                  <img
                    src={selectedMachine.image}
                    alt={selectedMachine.name}
                    style={{
                      maxWidth: "150px",
                      borderRadius: "10px",
                      margin: "10px auto",
                    }}
                  />
                </Box>
              )}

              {oee && (
                <Box>
                  <Typography variant="body2">Availability: {oee.availability}%</Typography>
                  <LinearProgress
                    variant="determinate"
                    value={oee.availability}
                    color="success"
                    sx={{ mb: 1 }}
                  />

                  <Typography variant="body2">Performance: {oee.performance}%</Typography>
                  <LinearProgress
                    variant="determinate"
                    value={oee.performance}
                    color="primary"
                    sx={{ mb: 1 }}
                  />

                  <Typography variant="body2">Quality: {oee.quality}%</Typography>
                  <LinearProgress
                    variant="determinate"
                    value={oee.quality}
                    color="warning"
                    sx={{ mb: 1 }}
                  />

                  <Typography variant="body2">OEE: {oee.oee}%</Typography>
                  <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    sx={{ mt: 2 }}
                  >
                    <div style={{ width: 180, height: 180 }}>
                      <Doughnut
                        data={{
                          labels: ["OEE", "Kayıp"],
                          datasets: [
                            {
                              data: [oee.oee, 100 - oee.oee],
                              backgroundColor: ["#4caf50", "#e0e0e0"],
                            },
                          ],
                        }}
                        options={{
                          maintainAspectRatio: false,
                          plugins: { legend: { position: "bottom" } },
                        }}
                      />
                    </div>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        ) : (
          <Typography color="textSecondary">
            Soldaki makinelerden birini seçin.
          </Typography>
        )}
      </Box>
    </Box>
  );
}

// ---------------- MachineReport ----------------
export function MachineReport() {
  const [machines, setMachines] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const reportRef = useRef(null);

  useEffect(() => {
    axios.get("/machines/list")
      .then(res => setMachines(res.data))
      .catch(err => console.error(err));
  }, []);

  const handleDownloadReport = async () => {
    if (!selectedMachine) return alert("Lütfen bir makine seçin");

    const doc = new jsPDF("p", "mm", "a4");
    const canvas = await html2canvas(reportRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const imgProps = doc.getImageProperties(imgData);
    const pdfWidth = doc.internal.pageSize.getWidth() - 20;
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    doc.addImage(imgData, "PNG", 10, 10, pdfWidth, pdfHeight);
    doc.save(`${selectedMachine.name}-rapor.pdf`);
  };

  return (
    <Box display="flex" gap={3} p={2}>
      {/* Sol panel */}
      <Box width="220px" borderRight="1px solid #ccc" sx={{ maxHeight: '80vh', overflowY: 'auto', p: 1 }}>
        <Typography variant="h6">Makineler</Typography>
        <List>
          {machines.map(machine => (
            <ListItem
              key={machine.id}
              button
              selected={selectedMachine?.id === machine.id}
              onClick={() => setSelectedMachine(machine)}
            >
              <ListItemText primary={machine.name} />
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Sağ panel */}
      <Box flex={1} p={2}>
        {selectedMachine ? (
          <>
            <Box ref={reportRef} sx={{ p: 2, border: "1px solid #ccc", borderRadius: 2 }}>
              <Typography variant="h4" gutterBottom>
                {selectedMachine.name}
              </Typography>
              {selectedMachine.image && (
                <img
                  src={selectedMachine.image}
                  alt={selectedMachine.name}
                  style={{ maxWidth: 200, margin: "10px 0" }}
                />
              )}

              <Typography variant="h6" mt={2}>Bakım Talepleri</Typography>
              <table
                border="1"
                cellPadding="6"
                style={{ borderCollapse: "collapse", width: "100%", marginBottom: 10 }}
              >
                <thead style={{ backgroundColor: "#1976d2", color: "#fff" }}>
                  <tr>
                    <th>ID</th>
                    <th>Durum</th>
                    <th>Şiddet</th>
                    <th>Raporlayan</th>
                    <th>Talep Tarihi</th>
                    <th>Tamamlanma Tarihi</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedMachine.maintenanceRequests.length > 0 ? (
                    selectedMachine.maintenanceRequests.map(req => (
                      <tr key={req.id}>
                        <td>{req.id}</td>
                        <td>{req.status}</td>
                        <td>{req.severity || "-"}</td>
                        <td>{req.reported_by}</td>
                        <td>{new Date(req.request_date).toLocaleDateString()}</td>
                        <td>{req.completed_date ? new Date(req.completed_date).toLocaleDateString() : "-"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="6">Bakım talebi yok</td></tr>
                  )}
                </tbody>
              </table>
            </Box>

            <Button variant="contained" color="primary" onClick={handleDownloadReport}>
              PDF Olarak İndir
            </Button>
          </>
        ) : (
          <Typography>Soldaki makinelerden birini seçin</Typography>
        )}
      </Box>
    </Box>
  );
}
