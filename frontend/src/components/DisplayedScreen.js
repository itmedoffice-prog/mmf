import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { AlertContext } from '../context/AlertContext'; 

function DisplayedScreen() {
  const { activeAlert } = useContext(AlertContext);
  const [productions, setProductions] = useState([]);
  const [error, setError] = useState('');
  const [scrollIndex, setScrollIndex] = useState(0);
 

   useEffect(() => {
  fetchProductions(); // ilk yükleme

  const interval = setInterval(() => {
    fetchProductions(); // her 30 saniyede bir yenile
  }, 30000);

  return () => clearInterval(interval);
}, []);


  const fetchProductions = async () => {
    try {
      const response = await axios.get('/api/daily-production');
      if (response.status === 200) {
        const today = format(new Date(), 'yyyy-MM-dd');
        const filtered = response.data.filter((prod) => {
          const startDate = format(new Date(prod.start_time), 'yyyy-MM-dd');
          if (prod.end_time === null) return true;
          return startDate === today;
        });
        setProductions(filtered);
      } else {
        setError('Üretim verileri yüklenemedi.');
      }
    } catch (err) {
      setError('Hata oluştu: ' + err.message);
    }
  };

  const activeProductions = productions.filter((prod) => prod.end_time === null);

  useEffect(() => {
    const interval = setInterval(() => {
      setScrollIndex((prevIndex) =>
        activeProductions.length > 0 ? (prevIndex + 1) % activeProductions.length : 0
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [activeProductions]);

  return (
    <div
      style={{
        width: '100%',
        height: '100vh',
        padding: '5px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: '#f5f5f5',
      }}
    >
   
      <h1
        style={{
          fontSize: '3.9vw',
          fontWeight: 'bold',
          marginBottom: '20px',
          textAlign: 'center',
        }}
      >
        Devam Eden Üretimler
      </h1>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {productions.length === 0 ? (
        <p style={{ fontSize: '1.8vw' }}>Hiç üretim bulunmamaktadır.</p>
      ) : activeProductions.length === 0 ? (
        <p style={{ fontSize: '1.8vw' }}>Şu anda devam eden üretim bulunmamaktadır.</p>
      ) : (
        <div
          style={{
            width: '100%',
            maxWidth: '1800px',
            height: '100%',
            overflow: 'hidden',
            position: 'relative',
            flex: 1,
          }}
        >
          <div
            style={{
              display: 'flex',
              width: '100%',
              height: '100%',
              transform: `translateX(-${scrollIndex * 100}%)`,
              transition: 'transform 0.6s ease-in-out',
            }}
          >
            {activeProductions.map((prod, index) => (
              <div
                key={index}
                style={{
                  minWidth: '100%',
                  height: '100%',
                  padding: 10,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  boxSizing: 'border-box',
                }}
              >
                {/* Kart */}
                <div
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: 20,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    padding: 40,
                    width: '100%',
                    height: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr', // 3 sütun
                    gap: 40,
                  }}
                >
                
                  {/* Sol taraf: Başlık + Resim */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-start',
                      alignItems: 'center',
                    }}
                  >
                    <h2
                      style={{
                        fontSize: '2.8vw',
                        fontWeight: 'bold',
                        textAlign: 'center',
                      }}
                    >
                      {prod.name}
                    </h2>
                    {prod.image ? (
                      <img
                        src={`http://localhost:5000/${prod.image.filepath}`}
                        alt={prod.name}
                        style={{
                          width: '100%',
                          maxWidth: '700px',
                          maxHeight: '400px',
                          objectFit: 'contain',
                          borderRadius: 12,
                          marginTop: '-10px',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          maxWidth: 700,
                          maxHeight: 600,
                          background: '#eaeaea',
                          borderRadius: 12,
                          display: 'flex',
                          justifyContent: 'center',
                          fontSize: '2vw',
                          color: '#888',
                        }}
                      >
                        Resim Yok
                      </div>
                    )}
                  </div>

                  {/* Sağ taraf: Bilgiler + Personeller (2 sütun birleşik) */}
                  <div
                    style={{
                      gridColumn: 'span 2',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: '0 20px',
                    }}
                  >
                    <div>
                      <p style={infoStyle}>
                        Ürün: <strong>{prod.image?.product_name || '-'} </strong> 
                      </p>
                      <p style={infoStyle}>
                        Hedef Adet: <strong> {prod.target_quantity} </strong>
                      </p>
                      <p style={infoStyle}>
                        Başlangıç: <strong>{format(new Date(prod.start_time), 'HH:mm')}</strong>
                      </p>
                  
                      <div>
                        <p style={{ fontSize: '1.8vw' }}>Personeller:</p>
                        {prod.employees?.length > 0 ? (
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '12px',
                            }}
                          >

                            {prod.employees.map((emp, i) => (
                              <span
                                key={i}
                                style={{
                                  background: '#007bff',
                                  color: '#fff',
                                  padding: '10px 16px',
                                  borderRadius: 30,
                                  fontSize: '1.9vw',
                                  fontWeight: 'bold',
                                }}
                              >
                                <strong> {emp.name} {emp.surname}  </strong>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p style={{ fontSize: '1.4vw', color: '#555' }}>
                            Personel atanmadı
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const infoStyle = {
  fontSize: '1.9vw',
  marginBottom: '20px',
};

export default DisplayedScreen;
