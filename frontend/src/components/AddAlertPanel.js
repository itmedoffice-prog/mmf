import React, { useState, useContext } from 'react';
import { AlertContext } from '../context/AlertContext';

function AddAlertPanel() {
  const [message, setMessage] = useState('');
  const [duration, setDuration] = useState(10);
  const { setActiveAlert } = useContext(AlertContext);

  const handleSendAlert = () => {
    setActiveAlert({ message, duration });
    setTimeout(() => setActiveAlert(null), duration * 1000);
  };

  return (
    <div>
      <h2>Duyuru Ekle</h2>
      <input value={message} onChange={(e) => setMessage(e.target.value)} />
      <input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
      <button onClick={handleSendAlert}>Gönder</button>
    </div>
  );
}

export default AddAlertPanel;
