const { validationResult } = require("express-validator");
const prisma = require("../config/prisma");
const {
    createOrGetDirectChat,
    createGroupChat,
    renameGroupChat,
    addGroupMembers,
    removeGroupMember,
    leaveGroupChat
} = require("../services/chatService");

const createDirectChat = async (req, res) => {
    try {
        const currentUserId = req.user.userId;
        const { targetUserId } = req.body;

        if (!targetUserId) {
            return res.status(400).json({
                success: false,
                message: "targetUserId is required"
            });
        }

        const chat = await createOrGetDirectChat(currentUserId, targetUserId);

        return res.status(200).json({
            success: true,
            message: "Direct chat fetched/created successfully",
            data: chat
        });
    } catch (error) {
        console.error("Create direct chat error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to create direct chat"
        });
    }
};

const createGroup = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array()
            });
        }

        const currentUserId = req.user.userId;
        const { name, memberIds } = req.body;

        const group = await createGroupChat({
            currentUserId,
            name,
            memberIds
        });

        return res.status(201).json({
            success: true,
            message: "Group chat created successfully",
            data: group
        });
    } catch (error) {
        console.error("Create group error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to create group"
        });
    }
};

const renameGroup = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array()
            });
        }

        const currentUserId = req.user.userId;
        const { chatId } = req.params;
        const { name } = req.body;

        const group = await renameGroupChat({
            chatId,
            currentUserId,
            name
        });

        return res.status(200).json({
            success: true,
            message: "Group renamed successfully",
            data: group
        });
    } catch (error) {
        console.error("Rename group error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to rename group"
        });
    }
};

const addMembers = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array()
            });
        }

        const currentUserId = req.user.userId;
        const { chatId } = req.params;
        const { memberIds } = req.body;

        const group = await addGroupMembers({
            chatId,
            currentUserId,
            memberIds
        });

        return res.status(200).json({
            success: true,
            message: "Members added successfully",
            data: group
        });
    } catch (error) {
        console.error("Add members error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to add members"
        });
    }
};

const removeMember = async (req, res) => {
    try {
        const currentUserId = req.user.userId;
        const { chatId, userId } = req.params;

        const group = await removeGroupMember({
            chatId,
            currentUserId,
            targetUserId: userId
        });

        return res.status(200).json({
            success: true,
            message: "Member removed successfully",
            data: group
        });
    } catch (error) {
        console.error("Remove member error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to remove member"
        });
    }
};

const leaveGroup = async (req, res) => {
    try {
        const currentUserId = req.user.userId;
        const { chatId } = req.params;

        await leaveGroupChat({
            chatId,
            currentUserId
        });

        return res.status(200).json({
            success: true,
            message: "You left the group successfully"
        });
    } catch (error) {
        console.error("Leave group error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to leave group"
        });
    }
};

const getMyChats = async (req, res) => {
    try {
        const currentUserId = req.user.userId;

        const chatMembers = await prisma.chatMember.findMany({
            where: {
                userId: currentUserId
            },
            include: {
                chat: {
                    include: {
                        members: {
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        username: true,
                                        email: true,
                                        avatar: true,
                                        bio: true,
                                        isOnline: true,
                                        lastSeen: true
                                    }
                                }
                            }
                        }
                    }
                }
            },
            orderBy: {
                joinedAt: "desc"
            }
        });

        const chats = chatMembers
            .map((item) => item.chat)
            .sort((a, b) => {
                const aTime = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
                const bTime = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
                return bTime - aTime;
            });

        return res.status(200).json({
            success: true,
            message: "Chats fetched successfully",
            data: chats
        });
    } catch (error) {
        console.error("Get my chats error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching chats"
        });
    }
};

const getChatById = async (req, res) => {
    try {
        const currentUserId = req.user.userId;
        const { chatId } = req.params;

        const membership = await prisma.chatMember.findFirst({
            where: {
                chatId,
                userId: currentUserId
            }
        });

        if (!membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this chat"
            });
        }

        const chat = await prisma.chat.findUnique({
            where: { id: chatId },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                email: true,
                                avatar: true,
                                bio: true,
                                isOnline: true,
                                lastSeen: true
                            }
                        }
                    }
                }
            }
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Chat fetched successfully",
            data: chat
        });
    } catch (error) {
        console.error("Get chat by ID error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching chat"
        });
    }
};

module.exports = {
    createDirectChat,
    createGroup,
    renameGroup,
    addMembers,
    removeMember,
    leaveGroup,
    getMyChats,
    getChatById
};