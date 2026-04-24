const express = require("express");
const router = express.Router();
const {register, login, getMe} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const {registerValidator, loginValidator} = require("../validators/authValidator");


router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.get("/me", authMiddleware, getMe);

module.exports = router;
