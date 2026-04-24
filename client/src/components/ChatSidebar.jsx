import useAuthStore from "../store/authStore";
import useChatStore from "../store/chatStore";
import UserSearch from "./UserSearch";

const ChatSidebar = ({ onSelectChat, onOpenCreateGroup }) => {
    const user = useAuthStore((state) => state.user);
    const chats = useChatStore((state) => state.chats);
    const selectedChat = useChatStore((state) => state.selectedChat);

    const getChatDisplayName = (chat) => {
        if (chat.type === "group") {
            return chat.name || "Unnamed Group";
        }

        const otherMember = chat.members?.find((m) => m.user.id !== user?.id);
        return otherMember?.user?.name || "Direct Chat";
    };

    const getLastMessage = (chat) => {
        return chat.lastMessageText || "No messages yet";
    };

    return (
        <div>
            <div className="sidebar-actions">
                <button onClick={onOpenCreateGroup}>+ Group</button>
            </div>

            <UserSearch />

            <div className="chat-list">
                {chats.map((chat) => (
                    <div
                        key={chat.id}
                        className={`chat-list-item ${selectedChat?.id === chat.id ? "active" : ""}`}
                        onClick={() => onSelectChat(chat)}
                    >
                        <div className="chat-list-top">
                            <strong>{getChatDisplayName(chat)}</strong>
                            {chat.unreadCount > 0 && (
                                <span className="unread-badge">{chat.unreadCount}</span>
                            )}
                        </div>
                        <p>{getLastMessage(chat)}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ChatSidebar;