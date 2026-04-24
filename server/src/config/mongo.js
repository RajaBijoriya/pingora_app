const mongoose = require("mongoose");

const connectMango = async  () => {
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log("MongoDB connection successfully")
    } catch (error) {
        console.log("MongoDB connection failed", error.message);
        throw error;
    }
}

module.exports = connectMango;