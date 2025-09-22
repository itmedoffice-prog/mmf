#!/bin/bash
mkdir -p logs

echo "Backend başlatılıyor..."
cd ~/WORK/mmf-main/backend
nohup npm start > ../logs/backend.log 2>&1 &

echo "WebSocket servisi başlatılıyor..."
#nohup node ws.js > ../logs/ws.log 2>&1 &

echo "Frontend başlatılıyor..."
cd ~/WORK/mmf-main/frontend
HOST=0.0.0.0 PORT=3002 nohup npm start > ../logs/frontend.log 2>&1 &



echo "Tüm servisler başlatıldı. Loglar logs/ klasöründe tutuluyor."
