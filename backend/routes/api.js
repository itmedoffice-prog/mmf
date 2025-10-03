const express = require('express');
const router = express.Router();
const { ProductionLine, Employee, ProductionLog, Product, Image } = require('../models');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const csv = require('csv-parser');
const { Sequelize } = require('sequelize');
const sequelize = require('../config/db'); 
const { Machine, MaintenanceRequest, MaintenanceImage } = require('../models');
const { sendMail } = require("../config/mailer");

 const { notifyNewJob } = require("../ws");
// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/uploads')); // 📁 doğru klasör
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

router.post('/upload-image', upload.single('image'), async (req, res) => {
  const { product_name } = req.body;

  try {
    // Ürün objesini oluştur (resim opsiyonel)
    const productData = {
      product_name: product_name
    };

    // Resim varsa alanları ekle
    if (req.file) {
      productData.image = {
        filename: req.file.originalname,
        filepath: 'uploads/' + req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size
      };
    }

    // Kaydı oluştur
    const product = await Image.create(productData);

    res.status(201).json({
      message: 'Ürün başarıyla kaydedildi.',
      product: {
        id: product.id,
        name: product.name,
        image: product.image || null
      }
    });

  } catch (error) {
    console.error('Kayıt hatası:', error);
    res.status(500).json({ error: 'Kayıt işlemi başarısız.' });
  }
});


router.post('/upload-bulk', async (req, res) => {
  // req.body doğrudan array olabilir
  const products = Array.isArray(req.body) ? req.body : (req.body.products || []);

  if (!products.length) {
    return res.status(400).json({ error: 'Resim listesi boş veya hatalı.' });
  }

  try {
    const savedProducts = await Image.bulkCreate(
      products.map(p => ({product_name: p.name }))
    );
    res.status(201).json({ message: 'Toplu kayıt başarılı', products: savedProducts });
  } catch (error) {
    console.error('Toplu kayıt hatası:', error);
    res.status(500).json({ error: 'Kayıt işlemi başarısız.' });
  }
});


router.get('/upload-image', async (req, res) => {
  try {
    const images = await Image.findAll(); // tüm kayıtları getir

    res.status(200).json({
      message: 'Resimler başarıyla listelendi.',
      data: images
    });
  } catch (error) {
    console.error('Resim listeleme hatası:', error);
    res.status(500).json({ error: 'Resimler listelenemedi.' });
  }
});

router.put('/upload-image/:id', upload.single('image'), async (req, res) => {
  const { id } = req.params;
  const { product_name } = req.body;

  try {
    const image = await Image.findByPk(id);

    if (!image) {
      return res.status(404).json({ error: 'Resim bulunamadı.' });
    }

    // Yeni resim geldiyse eski dosyayı sil
    if (req.file) {
      if (image.filepath) {  // filepath var mı kontrol et
        const oldFilePath = path.join(__dirname, '..', image.filepath);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
    
      // Yeni dosya bilgilerini set et
      image.filename = req.file.originalname;
      image.filepath = 'uploads/' + req.file.filename;
      image.mimetype = req.file.mimetype;
      image.size = req.file.size;
    }
    // Ürün adını güncelle
    if (product_name) {
      image.product_name = product_name;
    }

    await image.save();

    res.status(200).json({
      message: 'Resim başarıyla güncellendi.',
      image
    });

  } catch (error) {
    console.error('Güncelleme hatası:', error);
    res.status(500).json({ error: 'Resim güncellenemedi.' });
  }
});
router.delete('/upload-image/:id', async (req, res) => {
  const imageId = req.params.id;

  try {
    const image = await Image.findByPk(imageId);

    if (!image) {
      return res.status(404).json({ error: 'Görsel bulunamadı.' });
    }

    // Dosya sisteminden fiziksel dosyayı sil (isteğe bağlı)
    const imagePath = path.join(__dirname, '..', image.filepath);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath); // dosyayı sil
    }

    // Veritabanından sil
    await image.destroy();

    res.status(200).json({ message: 'Görsel başarıyla silindi.' });
  } catch (error) {
    console.error('Silme hatası:', error);
    res.status(500).json({ error: 'Görsel silinemedi.' });
  }
}); 

router.post('/employees/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Dosya yüklenemedi' });
  }

  const results = [];

  fs.createReadStream(req.file.path)
    .pipe(csv({ headers: false }))  // Başlık satırı yok
    .on('data', (row) => {
      results.push({
        name: row[0],
        surname: row[1],
      });
    })
    .on('end', async () => {
      try {
        await Employee.bulkCreate(results);
        fs.unlinkSync(req.file.path);
        res.json({ message: 'Personeller başarıyla yüklendi' });
      } catch (dbError) {
        console.error('DB kayıt hatası:', dbError);
        res.status(500).json({ error: 'Veritabanı hatası oluştu' });
      }
    })
    .on('error', (error) => {
      console.error('Dosya işleme hatası:', error);
      res.status(500).json({ error: 'Dosya işlenirken hata oluştu' });
    });
});

