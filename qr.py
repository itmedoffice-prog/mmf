import os
import qrcode
from PIL import Image, ImageDraw, ImageFont

# Çıktı klasörü
output_dir = "qr_outputs"
os.makedirs(output_dir, exist_ok=True)

# Font ayarı
font = ImageFont.truetype("DejaVuSans-Bold.ttf", 20)

# Manuel ID → İsim listesi
machines = [
    (42, "Koli Bantlama Makinası 1"),
    (43, "Koli Bantlama Makinası 2"),
    (44, "Koli Bantlama Makinası 3"),
    (45, "Koli Bantlama Makinası 4"),
    (46, "Koli Bantlama Makinası 5"),
    (47, "Koli Bantlama Makinası 6"),
    (48, "Koli Bantlama Makinası 7"),
    (49, "Koli Bantlama Makinası 8"), 
    (50, "Koli Bantlama Makinası 9")
]

for mid, mname in machines:
    # --- QR kod oluştur ---
    qr_url = f"http://192.168.10.4:3002/machines/{mid}"
    qr = qrcode.make(qr_url)
    qr_width, qr_height = qr.size

    # --- Yazı ölç ---
    dummy_img = Image.new("RGB", (1, 1))
    draw_dummy = ImageDraw.Draw(dummy_img)
    bbox = draw_dummy.textbbox((0, 0), mname.upper(), font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    # Eğer yazı QR’den daha genişse → QR’ı yazıya göre büyüt
    scale_factor = 1
    if text_width > qr_width:
        scale_factor = text_width / qr_width
        new_qr_size = int(qr_width * scale_factor)
        qr = qr.resize((new_qr_size, new_qr_size), Image.NEAREST)
        qr_width, qr_height = qr.size

    # --- Yeni resim boyutu ---
    new_width = max(qr_width, text_width)
    new_height = qr_height + text_height + 20
    new_img = Image.new("RGBA", (new_width, new_height), "white")

    # --- QR’ı ortala ---
    qr_x = (new_width - qr_width) // 2
    new_img.paste(qr, (qr_x, 0))

    # --- Yazıyı ortala ---
    draw = ImageDraw.Draw(new_img)
    text_x = (new_width - text_width) // 2
    text_y = qr_height + 10
    draw.text((text_x, text_y), mname.upper(), font=font, fill="black")

    # --- Kaydet ---
    file_path = os.path.join(output_dir, f"machine_{mid}.png")
    new_img.save(file_path)

    print(f"{mname.upper()} (ID {mid}) için QR kod oluşturuldu → {file_path}")
