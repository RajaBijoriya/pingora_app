import api from "./axios";

export const getMyChats = async () => {
    const response = await api.get("/chats");
    return response.data.data;
};

export const searchUsers = async (query) => {
    const response = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
    return response.data.data;
};

export const createDirectChat = async (targetUserId) => {
    const response = await api.post("/chats/direct", { targetUserId });
    return response.data.data;
};

export const getChatById = async (chatId) => {
    const response = await api.get(`/chats/${chatId}`);
    return response.data.data;
};

export const createGroupChat = async ({name, memberIds}) => {
    const response = await api.post(`/chats/group`, {name, memberIds});
    return response.data.data;
}

export const renameGroupChat = async (chatId, name) => {
    const response = await api.patch(`/chats/${chatId}/rename`, {name});
}


