import { useState } from "react";
import FileUploadButton from "./FileUploadButton";

const MessageInput = ({ selectedChat, onSendMessage, typingHandler }) => {
    const [text, setText] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!text.trim() || !selectedChat) return;

        await onSendMessage(text.trim());
        setText("");
    };

    const handleChange = (e) => {
        setText(e.target.value);
        if (typingHandler) typingHandler();
    };

    return (
        <form className="message-input-form" onSubmit={handleSubmit}>
            <FileUploadButton selectedChat={selectedChat} />
            <input
                type="text"
                placeholder={selectedChat ? "Type a message..." : "Select a chat first"}
                value={text}
                onChange={handleChange}
                disabled={!selectedChat}
            />
            <button type="submit" disabled={!selectedChat}>
                Send
            </button>
        </form>
    );
};

export default MessageInput;