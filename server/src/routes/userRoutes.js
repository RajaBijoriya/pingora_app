const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {searchUsers, getUserById} = require("../controllers/userController");

router.get('/search', authMiddleware, searchUsers);
router.get('/:id', authMiddleware, getUserById);

module.exports = router;

