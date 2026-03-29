import { startConsumer } from "./kafka/consumer.js";

startConsumer(); 
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bookingRoutes from "./routes/bookingRoutes.js";
 // ✅ MUST BE CALLED BEFORE SERVER START
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", bookingRoutes);

app.listen(3001, () => {
  console.log("Server running on port 3001");
  console.log("ENV CHECK:");
console.log("ACCESS KEY:", process.env.AWS_ACCESS_KEY_ID);
console.log("SECRET KEY:", process.env.AWS_SECRET_ACCESS_KEY);
});

// ✅ Keep this OUTSIDE
setInterval(() => {
  console.log("Server still running...");
}, 20000);