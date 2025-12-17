import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    // Primary Key (MongoDB _id is ObjectId by default)
    employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      default: () => new mongoose.Types.ObjectId(),
      unique: true,
    },

    employee_code: {
      type: String,
      required: true,
      unique: true,
      // maxlength: 20,
      trim: true,
    },

    first_name: {
      type: String,
      required: true,
      maxlength: 50,
      trim: true,
    },

    last_name: {
      type: String,
      required: true,
      maxlength: 50,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
    },

    phone_number: {
      type: Number,
      unique: true,
      maxlength: 15,
      trim: true,
    },

    date_of_birth: {
      type: Date,
    },

    date_of_joining: {
      type: Date,
      required: true,
    },

    department: {
      type: String,
      maxlength: 50,
      trim: true,
    },

    designation: {
      type: String,
      maxlength: 50,
      trim: true,
    },
    address: {
      type: String,
      maxlength: 500,
    },

    // Self reference (Reporting Manager)
    reporting_manager_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: "",
    },

    status: {
      type: String,
      enum: ["active", "inactive", "on_leave"],
      default: "active",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default mongoose.model("Employee", employeeSchema);
