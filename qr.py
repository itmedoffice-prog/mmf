import os
import qrcode
from PIL import Image, ImageDraw, ImageFont

# Çıktı klasörü
output_dir = "qr_outputs"
os.makedirs(output_dir, exist_ok=True)

# Windows Arial Bold fontu
font_path = r"C:\Windows\Fonts\arialbd.ttf"  # Arial Bold
font_size = 20
font = ImageFont.truetype(font_path, font_size)

# Makine listesi (varsa eski makineleri de buraya ekleyebilirsin)
machines = []

# Yeni makineler 69'dan başlıyor
more_machines = [
    "Degobaj -1",
    "Degobaj -2",
    "Cırt Kesme",
    "Cırt Delme",
    "Lazer Kesim",
    "Poşet Kapama -1",
    "Poşet Kapama -2",
    "Tekstil Dikim Makinası -1",
    "Tekstil Dikim Makinası -2",
    "Tekstil Dikim Makinası -3",
    "Tekstil Dikim Makinası -4",
    "Tekstil Dikim Makinası -5",
    "Yük Asansörü -1",
    "Yük Asansörü -2",
    "Yük Asansörü -3",
    "Elektrikli İstif Makinası -1",
    "Elektrikli İstif Makinası -2",
    "Elektrikli İstif Makinası -3",
    "Dizel Forklift"
]

start_id = 69

# Listeye ekle
for i, mname in enumerate(more_machines):
    machines.append((start_id + i, mname))

# QR kod ve etiket oluşturma
for mid, mname in machines:
    qr_url = f"http://192.168.10.4:3002/machines/{mid}"

    # QR oluştur
    qr = qrcode.make(qr_url).convert("RGBA")  # ← HATA BURADA ÇÖZÜLDÜ
    qr_width, qr_height = qr.size

    # Yazı ölç
    dummy_img = Image.new("RGB", (1, 1))
    draw_dummy = ImageDraw.Draw(dummy_img)
    bbox = draw_dummy.textbbox((0, 0), mname.upper(), font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    # Gerekirse QR'ı büyüt
    if text_width > qr_width:
        scale_factor = text_width / qr_width
        new_size = int(qr_width * scale_factor)
        qr = qr.resize((new_size, new_size), Image.NEAREST)
        qr_width, qr_height = qr.size

    # Yeni resim boyutları
    new_width = max(qr_width, text_width)
    new_height = qr_height + text_height + 20

    # Arkaplan
    new_img = Image.new("RGBA", (new_width, new_height), "white")

    # QR'ı ortala
    qr_x = (new_width - qr_width) // 2
    new_img.paste(qr, (qr_x, 0), qr)

    # Yazıyı yaz
    draw = ImageDraw.Draw(new_img)
    text_x = (new_width - text_width) // 2
    text_y = qr_height + 10
    draw.text((text_x, text_y), mname.upper(), font=font, fill="black")

    # Kaydet
    file_path = os.path.join(output_dir, f"machine_{mid}.png")
    new_img.save(file_path)

    print(f"{mname.upper()} (ID {mid}) için QR kod oluşturuldu → {file_path}")
