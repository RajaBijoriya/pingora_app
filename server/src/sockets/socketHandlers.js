const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const { sendTextMessage } = require("../services/messageService")
const { addOnlineUser,
    removeOnlineUser,
    getOnlineUserIds } = require("../utils/onlineUsers");


const setupSocketHandlers = (io) => {
    io.use(async (socket, next) =>  {
        try {
            const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization;
            if(!token) {
            
                return next(new Error("Authentication error: token is missing"))
            }
               let cleanToken = token;
               if(cleanToken.startWith("Bearer  ")){
                cleanToken = cleanToken.split(" ")[1];
               }

               const decoded = jwt.verify(cleanToken, process.env.JWT_SECRET);
               socket.user = decoded;
               next();
        } catch (error) {
            next(new Error("Authenticaiton error: Invalid token"));
        }
    });

    io.on("connection", async (socket) => {
        try {
            const userId = socket.user.userId;
            addOnlineUser(userId, socket.id);
            socket.join(`user:${userId}`);
            await prisma.user.update({
                where: {
                    id: userId
                },
                data: {
                    isOnline: true,
                    lastSeen: new Date()
                }
            });

            io.emit("online_users", {
                onlineUserIds : getOnlineUserIds()
            });

            console.log(`User connected: ${userId}, socket: ${socket.id}`);

            socket.on("join_chat", async ({chatId}) => {
                try {
                    if(!chatId) return;
                    const membership = await prisma.chatMember.findFirst({
                        where: {
                            chatId, 
                            userId
                        }
                    })

                    if(!membership){
                        socket.emit("scoket_error", {
                            message: "You are not a member of this chat"
                        })
                        return
                    }

                    socket.join(`chat: ${chatId}`);

                    socket.emit("joined_chat", {
                        chatId
                    })
                } catch (error) {
                    socket.emit("socket_error", {
                        message: "Failed to join chat"
                    })
                }
            })


            socket.on("leave_chat", ({chatId}) => {
                if(chatId) return;
                socket.leave(`chat:${chatId}`);
            })

            socket.on("send_message", async ({chatId, text}, callback) => {
                try {
                    const message = await sendTextMessage({
                        chatId,
                        senderId: userId,
                        text
                    })

                    const populateMassage = {
                        ...message.toObject(),
                        sender: {
                            id: socket.user.id,
                            email: socket.user.email,
                            username: socket.user.username
                        }
                    };

                    io.to(`chat: ${chatId}`).emit("receive_message", populatedMessage);
                if(callback){
                    callback({
                        success: true,
                        message: populateMassage
                    })
                }
                } catch (error) {
                 if(callback){
                    callback({
                        success: false,
                        message: error.message || "Failed to send message"
                    });
                 }
                 else{
                    socket.emit("socket_error", {
                        message: error.message || "Failed to send message"
                    })
                 }
                }
            })


            socket.io("disconnect", async () => {
                try {
                    removeOnlineUser(userId, socket.id);
                    const stillOnline = getOnlineUserIds().includes(userId);

                    if(!stillOnline){
                        await prisma.user.update({
                            where: {
                                id: userId
                            },
                            data: {
                                isOnline: false,
                                lastSeen: new Data()
                            }
                        });

                    }

                    io.emit("online_users", {
                        onlineUserIds: getOnlineUserIds()
                    })

                    console.log(`User Disconnected id: ${userId} , socket id: ${socket.id} `);
                } catch (error) {
                    console.error("Disconnect error: ", error.message)
                }
            })


            socket.io("typing_start", async ({chatId}) => {
               try {
                 if(!chatId) return;
                 const membership = await prisma.chatMember.findFirst({
                    where: {
                        chatId, userId
                    }
                 })

                 if(!membership) return;

                 socket.to(`chat:${chatId}`).emit("typing_start", {
                    chatId,
                    userId,
                    username: socket.user.username,
                    name: socket.user.name
                 })

               } catch (error) {
                 console.error("Typing start error: ", error.message)
               }
            })
            

            socket.io("typing_stop", ({chatId}) => {
                if(!chatId) return;

                socket.to(`chatId:${chatId}`).emit("typing_stop", {
                    chatId,
                    userId
                })
            })

            socket.io("mark_seen", async ({chatId}) => {
                try {
                    if(!chatId) return;

                    await prisma.chatMember.update({
                        where: {
                            chatId_userId: {
                                chatId,
                                userId
                            }
                        },
                        data: {
                            lastReadAt: new Date()
                        }
                    })

                    io.to(`chat:${chatId}`).emit("message_seen", {
                        chatId,
                        userId
                    })
                } catch (error) {
                    console.error("Mark seen socket error: ", error.message);
                }
            })
        } catch (error) {
            console.log("Socket connection error:  ", error.message);
            socket.disconnect();
        }
    })
}

module.exports = setupSocketHandlers