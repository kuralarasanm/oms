import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const loginHistorySchema = new mongoose.Schema(
  {
    loginAt: { type: Date, default: Date.now },
    ip: { type: String },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      maxlength: 50,
    },
    password_hash: {
      type: String,
      required: true,
      maxlength: 256,
    },
    email: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple documents without this field; enforces uniqueness only when the field exists
      maxlength: 100,
    },
    role: {
      type: String,
      enum: ["admin", "manager", "employee","HR"],
      default: "employee",
    },
    status: {
      type: String,
      enum: ["active", "disabled"],
      default: "active",
    },
    refreshToken: {
      type: String,
      default: "",
    },
    loginHistory: { type: [loginHistorySchema], default: [] },
  },
  { timestamps: true }
);

// Hash password before saving (on create or when changed)
// userSchema.pre("save", async function (next) {
//     try {
//         if (!this.isModified("password_hash")) return next();

//         const salt = await bcrypt.genSalt(10);
//         this.password_hash = await bcrypt.hash(this.password_hash, salt);
//         next();
//     } catch (err) {
//         next(err);
//     }
// });

// ✅ Correct async pre-save hook
userSchema.pre("save", async function () {
  if (!this.isModified("password_hash")) return;

  const salt = await bcrypt.genSalt(10);
  this.password_hash = await bcrypt.hash(this.password_hash, salt);
});

// Compare plain password with hashed password
userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password_hash);
};

export default mongoose.model("User", userSchema);
