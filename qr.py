import os
import qrcode
from PIL import Image, ImageDraw, ImageFont

# Çıktı klasörü
output_dir = "qr_outputs"
os.makedirs(output_dir, exist_ok=True)

# Windows Arial Bold fontu
font_path = r"C:\Windows\Fonts\arialbd.ttf"  # arial bold
font_size = 20
font = ImageFont.truetype(font_path, font_size)

# Tüm makineler (ID 42'den başlayarak)
machines = [
    (42, "Koli Bantlama Makinası 1"),
    (43, "Koli Bantlama Makinası 2"),
    (44, "Koli Bantlama Makinası 3"),
    (45, "Koli Bantlama Makinası 4"),
    (46, "Koli Bantlama Makinası 5"),
    (47, "Koli Bantlama Makinası 6"),
    (48, "Koli Bantlama Makinası 7"),
    (49, "Koli Bantlama Makinası 8"),
    (50, "Koli Bantlama Makinası 9"),
]

# Yeni makineler ID 51’den başlıyor
new_machines = [
    "Inkjet Makina -1",
    "Inkjet Makina -2",
    "Inkjet Makina -3",
    "Inkjet Makina -4",
    "Inkjet Makina -5",
    "Kompresör",
    "Hidrofor",
    "Dekopaj -1",
    "Dekopaj -2",
    "Etiketleme Makinası -1",
    "Etiketleme Makinası -2",
    "Krem Dolum Makinası",
    "Krem Tankı -1",
    "Krem Tankı -2",
    "Krem Tankı -3",
    "Folyo Kapama Makinası -1",
    "Folyo Kapama Makinası -2",
    "Homojenizatör"
]

start_id = 51
for i, mname in enumerate(new_machines):
    machines.append((start_id + i, mname))

# QR ve etiket oluşturma
for mid, mname in machines:
    qr_url = f"http://192.168.10.4:3002/machines/{mid}"
    qr = qrcode.make(qr_url)
    qr_width, qr_height = qr.size

    # Yazı ölç
    dummy_img = Image.new("RGB", (1, 1))
    draw_dummy = ImageDraw.Draw(dummy_img)
    bbox = draw_dummy.textbbox((0, 0), mname.upper(), font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    # Yazı QR'dan genişse QR'ı büyüt
    scale_factor = 1
    if text_width > qr_width:
        scale_factor = text_width / qr_width
        new_qr_size = int(qr_width * scale_factor)
        qr = qr.resize((new_qr_size, new_qr_size), Image.NEAREST)
        qr_width, qr_height = qr.size

    # Yeni resim boyutu
    new_width = max(qr_width, text_width)
    new_height = qr_height + text_height + 20
    new_img = Image.new("RGBA", (new_width, new_height), "white")

    # QR'ı ortala
    qr_x = (new_width - qr_width) // 2
    new_img.paste(qr, (qr_x, 0))

    # Yazıyı ortala
    draw = ImageDraw.Draw(new_img)
    text_x = (new_width - text_width) // 2
    text_y = qr_height + 10
    draw.text((text_x, text_y), mname.upper(), font=font, fill="black")

    # Kaydet
    file_path = os.path.join(output_dir, f"machine_{mid}.png")
    new_img.save(file_path)

    print(f"{mname.upper()} (ID {mid}) için QR kod oluşturuldu → {file_path}")
