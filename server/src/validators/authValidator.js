const {body}  = require("express-validator");

const registerValidator = [
    body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is Required")
    .isLength({min: 2, max: 50})
    .withMessage("Name must be between 2 and 50 charachers"),

    body("username")
    .trim()
    .notEmpty()
    .withMessage("username is Required")
    .isLength({min: 3, max: 30})
    .withMessage("Username must be between 3 and 30 charachers")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters,number, underscore"),

    body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is Required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

    body("password")
    .notEmpty()
    .withMessage("Password is Required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long")
];

const loginValidator = [
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is Required")
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),

    body("password")
        .notEmpty()
        .withMessage("Password is Required")
];


module.exports = {registerValidator, loginValidator};

