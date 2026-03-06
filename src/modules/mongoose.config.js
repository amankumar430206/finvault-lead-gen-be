import mongoose from "mongoose";

export const connectDB = () => {
  mongoose
    .connect(process.env.DATABASE_URL, {
      autoIndex: true,
      maxPoolSize: 16,
    })
    .then((connection) => {
      console.log("Connected to Database");
    })
    .catch((err) => {
      console.error("Error :", err);
      console.error("Failed to connect to Database..", err.code);
    });
};
