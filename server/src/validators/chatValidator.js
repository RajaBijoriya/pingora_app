const { body } = require("express-validator");

const createGroupValidator = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Group name is required")
        .isLength({ min: 2, max: 50 })
        .withMessage("Group name must be between 2 and 50 characters"),

    body("memberIds")
        .isArray({ min: 1 })
        .withMessage("memberIds must be an array with at least 1 user")
];

const renameGroupValidator = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("New group name is required")
        .isLength({ min: 2, max: 50 })
        .withMessage("Group name must be between 2 and 50 characters")
];

const addMembersValidator = [
    body("memberIds")
        .isArray({ min: 1 })
        .withMessage("memberIds must be an array with at least 1 user")
];

module.exports = {
    createGroupValidator,
    renameGroupValidator,
    addMembersValidator
};