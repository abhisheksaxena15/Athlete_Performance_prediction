// import { sendEmail } from "../services/emailService.js";
// import { sendSMS } from "../services/snsService.js";

// const generateMeetLink = () => {
//   return "https://meet.google.com/" + Math.random().toString(36).substring(2, 10);
// };

// export const createBooking = async (req, res) => {
//   try {
//     console.log("🔥 Booking API HIT"); // ✅ check if API is called

//     const { name, email, phone, date, time } = req.body;

//     console.log("📩 Data received:", { name, email, phone, date, time });

//     const meetingLink = generateMeetLink();
//     console.log("🔗 Generated meeting link:", meetingLink);

//     // 📧 Send Email via SES
//     console.log("📤 Calling sendEmail...");
//     await sendEmail(email, name, date, time, meetingLink);

//     // 📱 Send SMS via SNS (optional)
//     console.log("📱 Calling sendSMS...");
//     try {
//       await sendSMS(phone, `Session booked! Join: ${meetingLink}`);
//     } catch (smsErr) {
//       console.error("❌ SMS ERROR:", smsErr);
//     }

//     console.log("✅ Booking completed successfully");

//     res.json({
//       message: "Booking successful",
//       meetingLink,
//     });

//   } catch (err) {
//     console.error("❌ BOOKING ERROR:", err);

//     res.status(500).json({
//       error: "Error booking",
//       details: err.message
//     });
//   }
// };

import { sendBookingEvent } from "../kafka/producer.js";

const generateMeetLink = () => {
  return "https://meet.google.com/" + Math.random().toString(36).substring(2, 10);
};

export const createBooking = async (req, res) => {
  try {
    console.log("🔥 Booking API HIT");

    const { name, email, phone, date, time } = req.body;

    console.log("📩 Data received:", { name, email, phone, date, time });

    const meetingLink = generateMeetLink();
    console.log("🔗 Generated meeting link:", meetingLink);

    // 🚀 SEND EVENT TO KAFKA (instead of direct email/SMS)
    console.log("📤 Sending event to Kafka...");

    await sendBookingEvent({
      name,
      email,
      phone,
      date,
      time,
      meetingLink,
    });

    console.log("✅ Event sent successfully");

    res.json({
      message: "Booking successful",
      meetingLink,
    });

  } catch (err) {
    console.error("❌ BOOKING ERROR:", err);

    res.status(500).json({
      error: "Error booking",
      details: err.message,
    });
  }
};