const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.office365.com",
  port: 587,
  secure: false,
  auth: {
    user: "admin@medoffice.com.tr", // gönderici mail
    pass: "B@407149708082as" // şifre veya uygulama parolası
  },
});

async function sendMail(subject, text) {
  try {
    let info = await transporter.sendMail({
      from: '"Bakım Onarım Sistemi" <it@medoffice.com.tr>',
      to: ["it@medoffice.com.tr", "bakimonarim@medoffice.com.tr"], // birden fazla alıcı
      subject,
      text,
    });
    console.log("✅ Mail gönderildi:", info.messageId);
    return info;
  } catch (err) {
    console.error("❌ Mail gönderim hatası:", err);
    throw err;
  }
}


module.exports = { sendMail };
