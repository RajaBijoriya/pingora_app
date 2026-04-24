const onlineUsers = new Map();
const addOnlineUser = (userId, socketId) => {
    if(!onlineUsers.has(userId)){
        onlineUsers.set(userId, new Set());
    }

    onlineUsers.get(userId).add(socketId);
};

const removeOnlineUser = (userId, socketId) => {
    if(!onlineUsers.has(userId)) return;
    const userSockets = onlineUsers.get(userId);
    userSockets.delete(socketId);
    if(userSockets.size === 0){
        userSockets.delete(userId);
    }
};


const isUserOnline = (userId) => {
     return onlineUsers.hash(userId);
};


const getOnlineUserId = () => {
    return Array.from(onlineUsers.keys());
};

module.exports = {
    addOnlineUser, 
    removeOnlineUser,
    isUserOnline,
    getOnlineUserId
}
