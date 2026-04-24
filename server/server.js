require("dotenv").config();
const http = require("http");
const app = require("./src/app");
const connectMango = require("./src/config/mongo");
const initSocketServer = require("./src/sockets");
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = initSocketServer(server);
app.set("io", io);


// app.use(cors({
//     origin: "http:localhost:5173",
//     credentials: true
// }
// ));

// app.get('/', (req, res) => {
//     console.log("Server is Running");
// })

// server.listen(5000, () => {
//     console.log("Server is Running on port 5000");
// });

const startServer = async () => {

    try {
        await connectMango();
        server.listen(PORT, () => {
            console.log(`Server is Running on http://localhost:${PORT}`)
        })
    } catch (error) {
        console.log("Server startup failed: ", error.message);
        process.exit(1);
    }
}

startServer();
