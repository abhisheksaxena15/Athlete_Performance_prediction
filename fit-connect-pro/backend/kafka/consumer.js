import { Kafka } from "kafkajs";
import { sendEmail } from "../services/emailService.js";
import { sendSMS } from "../services/snsService.js";

const kafka = new Kafka({
  clientId: "fitconnect-consumer",
  brokers: ["localhost:9092"],
});

const consumer = kafka.consumer({ groupId: "booking-group" });

export const startConsumer = async () => {
  try {
    console.log("🚀 Starting Kafka consumer...");

    await consumer.connect();

    await consumer.subscribe({
      topic: "booking-created",
      fromBeginning: true,
    });

    console.log("🟢 Kafka Consumer Started");

    await consumer.run({
      eachMessage: async ({ message }) => {
        try {
          const raw = message.value.toString();
          console.log("📥 RAW MESSAGE:", raw);

          const data = JSON.parse(raw);
          console.log("📥 Event received:", data);

          // 📧 Email
          try {
            await sendEmail(
              data.email,
              data.name,
              data.date,
              data.time,
              data.meetingLink
            );
          } catch (emailErr) {
            console.error("❌ Email failed:", emailErr.message);
          }

          // 📱 SMS
          try {
            await sendSMS(
              data.phone,
              `Session booked! Join: ${data.meetingLink}`
            );
          } catch (smsErr) {
            console.error("❌ SMS failed:", smsErr.message);
          }

        } catch (err) {
          console.error("❌ Consumer processing error:", err.message);
        }
      },
    });

  } catch (err) {
    console.error("❌ Consumer startup error:", err.message);
  }
};