import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import user from "@/models/user";

export async function seedSuperAdmin() {
    if (!process.env.MONGODB_URI || !process.env.SUPER_ADMIN_EMAIL || !process.env.SUPER_ADMIN_PASSWORD) {
        console.warn("⚠️ Skipping Super Admin seeding: Missing environment variables.");
        return;
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const existingAdmin = await user.findOne({
        email: process.env.SUPER_ADMIN_EMAIL
    });

    if (existingAdmin) {
        console.log("Super admin already exists");
        return;
    }

    const hashedPassword = await bcrypt.hash(
        process.env.SUPER_ADMIN_PASSWORD,
        10
    );

    await user.create({
        name: "Super Admin",
        email: process.env.SUPER_ADMIN_EMAIL,
        password: hashedPassword,
        role: "SUPER_ADMIN",
    });

    console.log("🔥 Super admin created");
}