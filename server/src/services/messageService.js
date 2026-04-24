const prisma = require("../config/prisma");
const Message = require("../models/Message");

const ensureChatMembership = async (chatId, userId) => {
   const membership = await prisma.chatMember.findFirst({
      where: {
         chatId,
         userId
      }
   });

   if (!membership) {
      throw new Error("You are not a member of this chat");
   }

   return membership;
};

const sendTextMessage = async ({ chatId, senderId, text }) => {
   await ensureChatMembership(chatId, senderId);

   const trimmedText = text?.trim();

   if (!trimmedText) {
      throw new Error("Message text is required");
   }

   const message = await Message.create({
      chatId,
      senderId,
      type: "text",
      text: trimmedText
   });

   await prisma.chat.update({
      where: { id: chatId },
      data: {
         lastMessageText: trimmedText,
         lastMessageAt: new Date()
      }
   });

   return message;
};

const getChatMessages = async ({ chatId, userId, page = 1, limit = 20 }) => {
   await ensureChatMembership(chatId, userId);

   const safePage = Math.max(Number(page) || 1, 1);
   const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 50);
   const skip = (safePage - 1) * safeLimit;

   const [messages, total] = await Promise.all([
      Message.find({ chatId, deleted: false })
         .sort({ createdAt: -1 })
         .skip(skip)
         .limit(safeLimit),
      Message.countDocuments({ chatId, deleted: false })
   ]);

   return {
      messages,
      pagination: {
         page: safePage,
         limit: safeLimit,
         total,
         totalPages: Math.ceil(total / safeLimit)
      }
   };
};


const markMessageAsSeen = async ({ chatId, userId }) => {
   await ensureChatMembership(chatId, userId);
   const now = new Date();

   await prisma.chatMember.update({
      where: {
         chatId_userId: {
            chatId, userId
         }

      },
      data: {
         lastReadAt: now
      }
   });

   await Message.updateMany(
      {
         chatId,
         "seenBy.userId": { $ne: userId }
      },
      {
         $push: {
            seenBy: {
               userId,
               seenAt: now
            }
         }
      }
   );

   return { success: true }
}


const sendAttachmentMessage = async ({ chatId, senderId, file, baseUrl }) => {
   await ensureChatMembership(chatId, senderId);

   if (!file) {
      throw new Error("File is required");
   }

   if (!baseUrl) {
      throw new Error("Base URL is missing");
   }

   const isImage = file.mimetype.startsWith("image/");
   const messageType = isImage ? "image" : "file";

   const folderName = isImage ? "images" : "files";
   const fileUrl = `${baseUrl}/uploads/${folderName}/${file.filename}`;

   const message = await Message.create({
      chatId,
      senderId,
      type: messageType,
      text: "",
      attachments: [
         {
            url: fileUrl,
            fileName: file.originalname,
            mimeType: file.mimetype,
            size: file.size
         }
      ]
   });

   const previewText = isImage ? "📷 Image" : `📎 ${file.originalname}`;

   await prisma.chat.update({
      where: { id: chatId },
      data: {
         lastMessageText: previewText,
         lastMessageAt: new Date()
      }
   });

   return message;
};

module.exports = {
   ensureChatMembership,
   sendTextMessage,
   getChatMessages,
   markMessageAsSeen,
   sendAttachmentMessage
};