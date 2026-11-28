require("dotenv").config();

const bcrypt = require("bcryptjs");
const { connection } = require("./App/Config/Database");
const User = require("./App/Model/User");

const createAdmin = async () => {
    try {
        const connected = await connection();

        if (!connected) {
            process.exit(1);
        }

        const name = process.env.ADMIN_NAME || "Admin";
        const email = (process.env.ADMIN_EMAIL || "admin@mahebeauty.com").toLowerCase();
        const password = process.env.ADMIN_PASSWORD || "admin123";

        const oldUser = await User.findOne({ email });

        if (oldUser) {
            oldUser.role = "admin";
            await oldUser.save();
            console.log("Admin already exists. Role updated.");
        } else {
            const hashedPassword = await bcrypt.hash(password, 10);

            await User.create({
                name,
                email,
                password: hashedPassword,
                role: "admin"
            });

            console.log("Admin created successfully");
        }

        process.exit(0);

    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

createAdmin();