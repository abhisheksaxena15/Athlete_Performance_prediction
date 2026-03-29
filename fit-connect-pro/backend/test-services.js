import dotenv from "dotenv";
import { sendEmail } from "./services/emailService.js";
import { sendSMS } from "./services/snsService.js";

dotenv.config();

console.log("🧪 Testing Email and SMS Services...\n");

async function testEmail() {
  try {
    console.log("📧 Testing Email Service...");
    
    await sendEmail(
      "test@example.com", // Replace with your test email
      "Test User",
      "2026-03-27",
      "10:00 AM",
      "https://meet.google.com/abc123xyz"
    );
    
    console.log("✅ Email test completed successfully");
  } catch (err) {
    console.error("❌ Email test failed:", err.message);
  }
}

async function testSMS() {
  try {
    console.log("\n📱 Testing SMS Service...");
    
    await sendSMS(
      "+919876543210", // Replace with your test phone number
      "Test SMS: Your session is booked! Join: https://meet.google.com/abc123xyz"
    );
    
    console.log("✅ SMS test completed successfully");
  } catch (err) {
    console.error("❌ SMS test failed:", err.message);
  }
}

async function runTests() {
  console.log("⚠️  NOTE: Update the test email and phone number in this script before running");
  console.log("⚠️  Current test values are placeholders\n");
  
  // Uncomment these lines to test with real values
  // await testEmail();
  // await testSMS();
  
  console.log("🎯 Test script ready! Update the values and uncomment the test functions");
}

runTests().catch(console.error);
