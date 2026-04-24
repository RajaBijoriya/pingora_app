const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createDirectChat,
    createGroup,
    renameGroup,
    addMembers,
    removeMember,
    leaveGroup,
    getMyChats,
    getChatById
} = require("../controllers/chatController");

const {
    createGroupValidator,
    renameGroupValidator,
    addMembersValidator
} = require("../validators/chatValidator");

router.post("/direct", authMiddleware, createDirectChat);
router.post("/group", authMiddleware, createGroupValidator, createGroup);
router.patch("/:chatId/rename", authMiddleware, renameGroupValidator, renameGroup);
router.post("/:chatId/members", authMiddleware, addMembersValidator, addMembers);
router.delete("/:chatId/members/:userId", authMiddleware, removeMember);
router.post("/:chatId/leave", authMiddleware, leaveGroup);

router.get("/", authMiddleware, getMyChats);
router.get("/:chatId", authMiddleware, getChatById);

module.exports = router;