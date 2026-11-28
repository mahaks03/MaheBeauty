const mongoose = require("mongoose");

const connection = async () => {
    await mongoose.connect(process.env.MONGO);
    console.log("Database connected");
    return true;
};

module.exports = { connection };