router.post('/daily-production', async (req, res) => {
  console.log("Gelen veri:", req.body);

  let {
    name,
    image_id,
    product_type,
    start_time,
    target_quantity,
    employees,
    lot_number,
    is_completed,
  } = req.body;

  try {
   

    // 👥 Çalışan listesini parse et
    let employeeList = [];
    if (typeof employees === 'string') {
      try {
        employeeList = JSON.parse(employees);
      } catch (err) {
        return res.status(400).json({ message: 'Geçersiz çalışan listesi formatı' });
      }
    } else if (Array.isArray(employees)) {
      employeeList = employees;
    }

    // 🔄 Meşgul çalışan kontrolü
    const busyEmployees = [];
    for (const emp of employeeList) {
      const [employee] = await Employee.findOrCreate({
        where: { name: emp.name, surname: emp.surname }
      });

      const [results] = await sequelize.query(
        `SELECT COUNT(*) AS count
         FROM production_line_employee ple
         WHERE ple.employee_id = ? AND ple.is_active = TRUE`,
        {
          replacements: [employee.id],
          type: Sequelize.QueryTypes.SELECT
        }
      );

      if (results.count > 0) {
        busyEmployees.push(`${emp.name} ${emp.surname}`);
      }
    }

    if (busyEmployees.length > 0) {
      return res.status(400).json({
        message: `Bu personeller zaten aktif bir üretimde: ${busyEmployees.join(', ')}`
      });
    }

    // 🏗️ Üretim hattı kaydı oluştur
    const productionLine = await ProductionLine.create({
      name,
      product_type,
      start_time,
      target_quantity,
      lot_number,
      is_completed: !!is_completed, // boolean olarak zorla
      image_id // ✅ artık integer ve geçerli
    });

    // 👷 Çalışanları ilişkilendir
    const employeeInstances = [];
    for (const emp of employeeList) {
      const [employee] = await Employee.findOrCreate({
        where: { name: emp.name, surname: emp.surname }
      });
      employeeInstances.push(employee);
    }

    await productionLine.addEmployees(employeeInstances, {
      through: { is_active: true }
    });
    // sayfanın yenilenmesi sağlanır
    
     notifyNewJob({
  id: productionLine.id,
  name: productionLine.name,
  product_type: productionLine.product_type,
  target_quantity: productionLine.target_quantity,
  employees: employeeList // çalışanları kendin ekliyorsun
});
    return res.status(201).json({
      message: 'Üretim hattı başarıyla eklendi.',
      line_id: productionLine.id
    });

  } catch (error) {
    console.error('Üretim ekleme hatası:', error.message, error.stack);
    return res.status(500).json({ error: 'Üretim kaydı eklenemedi.' });
  }
});



router.post('/production/complete/:lineId', async (req, res) => {
  const { lineId } = req.params;
  const t = await sequelize.transaction();

  try {
    // 1. production_line_employee tablosunda is_active = FALSE
    await sequelize.query(
      `UPDATE production_line_employee
       SET is_active = FALSE
       WHERE line_id = ? AND is_active = TRUE`,
      {
        replacements: [lineId],
        type: Sequelize.QueryTypes.UPDATE,
        transaction: t // 💡 transaction eklendi
      }
    );

    // 2. production_line tablosunda is_completed = TRUE ve end_time güncellemesi
    await sequelize.query(
      `UPDATE production_line
       SET is_completed = TRUE,
           end_time = ?
       WHERE id = ? AND (is_completed IS NULL OR is_completed = FALSE)`,
      {
        replacements: [new Date().toISOString(), lineId],
        type: Sequelize.QueryTypes.UPDATE,
        transaction: t
      }
    );

    // 3. Her şey başarılıysa commit
    await t.commit();

    res.status(200).json({ message: 'Üretim tamamlandı, personeller pasif yapıldı.' });

  } catch (error) {
    // 4. Hata varsa rollback
    await t.rollback();
    console.error('Tamamlama hatası:', error);
    res.status(500).json({ error: 'Üretim tamamlanamadı.' });
  }
});


