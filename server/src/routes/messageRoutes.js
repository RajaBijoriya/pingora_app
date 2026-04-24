const express = require("express");
const router = express.Router();
const upload = require("../config/multer")
const authMiddleware = require("../middleware/authMiddleware");
const {
    createMessage,
    getMessagesByChatId, markAsSeen, uploadAttachment
} = require("../controllers/messageController");

router.post("/", authMiddleware, createMessage);
router.get("/:chatId", authMiddleware, getMessagesByChatId);
router.post("/:chatId/seen", authMiddleware, markAsSeen);
router.post("/upload", authMiddleware, upload.single("file"), uploadAttachment)

module.exports = router;