import mongoose from "mongoose";

/**
 * Connect to MongoDB Atlas using the server environment URI.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing in server/.env");
  }
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 20000,
    family: 4,
  });
  console.log("MongoDB Atlas connected:", mongoose.connection.host);
}
