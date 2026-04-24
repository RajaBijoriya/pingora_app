import api from "./axios";

export const getMessagesByChatId = async (chatId, page = 1, limit = 20) => {
    const response = await api.get(`/messages/${chatId}?page=${page}&limit=${limit}`);
    return response.data;
};

export const sendTextMessage = async ({ chatId, text }) => {
    const response = await api.post("/messages", { chatId, text });
    return response.data.data;
};

export const markChatAsSeen = async (chatId) => {
    const response = await api.post(`/messages/${chatId}/seen`);
    return response.data;
};

export const uploadAttachmentMessage = async ({ chatId, file }) => {
    const formData = new FormData();
    formData.append("chatId", chatId);
    formData.append("file", file);
    const response = await api.post(`/messages/upload`, formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
    return response.data.data;
} 