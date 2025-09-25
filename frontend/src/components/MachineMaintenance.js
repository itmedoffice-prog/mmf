import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from "@mui/material";
import axios from "axios";
import { format } from 'date-fns';
import { MachineState, MachineAnalyz, MachineReport } from './MachinesComponents';
import CloseIcon from '@mui/icons-material/Close';

function MachineMaintenance() {
  const [activeTab, setActiveTab] = useState("talep");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);

  // Not & Resim için state
  const [note, setNote] = useState("");
  const [image, setImage] = useState(null);
  const [loadingComplete, setLoadingComplete] = useState(false);

  // Listeyi çek
  const fetchRequests = () => {
    setLoading(true);
    axios
      .get("/api/maintenance-requests")
      .then((res) => {
        setRequests(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Bakım talepleri alınamadı");
        setLoading(false);
      });
  };
useEffect(() => {
  if (selectedRequest) {
    setNote(selectedRequest.feedback || "");
  }
}, [selectedRequest]);

  useEffect(() => {
    if (activeTab === "talep") {
      fetchRequests();
    }
  }, [activeTab]);

  const tabs = [
    { id: "talep", label: "Talep Çizelgesi" },
    { id: "durum", label: "Makine Durumu" },
    { id: "verim", label: "Makine Verim Analizi" },
    { id: "rapor", label: "Rapor Al" },
  ];
  const handleDelete = async (id) => {
    if (!window.confirm("Bu talebi silmek istediğine emin misin?")) return;
    try {
      await axios.delete(`/api/maintenance-requests/${id}`);
      alert("Talep silindi 🗑️");
      fetchRequests(); // listeyi yenile
    } catch (err) {
      console.error(err);
      alert("Talep silinirken hata oluştu ❌");
    }
  };
  const handleOpenRequest = async (id) => {
    try {
      const res = await axios.get(`/machines/maintenance-requests/${id}`);
      setSelectedRequest(res.data); // güncel veri modal'a
      setNote(res.data.feedback || ""); // note state'i güncelleniyor
      setImage(null); // önceki eklenen image sıfırlanıyor
    } catch (err) {
      console.error("Talep açılırken hata:", err);
      alert("Talep detayları alınamadı ❌");
    }
  };
  const handleRemoveImage = async (index) => {
    if (!selectedRequest) return;
  
    const image = selectedRequest.images[index];
  
    // ID kontrolü
    if (!image?.id) {
      alert("Resim ID bulunamadı ❌");
      return;
    }
  
    try {
      await axios.delete(`/machines/maintenance-request-images/${image.id}`);
      
      const updatedImages = [...selectedRequest.images];
      updatedImages.splice(index, 1);
      setSelectedRequest({ ...selectedRequest, images: updatedImages });
    } catch (err) {
      console.error("Resim silme hatası:", err);
      alert("Resim silinirken hata oluştu ❌");
    }
  };
  
  const handleComplete = async () => {
    if (!selectedRequest) return;
  
    const formData = new FormData();
    formData.append("note", note || ""); // boşsa boş string gönder
    formData.append("severity", selectedRequest.severity || "normal");
    formData.append(
      "completion_checked",
      selectedRequest.completion_checked ? "true" : "false"
    );
  
    if (image) formData.append("image", image);
  
    try {
      setLoadingComplete(true);
  
      const response = await axios.post(
        `/api/maintenance-requests/${selectedRequest.id}/complete`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
  
      alert(response.data.message || "Talep tamamlandı ✅");
      setSelectedRequest(null);
      setNote("");
      setImage(null);
  
      // listeyi güncelle
      fetchRequests();
    } catch (err) {
      console.error("Tamamlama hatası:", err);
      alert("Talep tamamlanırken hata oluştu ❌");
    } finally {
      setLoadingComplete(false);
    }
  };
  

  return (
    <Box sx={{ p: 3 }}>
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Makine Bakım Takip Sistemi
          </Typography>
          {/* Tab butonları */}
          <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "contained" : "outlined"}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedRequest(null);
                }}
              >
                {tab.label}
              </Button>
            ))}
          </Box>

          {/* Tab içerikleri */}
          {activeTab === "talep" && (
            <Paper sx={{ overflowX: "auto", mt: 2 }}>
              {loading ? (
                <CircularProgress />
              ) : error ? (
                <Typography color="error">{error}</Typography>
              ) : (
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Durum</TableCell>
                      <TableCell>Makine Adı</TableCell>
                      <TableCell>Makine Resmi</TableCell>
                      <TableCell>Bildiren</TableCell>
                      <TableCell>Açıklama</TableCell>
                      <TableCell>Talep Tarihi</TableCell>
                      <TableCell>Tamamlanma Tarihi</TableCell>
                      <TableCell>İşlem</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {requests.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Box
                              sx={{
                                width: 12,
                                height: 12,
                                borderRadius: "50%",
                                backgroundColor:
                                  r.status === "tamamlandı"
                                    ? "green"
                                    : r.status === "işlem aşamasında"
                                    ? "gold"
                                    : "grey",
                              }}
                            />
                            <Typography sx={{ fontWeight: "bold" }}>{r.status}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{r.machine_name}</TableCell>
                        <TableCell>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <MaintenanceImageCell images={r.images} />
                </Box>
              </TableCell>

                        <TableCell>{r.reported_by}</TableCell>
                        <TableCell>{r.description}</TableCell>
                        <TableCell>{format(new Date(r.request_date), 'dd.MM.yyyy HH:mm') || "-"}</TableCell>
                        <TableCell>{format(new Date(r.completed_date), 'dd.MM.yyyy HH:mm') || "-"}</TableCell> 
                        <TableCell>    
                          
  <Button 
    size="small" 
    color="error" 
    onClick={() => handleDelete(r.id)} 
    sx={{ ml: 1 }}
  >
    Sil
  </Button> 
  <Button 
    size="small" 
    onClick={() => handleOpenRequest(r.id)} // Düzenle butonu
  >
    Düzenle
  </Button>

  <Button size="small" onClick={() => setSelectedRequest(r)}>
                            Detaya Git
                          </Button>
</TableCell>
                        
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Paper>
          )}

          {activeTab === "durum" && (
            <Typography>
             <MachineState />
            </Typography>
          )}

          {activeTab === "verim" && (
            <Typography>
             <MachineAnalyz />
            </Typography>
          )}

          {activeTab === "rapor" && (
            <Typography>
             <MachineReport />
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Detay Modal */}
    {/* Detay Modal */}
    <Dialog
  open={!!selectedRequest}
  onClose={() => setSelectedRequest(null)}
  fullWidth
  maxWidth="sm"
>
  {selectedRequest && (
    <>
      <DialogTitle>
        Talep Detayı - #{selectedRequest.id}
      </DialogTitle>
      <DialogContent dividers>
        <Typography><b>Makine:</b> {selectedRequest.machine_name}</Typography>
        <Typography><b>Bildiren:</b> {selectedRequest.reported_by}</Typography>
        <Typography><b>Açıklama:</b> {selectedRequest.description}</Typography>
        <Typography><b>Durum:</b> {selectedRequest.status}</Typography>
        <Typography>
          <b>Talep Tarihi:</b> {format(new Date(selectedRequest.request_date), 'dd.MM.yyyy HH:mm') || "-"}
        </Typography>
        <Typography>
          <b>Tamamlanma:</b> {format(new Date(selectedRequest.completed_date), 'dd.MM.yyyy HH:mm') || "-"}
        </Typography>

        {/* Not */}
        <TextField
          label="Not Ekle"
          multiline
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          fullWidth
          sx={{ mt: 2 }}
        />

        {/* Severity */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2">Önem Derecesi:</Typography>
          <select
            value={selectedRequest.severity || "normal"}
            onChange={(e) =>
              setSelectedRequest({ ...selectedRequest, severity: e.target.value })
            }
          >
            <option value="low">Düşük</option>
            <option value="normal">Normal</option>
            <option value="high">Yüksek</option>
          </select>
        </Box>

        {/* Completion Checked */}
        <Box sx={{ mt: 2 }}>
          <label>
            <input
              type="checkbox"
              checked={selectedRequest.completion_checked || false}
              onChange={(e) =>
                setSelectedRequest({
                  ...selectedRequest,
                  completion_checked: e.target.checked,
                })
              }
            />
            Tamamlanma kontrol edildi
          </label>
        </Box>

        {/* Resimler */}
        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {selectedRequest.images?.map((img, idx) => (
            <img
              key={idx}
              src={`http://192.168.10.4:3002/${img}`}
              alt={`Maintenance ${idx}`}
              style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
            />
          ))}
        </Box>

       {/* Resimler */}
<Box sx={{ mt: 2 }}>
  <Typography variant="body2">Resimler:</Typography>
  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
  {selectedRequest.images.map((img, i) => (
  <Box key={img.id} sx={{ position: "relative", display: "inline-block", mr: 1 }}>
    <img
      src={`http://192.168.10.4:3002/${img.image_path}`}
      style={{ maxWidth: 100, maxHeight: 100, borderRadius: 8 }}
    />
    <IconButton
      size="small"
      onClick={() => handleRemoveImage(i)}
      sx={{
        position: "absolute",
        top: -10,
        right: -10,
        backgroundColor: "red",
        color: "white",
      }}
    >
      ✕
    </IconButton>
  </Box>
))}
  </Box>
</Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setSelectedRequest(null)}>Kapat</Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleComplete}
          disabled={loadingComplete} // Tamamla sırasında disable
        >
          {loadingComplete ? <CircularProgress size={24} /> : "Tamamla"}
        </Button>
      </DialogActions>
    </>
  )}
</Dialog>
    </Box>
  );
}




export function MaintenanceImageCell({ images }) {
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleOpen = (index = 0) => {
    setSelectedIndex(index);
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  return (
    <>
      <TableCell>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          {images.length > 0 ? (
            <img
              src={`http://192.168.10.4:3002/${images[0]}`}
              alt="Maintenance"
              style={{
                width: '100%',
                maxWidth: 200,
                maxHeight: 200,
                objectFit: 'contain',
                borderRadius: 8,
                cursor: 'pointer', // tıklanabilir olduğunu gösterir
              }}
              onClick={() => handleOpen(0)}
            />
          ) : (
            <Typography>Resim yok mu</Typography>
          )}
        </Box>
      </TableCell>

      <Dialog open={open} onClose={handleClose} maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Box>
        <DialogContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          {images.map((img, idx) => (
            <img
              key={idx}
              src={`http://192.168.10.4:3002/${img}`}
              alt={`Maintenance ${idx}`}
              style={{
                maxWidth: '30vw',
                maxHeight: '60vh',
                objectFit: 'contain',
                borderRadius: 8,
              }}
            />
          ))}
        </DialogContent>
      </Dialog>
    </>
  );
}



export default MachineMaintenance ;
