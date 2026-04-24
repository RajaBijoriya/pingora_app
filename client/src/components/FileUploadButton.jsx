import { uploadAttachmentMessage } from "../api/messageApi";
import useChatStore from "../store/chatStore";

const FileUploadButton = ({ selectedChat }) => {
    const addMessage = useChatStore((state) => state.addMessage);
    const addOrUpdateChat = useChatStore((state) => state.addOrUpdateChat);

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];

        if (!file || !selectedChat) return;

        try {
            const message = await uploadAttachmentMessage({
                chatId: selectedChat.id,
                file
            });

            // addMessage(message);
            addOrUpdateChat({
                ...selectedChat,
                lastMessageText:
                    message.type === "image"
                        ? "📷 Image"
                        : `📎 ${message.attachments?.[0]?.fileName || "File"}`,
                lastMessageAt: message.createdAt
            });
        } catch (error) {
            console.error("Upload failed:", error);
            alert(error.response?.data?.message || "Upload failed");
        } finally {
            e.target.value = "";
        }
    };

    return (
        <label className={`upload-btn ${!selectedChat ? "disabled" : ""}`}>
            📎
            <input
                type="file"
                hidden
                disabled={!selectedChat}
                onChange={handleFileChange}
            />
        </label>
    );
};

export default FileUploadButton;