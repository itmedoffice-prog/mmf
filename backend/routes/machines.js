const express = require('express');
const router = express.Router();
const { ProductionLine, Employee, ProductionLog, Product, Image } = require('../models');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { Machine, MaintenanceRequest, MaintenanceImage } = require('../models');


const PDFDocument = require('pdfkit');




const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../public/uploads')); // 📁 doğru klasör
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname); // 📄 benzersiz dosya adı
    }
});

router.post('/upload', multer({ storage: storage }).single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Dosya yüklenemedi' });
        }
    } catch (error) {
        console.error('Dosya işleme hatası:', error);
        res.status(500).json({ error: 'Dosya işlenirken hata oluştu' });
    }
});

// GET /machines/list - Tüm makineler ve bakım durumları
router.get('/list', async (req, res) => {
    try {
      const machines = await Machine.findAll({
        include: [
          {
            model: MaintenanceRequest,
            attributes: ['id', 'status', 'request_date', 'completed_date', 'severity', 'reported_by', 'feedback']
          }
        ],
        order: [
          ['id', 'ASC'],
          [MaintenanceRequest, 'request_date', 'DESC']
        ]
      });
  
      // Response'u daha okunabilir formatta hazırlayabiliriz
      const machineList = machines.map(machine => {
        return {
          id: machine.id,
          name: machine.name,
          department: machine.department,
          status: machine.status,
          image: machine.image_path ? `${machine.image_path}` : null, // resim yolu
          maintenanceRequests: machine.MaintenanceRequests.map(req => ({
            id: req.id,
            status: req.status,
            severity: req.severity,
            reported_by: req.reported_by,
            request_date: req.request_date,
            completed_date: req.completed_date,
            feedback: req.feedback
          }))
        };
      });
  
      res.json(machineList);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Makine listesi alınırken hata oluştu.' });
    }
  });


  router.get('/report/:id', async (req, res) => {
    try {
      const machine = await Machine.findByPk(req.params.id, {
        include: [{ model: MaintenanceRequest }]
      });
  
      if (!machine) return res.status(404).json({ error: 'Makine bulunamadı' });
  
      // PDF oluştur
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=${machine.name}_report.pdf`);
      doc.pipe(res);
  
      // Başlık
      doc.fontSize(20).text(`Makine Raporu - ${machine.name}`, { align: 'center' });
      doc.moveDown();
  
      // Makine Resmi
      if (machine.image_path) {
        const imagePath = path.join(__dirname, '../public/uploads/', machine.image_path);
        if (fs.existsSync(imagePath)) {
          doc.image(imagePath, { width: 200, align: 'center' });
          doc.moveDown();
        }
      }
  
      // Bakım ve verim analizi
      const planlananSure = 480; // dakika
      const durusSure = machine.MaintenanceRequests.reduce((sum, req) => {
        if (req.completed_date) {
          sum += (new Date(req.completed_date) - new Date(req.request_date)) / 60000;
        }
        return sum;
      }, 0);
      const availability = Math.max(0, ((planlananSure - durusSure) / planlananSure) * 100).toFixed(1);
  
      doc.fontSize(14).text(`Availability: ${availability}%`);
      doc.moveDown();
  
      // Bakım Tablosu
      doc.text('Bakım Detayları:', { underline: true });
      doc.moveDown(0.5);
  
      const tableTop = doc.y;
      const itemSpacing = 20;
      doc.text('ID', 50, tableTop);
      doc.text('Durum', 90, tableTop);
      doc.text('Şiddet', 150, tableTop);
      doc.text('Raporlayan', 220, tableTop);
      doc.text('Talep Tarihi', 320, tableTop);
      doc.text('Tamamlanma Tarihi', 420, tableTop);
  
      machine.MaintenanceRequests.forEach((req, i) => {
        const y = tableTop + itemSpacing * (i + 1);
        doc.text(req.id, 50, y);
        doc.text(req.status, 90, y);
        doc.text(req.severity || '-', 150, y);
        doc.text(req.reported_by, 220, y);
        doc.text(new Date(req.request_date).toLocaleDateString(), 320, y);
        doc.text(req.completed_date ? new Date(req.completed_date).toLocaleDateString() : '-', 420, y);
      });
  
      doc.end();
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Rapor oluşturulamadı' });
    }
  });
  


// GET /maintenance-requests/:id
router.get("/maintenance-requests/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const request = await MaintenanceRequest.findByPk(id, {
      include: [
        {
          model: Machine,
          attributes: ["name"],
        },
        {
          model: MaintenanceImage,
          as: "images",
          attributes: ["image_path", "id"],
        },
      ],
    });

    if (!request) {
      return res.status(404).json({ error: "Talep bulunamadı ❌" });
    }

    // JSON formatla
    const formatted = {
      id: request.id,
      machine_name: request.Machine?.name || "",
      reported_by: request.reported_by,
      description: request.description,
      status: request.status,
      request_date: request.request_date,
      completed_date: request.completed_date,
      feedback: request.feedback,
      severity: request.severity,
      completion_checked: request.completion_checked,
      images: request.images.map(img => ({
        id: img.id,
        path: img.image_path,
      })),
    };

    res.json(formatted);
  } catch (err) {
    console.error("Talep detay hatası:", err);
    res.status(500).json({ error: "Database error ❌" });
  }
});

router.delete("/maintenance-request-images/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const image = await MaintenanceImage.findByPk(id);
    if (!image) return res.status(404).json({ error: "Resim bulunamadı ❌" });

    // Dosya sil
    //const filePath = path.join(__dirname, "..", image.image_path);
    const filePath = path.resolve(__dirname, "public", image.image_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // DB kaydını sil
    await image.destroy();

    res.json({ message: "Resim silindi ✅" });
  } catch (err) {
    console.error("Resim silme hatası:", err);
    res.status(500).json({ error: "Resim silinirken hata oluştu ❌" });
  }
});
module.exports = router;   
