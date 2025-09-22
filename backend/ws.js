const WebSocket = require("ws");
const wss = new WebSocket.Server({ port: 4001 });

wss.on("connection", (ws) => {
  console.log("Panel bağlandı");
  ws.send(JSON.stringify({ type: "hello", msg: "Bağlantı başarılı" }));
});

// İş emri geldiğinde çağır
function notifyNewJob(job) {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ type: "new_job", job }));
    }
  });
}

module.exports = { notifyNewJob };
