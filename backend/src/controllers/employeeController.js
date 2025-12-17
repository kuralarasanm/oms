import Employee from "../models/Employee.js";

/* ➕ ADD EMPLOYEE */
// export const addEmployee = async (req, res) => {
//   try {
//     const employee = await Employee.create(req.body);
//     res.status(201).json(employee);
//   } catch (err) {
//     res.status(400).json({
//       message: "Failed to add employee",
//       error: err.message,
//     });
//   }
// };

export const addEmployee = async (req, res) => {
  try {
    // 🔹 1. Get last employee_code
    const lastEmployee = await Employee.findOne()
      .sort({ employee_code: -1 })
      .select("employee_code");

    let nextCode = "EMP001";

    if (lastEmployee && lastEmployee.employee_code) {
      const num =
        parseInt(lastEmployee.employee_code.replace("EMP", ""), 10) + 1;
      nextCode = `EMP${String(num).padStart(3, "0")}`;
    }

    // 🔹 2. Create employee with auto-generated code
    const employee = await Employee.create({
      employee_code: nextCode,
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      email: req.body.email,
      phone_number: req.body.phone_number,
      date_of_birth: req.body.date_of_birth,
      date_of_joining: req.body.date_of_joining,
      department: req.body.department,
      designation: req.body.designation,
      status: req.body.status || "active",
      reporting_manager_id: req.body.reporting_manager_id || null,
    });

    res.status(201).json(employee);
  } catch (err) {
    // 🔴 Duplicate key error handling
    if (err.code === 11000) {
      return res.status(400).json({
        message: "Duplicate value found",
        error: err.keyValue,
      });
    }

    res.status(400).json({
      message: "Failed to add employee",
      error: err.message,
    });
  }
};

/* 📄 GET ALL EMPLOYEES */
export const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ✏️ UPDATE EMPLOYEE */
export const updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!employee)
      return res.status(404).json({ message: "Employee not found" });

    res.json(employee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/* ❌ DELETE EMPLOYEE */
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee)
      return res.status(404).json({ message: "Employee not found" });

    res.json({ message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