// PUT /api/daily-production/:id
router.put('/daily-production/:id', async (req, res) => {
    try {
      const { result_quantity } = req.body;
      const { end_time } = req.body;
      const production = await ProductionLine.findByPk(req.params.id);
      if (!production) return res.status(404).json({ message: 'Kayıt bulunamadı' });
  
      production.result_quantity = result_quantity;
      production.end_time = end_time;
      await production.save();
  
      res.json({ message: 'Elde edilen miktar güncellendi' });
    } catch (err) {
      res.status(500).json({ message: 'Güncelleme hatası', error: err.message });
    }
  });

  router.get('/daily-production', async (req, res) => {
    try {
      const productionLines = await ProductionLine.findAll({
        include: [
          {
            model: Employee,
            attributes: ['id', 'name', 'surname'],
            through: { attributes: [] }
          },
          {
            model: Image,
            attributes: ['id', 'product_name', 'filename', 'filepath', 'mimetype', 'size']
          }
        ]
      });
  
      const result = productionLines.map(line => ({
        id: line.id,
        name: line.name,
        product_type: line.product_type,
        start_time: line.start_time,
        end_time: line.end_time,
        target_quantity: line.target_quantity,
        result_quantity: line.result_quantity,
        lot_number: line.lot_number,
        is_completed: line.is_completed,
        employees: line.Employees?.map(emp => ({
          id: emp.id,
          name: emp.name,
          surname: emp.surname
        })) || [],
        image: line.Image ? {
          id: line.Image.id,
          product_name: line.Image.product_name, // 🔹 ürün adı eklendi
          filename: line.Image.filename,
          filepath: line.Image.filepath,
          mimetype: line.Image.mimetype,
          size: line.Image.size
        } : null
      }));
  
      res.json(result);
    } catch (error) {
      console.error('Üretim listesi getirme hatası:', error);
      res.status(500).json({ error: 'Üretim kayıtları alınamadı.' });
    }
  });
  
