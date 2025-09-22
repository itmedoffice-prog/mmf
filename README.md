# Fabrika Yönetim Sistemi

Bu sistem, fabrika üretim hattı yönetimini otomatize eden bir web uygulamasıdır. İki ana arayüz içerir:

## Özellikler

### Yönetici Paneli
- Yeni üretim hatları oluşturma
- üretim hattı başlangıç ve bitiş saatlerini belirleme
- Hedef üretim adetlerini ayarlama
- Aktif üretim hatları takibi
- Personel yönetimi

### Üretim Kontrol Paneli
- Aktif üretim hatları görüntüleme
- Çalışan personeller listesi
- Üretim istatistikleri
- 2 dakikada bir otomatik güncelleme

## Kurulum

### Backend Kurulumu
1. Gerekli paketleri yükleyin:
```bash
pip install -r requirements.txt
```

2. Veritabanını oluşturun:
```bash
python main.py
```

### Frontend Kurulumu
1. Frontend klasörüne gidin:
```bash
cd frontend
```

2. Gerekli paketleri yükleyin:
```bash
npm install
```

3. Frontend'i başlatın:
```bash
npm start
```

## Kullanım

### Yönetici Paneli
- `/admin` adresine giderek yönetici paneline erişebilirsiniz
- Yeni üretim hatları ekleyebilir, mevcut hatları takip edebilirsiniz

### Üretim Kontrol Paneli
- Ana sayfada (`/`) üretim kontrol paneline erişebilirsiniz
- 2 dakikada bir otomatik olarak güncellenen üretim hatları görüntüleyebilirsiniz

## Teknik Detaylar

- Backend: Flask (Python)
- Frontend: React.js
- Veritabanı: SQLite
- UI Framework: Material-UI
- API: RESTful
