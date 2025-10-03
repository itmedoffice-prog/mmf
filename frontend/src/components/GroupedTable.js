import React, { useState } from 'react';
import {
  Table, TableBody, TableCell, TableHead, TableRow,
  Typography, IconButton, TextField, Button
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import { format } from 'date-fns';
import confetti from 'canvas-confetti';

function GroupedTable({ date, data, onUpdateQuantity, onDeleteLine, onCompleteLine }) {
  const today = format(new Date(date), 'yyyy-MM-dd') !== format(new Date(), 'yyyy-MM-dd');
  const [activeLineId, setActiveLineId] = useState(null);

  const handleCompleteProduction = async (lineId) => {
    try {
      await onCompleteLine(lineId);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (err) {
      console.error('Tamamlama hatası:', err);
      alert('Tamamlama sırasında hata oluştu.');
    }
  };

  const handleRowClick = (lineId) => {
    setActiveLineId(lineId);
  };

  const sortedData = [...data].sort((a, b) => new Date(b.start_time) - new Date(a.start_time));

  return (
    <>
      <Typography variant="h6" gutterBottom>
        {format(new Date(date), 'dd.MM.yyyy')} - {data.length} üretim
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Hat Adı</TableCell>
            <TableCell>Ürün</TableCell>
            <TableCell>Başlangıç</TableCell>
            <TableCell>Bitiş</TableCell>
            <TableCell>Hedef</TableCell>
            <TableCell>Elde Edilen</TableCell>
            <TableCell>Personeller</TableCell>
            <TableCell>Düzenle</TableCell>
            <TableCell>Durum</TableCell>
            <TableCell>Sil</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedData.map((item) => (
            <EditableRow
              key={item.id}
              item={item}
              disabled={today}
              onUpdate={onUpdateQuantity}
              onRowClick={handleRowClick}
              handleCompleteProduction={handleCompleteProduction}
              onDeleteLine={onDeleteLine}
              isCompleted={item.is_completed}
            />
          ))}
        </TableBody>
      </Table>
    </>
  );
}

function EditableRow({
  item, onUpdate, onRowClick,
  handleCompleteProduction, onDeleteLine,
  isCompleted, disabled
}) {
  const [editing, setEditing] = useState(false);
  const [newValue, setNewValue] = useState(item.result_quantity || 0);
  const [newEndTime, setNewEndTime] = useState(item.end_time);

  const handleSave = () => {
    const endTimeToSend = newEndTime || new Date().toISOString();
    onUpdate(item.id, newValue, endTimeToSend);
    setEditing(false);
  };

  return (
    <TableRow onMouseEnter={() => onRowClick(item.id)} style={{ cursor: 'pointer' }}>
      <TableCell>{item.name}</TableCell>
      <TableCell>{item.image?.product_name}</TableCell>
      <TableCell>{new Date(item.start_time).toLocaleTimeString('tr-TR')}</TableCell>

      {/* Bitiş tarihi düzenlenebilir hale getirildi */}
      <TableCell>
        {editing ? (
          <TextField
            size="small"
            type="datetime-local"
            value={newEndTime ? format(new Date(newEndTime), "yyyy-MM-dd'T'HH:mm") : ""}
            onChange={(e) => setNewEndTime(new Date(e.target.value).toISOString())}
            InputLabelProps={{ shrink: true }}
          />
        ) : (
          newEndTime
            ? new Date(newEndTime).toLocaleString('tr-TR', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
                timeZone: 'Europe/Istanbul'
              })
            : '-'
        )}
      </TableCell>

      <TableCell>{item.target_quantity}</TableCell>

      {/* Elde edilen miktar */}
      <TableCell>
        {editing ? (
          <TextField
            size="small"
            type="number"
            value={newValue}
            onChange={(e) => setNewValue(Number(e.target.value))}
          />
        ) : (
          item.result_quantity || 0
        )}
      </TableCell>

      <TableCell>
        {item.employees?.map((emp) => (
          <Typography key={emp.id} variant="body2">
            {emp.name} {emp.surname}
          </Typography>
        ))}
      </TableCell>

      <TableCell>
        {editing ? (
          <IconButton onClick={handleSave}>
            <SaveIcon />
          </IconButton>
        ) : (
          <IconButton onClick={() => setEditing(true)}>
            <EditIcon />
          </IconButton>
        )}
      </TableCell>

      <TableCell>
        <Button
          variant="contained"
          color="success"
          onClick={() => handleCompleteProduction(item.id)}
          disabled={isCompleted}
        >
          <Typography
            variant="body2"
            style={{
              textDecoration: isCompleted ? 'line-through' : 'none',
              color: isCompleted ? 'gray' : 'black',
              marginTop: '4px',
            }}
          >
            {isCompleted ? 'Tamamlandı' : 'Tamamla'}
          </Typography>
        </Button>
      </TableCell>

      <TableCell>
        <Button variant="outlined" color="error" onClick={() => onDeleteLine(item.id)}>
          Sil
        </Button>
      </TableCell>
    </TableRow>
  );
}



export default GroupedTable;
 