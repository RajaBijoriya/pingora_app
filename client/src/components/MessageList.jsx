import { useEffect, useRef } from "react";
import useAuthStore from "../store/authStore";

const MessageList = ({ messages, selectedChat }) => {
    const user = useAuthStore((state) => state.user);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (!selectedChat) {
        return <p>Select a chat to start messaging.</p>;
    }

    return (
        <div className="message-list">
            {messages.map((message) => {
                const isOwn = message.senderId === user?.id;

                return (
                    <div
                        key={message._id}
                        className={`message-bubble ${isOwn ? "own" : "other"}`}
                    >
                        {message.type === "text" && <p>{message.text}</p>}

                        {message.type === "image" && message.attachments?.[0] && (
                            <img
                                src={message.attachments[0].url}
                                alt="attachment"
                                className="chat-image"
                            />
                        )}

                        {message.type === "file" && message.attachments?.[0] && (
                            <a
                                href={message.attachments[0].url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {message.attachments[0].fileName}
                            </a>
                        )}

                        <small>{new Date(message.createdAt).toLocaleTimeString()}</small>
                    </div>
                );
            })}
            <div ref={bottomRef} />
        </div>
    );
};

export default MessageList;