const {Server} = require("socket.io");
const setupSocketHandlers = require("./socketHandlers");


const initSocketServer = (httpServer) => {
   const io = new Server(httpServer, {
    cors: {
           origin: process.env.CLIENT_URL || "http://localhost:5173", 
        credentials: true
    }
   });

   setupSocketHandlers(io);

   return io;

}


module.exports = initSocketServer;