router.delete('/daily-production/:id', async (req, res) => {
    try {
        const line = await ProductionLine.findByPk(req.params.id);
        if (!line) {
            return res.status(404).json({ error: 'Production line not found' });
        }
        await line.destroy();
        res.json({ message: 'Production line deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



router.get('/employees', async (req, res) => {
    try {
        const employees = await Employee.findAll();
        const formattedEmployees = employees.map(emp => ({
            id: emp.id,
            name: emp.name,
            surname: emp.surname
        })); 
    
        res.json(formattedEmployees);
    } catch (err) {
        console.error('Error fetching employees:', err);
        res.status(500).json({ error: err.message });
    }
});

router.get('/employees/available', async (req, res) => {
  try {
    const availableEmployees = await sequelize.query(`
      SELECT e.*
      FROM employee e
      WHERE NOT EXISTS (
        SELECT 1
        FROM production_line_employee ple
        WHERE ple.employee_id = e.id
        AND ple.is_active = TRUE
      )
    `, {
      model: Employee,
      mapToModel: true,
      type: Sequelize.QueryTypes.SELECT
    });

    res.json(availableEmployees.map(e => e.toDict()));
  } catch (err) {
    console.error('Müsait personeller alınamadı:', err);
    res.status(500).json({ message: 'Personeller alınırken bir hata oluştu.' });
  }
});


router.post('/employees', async (req, res) => {
    try {
        const employee = await Employee.create(req.body);
        res.status(201).json(employee.toDict());
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.put('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        await employee.update(req.body);
        res.json(employee.toDict());
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.delete('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        await employee.destroy();
        res.json({ message: 'Employee deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Production Logs
router.get('/logs', async (req, res) => {
    try {
        const logs = await ProductionLog.findAll({
            include: [
                {
                    model: Employee,
                    as: 'employees'
                }
            ]
        });
        res.json(logs.map(log => log.toDict()));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/logs', async (req, res) => {
    try {
        const log = await ProductionLog.create(req.body);
        res.status(201).json(log);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});




router.get('/production/chart-data', async (req, res) => {
  try {
    const results = await sequelize.query(`
      SELECT 
        product_type,
        DATE(start_time) AS date,
        SUM(result_quantity) AS total_quantity
      FROM production_line
      WHERE result_quantity IS NOT NULL
      GROUP BY product_type, DATE(start_time)
      ORDER BY date ASC;
    `, {
      type: QueryTypes.SELECT
    });

    // Format: { "2025-07-29": { date: "2025-07-29", "Mendil Hattı": 5000, ... }, ... }
    const grouped = {};

    results.forEach(row => {
      const { date, product_type, total_quantity } = row;
      if (!grouped[date]) grouped[date] = { date };
      grouped[date][product_type] = Number(total_quantity);
    });

    const chartData = Object.values(grouped); // array formatına çevir

    res.json(chartData);
  } catch (error) {
    console.error('Üretim verisi alınırken hata:', error);
    res.status(500).json({ error: 'Veri alınamadı' });
  }
});
// ✅ Makine ekleme
router.post("/machines", async (req, res) => {
  try {
    const { name, qr_code, department } = req.body;
    const machine = await Machine.create({ name, qr_code, department });
    res.status(201).json(machine);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});


router.get("/machines/:id", async (req, res) => {
  try {
    const machine = await Machine.findByPk(req.params.id, {
      attributes: ["id", "name", "qr_code", "department"]
    });

    if (!machine) return res.status(404).json({ error: "Makine bulunamadı" });
    res.json(machine);
  } catch (err) {
    console.error("Error fetching machine:", err);
    res.status(500).json({ error: "Database error" });
  }
});
router.get("/req-qr", async (req, res) => {
  try {
    const { code } = req.query;
    const machine = await Machine.findOne({
      where: { qr_code: code },
      attributes: ["id", "name"]
    });

    if (!machine) return res.status(404).send("Makine bulunamadı");

    // QR koddan makine bulunduysa redirect et
    res.redirect(`/machines/${machine.id}`);
  } catch (err) {
    console.error("Error fetching machine by QR:", err);
    res.status(500).send("Database error");
  }
});


router.post("/maintenance-requests", async (req, res) => {
  try {
    const { machine_id, reported_by, description, status } = req.body;

    const request = await MaintenanceRequest.create({
      machine_id,
      reported_by,
      description,
      status,
      request_date: new Date(),
    });

    // Mail gönder
    await sendMail(
      "it@medoffice.com.tr",
      "Yeni Bakım Talebi Oluşturuldu",
      `Yeni bakım talebi oluşturuldu.\n
Makine ID: ${machine_id}\n
Bildiren: ${reported_by}\n
Durum: ${status}\n
Açıklama: ${description}`
    );

    res.status(201).json({
      message: "Talep oluşturuldu ve mail gönderildi.",
      request,
    });
  } catch (err) {
    console.error("Error inserting request or sending mail:", err);
    res.status(500).json({ error: "Database or email error" });
  }
});
router.get("/maintenance-requests", async (req, res) => {
  try {
    const requests = await MaintenanceRequest.findAll({
      attributes: [
        "id",
        "reported_by",
        "description",
        "status",
        "request_date",
        "completed_date"
      ],
      include: [
        {
          model: Machine,
          attributes: ["name"],
        },
        {
          model: MaintenanceImage,
          as: 'images',
          attributes: ["id", "image_path"] // sadece path’i çekiyoruz
        }
      ],
      order: [["request_date", "DESC"]]
    });

    // JSON formatını düzenle
    const formatted = requests.map(r => ({
      id: r.id,
      machine_name: r.Machine?.name,
      reported_by: r.reported_by,
      description: r.description,
      status: r.status,
      request_date: r.request_date,
      completed_date: r.completed_date,
      images: r.images.map(img => img.image_path) // sadece path’leri listele
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching maintenance requests:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// http://localhost:5000/uploads/1758637142103-WhatsApp%20Image%202025-09-23%20at%2009.16.44.jpeg imaj bu linkte çalışıyor


router.post(
  "/maintenance-requests/:id/complete",
  upload.single("image"), // image alanını parse et
  async (req, res) => {
    try {
      const { id } = req.params;
      const { note, severity, completion_checked } = req.body;

      console.log("Received note:", note); // form-data ile gelmeli

      // Talebi bul
      const request = await MaintenanceRequest.findByPk(id);
      if (!request) return res.status(404).send("Talep bulunamadı");

      // Güncelle
      request.status = "tamamlandı";
      request.feedback = note || "";
      request.severity = severity || "normal";
      request.completed_date = new Date();
      request.completion_checked = completion_checked === "true";

      await request.save();

      // Resim varsa ekle ve eskiyi sil
      if (req.file) {
        const filePath = 'uploads/' + req.file.filename;

        // Önceki resmi bul
        const oldImage = await MaintenanceImage.findOne({ where: { request_id: id } });

        // Yeni resmi ekle
        await MaintenanceImage.create({
          request_id: id,
          image_path: filePath,
          image_data: req.file.buffer,
        });

        // Önceki resmi sil
        if (oldImage && fs.existsSync(path.join(__dirname, '..', oldImage.image_path))) {
          fs.unlinkSync(path.join(__dirname, '..', oldImage.image_path));
          await oldImage.destroy(); // eski resmi DB’den de sil
        }
      }

      res.json({ message: "Talep tamamlandı ✅" });
    } catch (err) {
      console.error("Error completing request:", err);
      res.status(500).send("Database error ❌");
    }
  }
);

// DELETE /maintenance-requests/:id
router.delete("/maintenance-requests/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const request = await MaintenanceRequest.findByPk(id);
    if (!request) {
      return res.status(404).json({ error: "Talep bulunamadı" });
    }

    await request.destroy();
    res.json({ message: "Talep başarıyla silindi" });
  } catch (err) {
    console.error("Error deleting maintenance request:", err);
    res.status(500).json({ error: "Database error" });
  }
});


module.exports = router;
