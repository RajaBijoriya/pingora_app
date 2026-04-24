const multer = require("multer");
const path = require("path");
const fs = require("fs");

const ensureDir = (dirPath) => {
    if(!fs.existsSync(dirPath)){
        fs.mkdirSync(dirPath, {recursive: true})
    }
}

const imageUploadPath = path.join(__dirname, "../../uploads/images");
const fileUploadPath = path.join(__dirname, "../../uploads/files");

ensureDir(imageUploadPath);
ensureDir(fileUploadPath);

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if(file.mimetype.startsWith("image/")) {
            cb(null, imageUploadPath);
        }
        else{
            cb(null, fileUploadPath);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const ext = path.extname(file.originalname);
        const baseName = path.basename(file.originalname, ext)
            .replace(/\s+/g, "-")
            .replace(/[^a-zA-Z0-9\-_]/g, "");

        cb(null, `${uniqueSuffix}-${baseName || "file"}${ext}`);
    }

});

const fileFilter = (req,file, cb) => {
    const allowedMineTpes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "application/pdf",
        "text/plain",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/zip"
    ];

    if(allowedMineTpes.includes(file.mimetype)){
        cb(null, true);
    }
    else{
        cb(new Error("Unsupported file type"), false);
    };
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024
    }
})

module.exports = upload;

