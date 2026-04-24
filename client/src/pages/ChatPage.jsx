import { useEffect, useRef, useState } from "react";
import useAuthStore from "../store/authStore";
import useChatStore from "../store/chatStore";
import MainLayout from "../layouts/MainLayout";
import { connectSocket, disconnectSocket, getSocket } from "../socket/socket";
import { getMyChats, getChatById } from "../api/chatApi";
import { getMessagesByChatId, sendTextMessage, markChatAsSeen } from "../api/messageApi";
import ChatSidebar from "../components/ChatSidebar";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";
import CreateGroupModal from "../components/CreateGroupModal";
import { useNavigate } from "react-router-dom";

const ChatPage = () => {
    const { user, token, logout } = useAuthStore();

    const chats = useChatStore((state) => state.chats);
    const selectedChat = useChatStore((state) => state.selectedChat);
    const messages = useChatStore((state) => state.messages);
    const setChats = useChatStore((state) => state.setChats);
    const setSelectedChat = useChatStore((state) => state.setSelectedChat);
    const setMessages = useChatStore((state) => state.setMessages);
    const addMessage = useChatStore((state) => state.addMessage);
    const addOrUpdateChat = useChatStore((state) => state.addOrUpdateChat);
    const incrementUnread = useChatStore((state) => state.incrementUnread);
    const clearUnread = useChatStore((state) => state.clearUnread);
    const resetChatState = useChatStore((state) => state.resetChatState);

    const [onlineUsers, setOnlineUsers] = useState([]);
    const [typingUsers, setTypingUsers] = useState({});
    const [groupModalOpen, setGroupModalOpen] = useState(false);
    const typingTimeoutRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!token) return;

        const loadChats = async () => {
            try {
                const data = await getMyChats();
                const chatsWithUnread = data.map((chat) => ({
                    ...chat,
                    unreadCount: 0
                }));
                setChats(chatsWithUnread);
            } catch (error) {
                console.error("Failed to load chats:", error);
            }
        };

        loadChats();

        const socket = connectSocket(token);

        socket.on("connect", () => {
            console.log("Socket connected:", socket.id);
        });

        socket.on("online_users", (data) => {
            setOnlineUsers(data.onlineUserIds || []);
        });

        socket.on("receive_message", (message) => {
            const currentSelectedChat = useChatStore.getState().selectedChat;
            const existingChat = useChatStore.getState().chats.find(
                (chat) => chat.id === message.chatId
            );

            const isSelected =
                currentSelectedChat && message.chatId === currentSelectedChat.id;

            if (isSelected) {
                addMessage(message);
            } else {
                incrementUnread(message.chatId);
            }

            if (existingChat) {
                addOrUpdateChat({
                    ...existingChat,
                    lastMessageText:
                        message.type === "text"
                            ? message.text
                            : message.type === "image"
                                ? "📷 Image"
                                : "📎 File",
                    lastMessageAt: message.createdAt
                });
            }
        });

        socket.on("typing_start", ({ chatId, userId, name, username }) => {
            if (userId === user?.id) return;

            setTypingUsers((prev) => ({
                ...prev,
                [chatId]: name || username || "Someone"
            }));
        });

        socket.on("typing_stop", ({ chatId, userId }) => {
            if (userId === user?.id) return;

            setTypingUsers((prev) => {
                const updated = { ...prev };
                delete updated[chatId];
                return updated;
            });
        });

        socket.on("socket_error", (data) => {
            console.error("Socket error:", data.message);
        });

        return () => {
            socket.off("connect");
            socket.off("online_users");
            socket.off("receive_message");
            socket.off("typing_start");
            socket.off("typing_stop");
            socket.off("socket_error");
            disconnectSocket();
        };
    }, [token, setChats, addMessage, addOrUpdateChat, incrementUnread, user?.id]);

    useEffect(() => {
        const loadMessages = async () => {
            if (!selectedChat) return;

            try {
                const socket = getSocket();
                socket?.emit("join_chat", { chatId: selectedChat.id });

                const response = await getMessagesByChatId(selectedChat.id, 1, 50);
                const orderedMessages = [...response.data].reverse();
                setMessages(orderedMessages);

                clearUnread(selectedChat.id);

                await markChatAsSeen(selectedChat.id);
                socket?.emit("mark_seen", { chatId: selectedChat.id });
            } catch (error) {
                console.error("Failed to load messages:", error);
            }
        };

        loadMessages();

        return () => {
            const socket = getSocket();
            if (selectedChat) {
                socket?.emit("leave_chat", { chatId: selectedChat.id });
            }
        };
    }, [selectedChat, setMessages, clearUnread]);

    const handleSelectChat = async (chat) => {
        try {
            const fullChat = await getChatById(chat.id);
            setSelectedChat(fullChat);
            clearUnread(chat.id);
        } catch (error) {
            console.error("Failed to fetch chat:", error);
            alert(error.response?.data?.message || "Failed to open chat");
        }
    };

    const handleSendMessage = async (text) => {
        if (!selectedChat) return;

        const socket = getSocket();

        if (socket && socket.connected) {
            socket.emit("send_message", { chatId: selectedChat.id, text }, (response) => {
                if (!response.success) {
                    console.error(response.message);
                }
            });

            socket.emit("typing_stop", { chatId: selectedChat.id });
            return;
        }

        try {
            const message = await sendTextMessage({ chatId: selectedChat.id, text });
            addMessage(message);
        } catch (error) {
            console.error("Failed to send message:", error);
        }
    };

    const handleTyping = () => {
        if (!selectedChat) return;

        const socket = getSocket();
        if (!socket) return;

        socket.emit("typing_start", { chatId: selectedChat.id });

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            socket.emit("typing_stop", { chatId: selectedChat.id });
        }, 700);
    };

    const handleLogout = () => {
        disconnectSocket();
        resetChatState();
        logout();
        navigate("/login");
    };

    const getHeaderTitle = () => {
        if (!selectedChat) return "Chat Window";

        if (selectedChat.type === "group") {
            return selectedChat.name || "Unnamed Group";
        }

        const otherMember = selectedChat.members?.find((m) => m.user.id !== user?.id);
        return otherMember?.user?.name || "Chat";
    };

    const getHeaderSubtitle = () => {
        if (!selectedChat) return "";

        if (selectedChat.type === "group") {
            return `${selectedChat.members?.length || 0} members`;
        }

        const otherMember = selectedChat.members?.find((m) => m.user.id !== user?.id);
        if (!otherMember) return "";

        return onlineUsers.includes(otherMember.user.id) ? "Online" : "Offline";
    };

    const currentTypingText = selectedChat ? typingUsers[selectedChat.id] : null;

    const sidebar = (
        <div>
            <div className="sidebar-top">
                <h2>Pingora</h2>
                <p>Welcome, {user?.name}</p>
                <button onClick={handleLogout}>Logout</button>
            </div>

            <ChatSidebar
                onSelectChat={handleSelectChat}
                onOpenCreateGroup={() => setGroupModalOpen(true)}
            />
        </div>
    );

    const header = (
        <div>
            <h3>{getHeaderTitle()}</h3>
            <small>{currentTypingText ? `${currentTypingText} is typing...` : getHeaderSubtitle()}</small>
        </div>
    );

    const content = (
        <div className="chat-window">
            <MessageList messages={messages} selectedChat={selectedChat} />
            <MessageInput
                selectedChat={selectedChat}
                onSendMessage={handleSendMessage}
                typingHandler={handleTyping}
            />

            <CreateGroupModal
                open={groupModalOpen}
                onClose={() => setGroupModalOpen(false)}
            />
        </div>
    );

    return <MainLayout sidebar={sidebar} header={header} content={content} />;
};

export default ChatPage;