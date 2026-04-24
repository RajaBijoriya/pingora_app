const { sendTextMessage, getChatMessages, markMessageAsSeen, sendAttachmentMessage } = require("../services/messageService");

const createMessage = async (req, res) => {
    try {
        const senderId = req.user.userId;
        const { chatId, text } = req.body;

        if (!chatId) {
            return res.status(400).json({
                success: false,
                message: "chatId is required"
            });
        }

        const message = await sendTextMessage({
            chatId,
            senderId,
            text
        });

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message
        });
    } catch (error) {
        console.error("Create message error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to send message"
        });
    }
};

const getMessagesByChatId = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { chatId } = req.params;
        const { page = 1, limit = 20 } = req.query;

        const result = await getChatMessages({
            chatId,
            userId,
            page,
            limit
        });

        return res.status(200).json({
            success: true,
            message: "Messages fetched successfully",
            data: result.messages,
            pagination: result.pagination
        });
    } catch (error) {
        console.error("Get messages error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to fetch messages"
        });
    }
};


const markAsSeen = async(req, res) => {
    try {
        const userId = req.user.userId;
        const {chatId} = req.params;

        await markMessageAsSeen({
            chatId,
            userId
        }
        )

        return res.status(200).json({
            success: true,
            message: "Messages marked as seen"
        })
        
    } catch (error) {
        console.error("Mark seen error: ", error);
        res.status(400).json({
            success: false,
            message: error.message || "Failed to mark message as seen"
        })
    }
}

const uploadAttachment = async (req, res) => {
    try {
        const senderId = req.user.userId;
        const { chatId } = req.body;
        const file = req.file;

        if (!chatId) {
            return res.status(400).json({
                success: false,
                message: "chatId is required"
            });
        }

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "File is required"
            });
        }

        const baseUrl = `${req.protocol}://${req.get("host")}`;

        console.log("req.protocol:", req.protocol);
        console.log("req.get('host'):", req.get("host"));
        console.log("baseUrl:", baseUrl);
        console.log("uploaded file:", file);

        const message = await sendAttachmentMessage({
            chatId,
            senderId,
            file,
            baseUrl
        });
        const io = req.app.get("io");
        io.to(`chat:${chatId}`).emit("receive_message", message);
        return res.status(201).json({
            success: true,
            message: "Attachment uploaded successfully",
            data: message
        });
    } catch (error) {
        console.error("Upload attachment error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to upload attachment"
        });
    }
};



module.exports = {
    createMessage,
    getMessagesByChatId,
    markAsSeen,
    uploadAttachment
};