const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema({

    url: {
        type: String,
        required: true
    },
    fileName: {
        type: String
    },
    mimeType: {
        type: String
    },
    size: {
        type: Number   
    }
}, {_id: false});

const seenBySchema = new mongoose.Schema({

    userID: {
        type: String,
        required: true
    },
    seenAt: {
        type: Date,
        default: Date.now
    }
}, {_id: false});

const deliveredToSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            require: true
        },
        deliveredAt: {
            type: Date,
            default: Date.now
        },
    },
    {
        _id: false
    }
);

const messageSchema = new mongoose.Schema(
    {
        chatId: {
            type: String,
            required: true,
            index: true
        },
        senderId: {
            type: String,
            required: true,
            index: true
        },
        type: {
            type: String,
            enum: ["text", "image", "file", "audio", "video"],
            default: "text"
        },
        text: {
            type: String,
            trim: true,
            default: ""
        },
        attachments: {
            type: [attachmentSchema],
            default: []
        },
        replyTo: {
             type: mongoose.Schema.Types.ObjectId,
             ref: "Message",
             default: null
        },
        deliveredTo: {
            type: [deliveredToSchema],
            default: []
        },
        seenBy: {
            type: [seenBySchema],
            default: []
        },
        edited: {
            type: Boolean,
            default: false
        },
        deleted: {
            type: Boolean,
            default: false
        }
    },
    {
       timestamps: true
    }
);

messageSchema.index({chatId: 1, createdAt: -1});
module.exports = mongoose.model("Message", messageSchema);  


