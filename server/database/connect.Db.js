import mongoose from "mongoose";

const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("mongodb connected successfully");
  } catch (error) {
    console.log("mongodb connection failed: ", error.message);
    console.log("check MONGO_URI in config/config.env");
    process.exit(1);
  }
};

export default connectDb;
