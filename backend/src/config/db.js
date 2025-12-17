import mongoose from "mongoose";

const connectDB = async () => {
  // try {
  //     await mongoose.connect(process.env.MONGO_URI);
  //     console.log("MongoDB connected");
  // } catch (err) {
  //     console.error("MongoDB connection error:", err);
  //     process.exit(1);
  // }

  try {
    // console.log("mongo_uri: ", process.env.MONGO_URI);
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host} and ${conn.connection.name}`);
  } catch (error) {
    console.log("Error connection to MongoDB: ", error.message);
    process.exit(1); // 1 is failure, 0 status code is success
  }
};

export default connectDB;

// import mongoose from "mongoose";

// export const connectDB = async () => {
// 	try {
// 		console.log("mongo_uri: ", process.env.MONGO_URI);
// 		const conn = await mongoose.connect(process.env.MONGO_URI);
// 		console.log(`MongoDB Connected: ${conn.connection.host}`);
// 	} catch (error) {
// 		console.log("Error connection to MongoDB: ", error.message);
// 		process.exit(1); // 1 is failure, 0 status code is success
// 	}
// };
