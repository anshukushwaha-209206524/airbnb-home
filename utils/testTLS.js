
const tls = require("node:tls");

const host = "ac-4team8a-shard-00-00.pu7yyji.mongodb.net";

const socket = tls.connect({
  host,
  port: 27017,
  servername: host,
  family: 4,
  minVersion: "TLSv1.2",
  timeout: 10000
});

socket.on("secureConnect", () => {
  console.log("TLS connection successful!");
  console.log("Protocol:", socket.getProtocol());
  console.log("Remote address:", socket.remoteAddress);
  socket.end();
});

socket.on("error", (err) => {
  console.log("TLS connection failed!");
  console.log(err.message);
});

socket.on("timeout", () => {
  console.log("Connection timed out");
  socket.destroy();
});
