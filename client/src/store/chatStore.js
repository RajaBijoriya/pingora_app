import { create } from "zustand";

const useChatStore = create((set, get) => ({
    chats: [],
    selectedChat: null,
    messages: [],
    searchResults: [],
    loadingChats: false,
    loadingMessages: false,


    setChats: (chats) => set({ chats }),
    
     
    

    addOrUpdateChat: (chat) => {
        const chats = get().chats;
        const exists = chats.some((c) => c.id === chat.id);

        const updatedChats = exists
            ? chats.map((c) => (c.id === chat.id ? chat : c))
            : [chat, ...chats];

        updatedChats.sort((a, b) => {
            const aTime = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
            const bTime = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
            return bTime - aTime;
        });

        set({ chats: updatedChats });
    },

    incrementUnread : (chatId) => {
        const selectedChat = get().selectedChat;
        if(selectedChat.id === chatId) return;

        const chats = get().chats.map((chat) => chat.id === chatId ? {...chat, unreadCount: (chat.unreadCount || 0 ) + 1}: chat);
        set({chats});
    },

    clearUnread : (chatId) => {
        const chats = get().chats.map((chat) => chat.id === chatId ? {...chat, unreadCount: 0}: chat);
        set({chats});
        
    },

    setSelectedChat: (chat) => set({ selectedChat: chat }),
    setMessages: (messages) => set({ messages }),
    addMessage: (message) => {
        const messages = get().messages;
        const exists = messages.some((m) => m._id === message._id);

        if (!exists) {
            set({ messages: [...messages, message] });
        }
    },

    setSearchResults: (results) => set({ searchResults: results }),
    setLoadingChats: (loading) => set({ loadingChats: loading }),
    setLoadingMessages: (loading) => set({ loadingMessages: loading }),
    resetChatState: () =>
        set({
            chats: [],
            selectedChat: null,
            messages: [],
            searchResults: [],
            loadingChats: false,
            loadingMessages: false
        })
}));

export default useChatStore;