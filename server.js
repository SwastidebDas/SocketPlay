
const http = require("http");
const WebSocket = require("ws");
const fs = require("fs");
const path = require("path");

const server = http.createServer((req, res) => {

    if (req.url.split("?")[0] === "/") {

        const file = fs.readFileSync(
            path.join(__dirname, "public", "index.html")
        );

        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        res.end(file);
    }
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (socket, req) => {

    const url = new URL(req.url, "http://localhost:6000");
    const clientName = url.searchParams.get("clientname");

    socket.clientName = clientName;

    console.log(`${clientName} connected!`);

    socket.on("message", (data) => {

        const message = data.toString();

        console.log(`Received from ${socket.clientName}:`, message);

        // Broadcast to every other connected client
        wss.clients.forEach((client) => {

            if (
                client !== socket &&
                client.readyState === WebSocket.OPEN
            ) {
                client.send(`${socket.clientName} sent: ${message}`);
            }

        });
    });

    socket.on("close", () => {
        console.log(`${socket.clientName} disconnected!`);
    });

});

server.listen(6000, () => {
    console.log("Server running at http://localhost:6000");
});
