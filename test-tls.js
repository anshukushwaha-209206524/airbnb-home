const tls = require("tls");

const host = "ac-4team8a-shard-00-00.pu7yyji.mongodb.net";

const socket = tls.connect({
  host,
  port: 27017,
  servername: host,
  minVersion: "TLSv1.2",
  maxVersion: "TLSv1.2",
  rejectUnauthorized: true
}, () => {
  console.log("TLS Connected!");
  console.log("Protocol:", socket.getProtocol());
  socket.end();
});

socket.on("error", err => {
  console.log("TLS Failed:", err.message);
});