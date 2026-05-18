const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const MONGODB_URI = "mongodb+srv://aromaraj896_db_user:QqWqU8r6yfJtDqm5@cluster0.wlxx5aj.mongodb.net/?appName=Cluster0";

// Define inline Schema to match the Next.js model
const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, enum: ["admin", "user"], default: "user" },
    mfaEnabled: { type: Boolean, default: false },
    isDisabled: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function seed() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected successfully!");

    const salt = bcrypt.genSaltSync(10);

    // 1. Create/Update Administrative Identity
    const adminEmail = "admin@secguard.com";
    const adminPassword = "AdminPassword123!";
    const adminPasswordHash = bcrypt.hashSync(adminPassword, salt);

    await User.deleteMany({ email: adminEmail });
    const adminUser = await User.create({
      email: adminEmail,
      passwordHash: adminPasswordHash,
      name: "Commander SecGuard",
      role: "admin",
      mfaEnabled: false,
      isDisabled: false
    });
    console.log(`\n[SUCCESS] Created Security Admin:`);
    console.log(` - Email:    ${adminUser.email}`);
    console.log(` - Password: ${adminPassword}`);
    console.log(` - Role:     ${adminUser.role}`);

    // 2. Create/Update Standard Identity
    const userEmail = "user@secguard.com";
    const userPassword = "UserPassword123!";
    const userPasswordHash = bcrypt.hashSync(userPassword, salt);

    await User.deleteMany({ email: userEmail });
    const standardUser = await User.create({
      email: userEmail,
      passwordHash: userPasswordHash,
      name: "John Standard",
      role: "user",
      mfaEnabled: false,
      isDisabled: false
    });
    console.log(`\n[SUCCESS] Created Standard User:`);
    console.log(` - Email:    ${standardUser.email}`);
    console.log(` - Password: ${userPassword}`);
    console.log(` - Role:     ${standardUser.role}`);

    console.log("\nSeeding completed successfully!");
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
}

seed();
