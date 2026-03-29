import dotenv from "dotenv";
import { snsClient } from "./config/aws.js";
import { PublishCommand } from "@aws-sdk/client-sns";
import { GetSMSAttributesCommand } from "@aws-sdk/client-sns";

dotenv.config();

// Remove quotes from environment variables if they exist
const cleanEnvVar = (varName) => {
  const value = process.env[varName];
  return value && value.startsWith('"') && value.endsWith('"') 
    ? value.slice(1, -1) 
    : value;
};

console.log("🔍 Testing SNS SMS Configuration...\n");

async function testSNSConfiguration() {
  try {
    console.log("📱 Checking SNS SMS Attributes...");
    
    const command = new GetSMSAttributesCommand({});
    const result = await snsClient.send(command);
    
    console.log("✅ SNS Connection Successful");
    console.log("📱 SMS Attributes:", result.attributes);
    
    // Check important attributes
    const attrs = result.attributes;
    console.log("\n🔍 Key SMS Settings:");
    console.log("DefaultSMSType:", attrs.DefaultSMSType);
    console.log("MonthlySpendLimit:", attrs.MonthlySpendLimit);
    console.log("DeliveryStatusIAMRole:", attrs.DeliveryStatusIAMRole || "Not set");
    console.log("DeliveryStatusTopicArn:", attrs.DeliveryStatusTopicArn || "Not set");
    
  } catch (err) {
    console.error("❌ SNS Configuration Error:", err.message);
    console.error("Error Code:", err.Code);
  }
}

async function testSMS() {
  try {
    console.log("\n📱 Testing SMS to a verified number...");
    
    // Test with your actual phone number (update this)
    const phoneNumber = "+919876543210"; // Replace with your actual number
    const message = "Test SMS from FitConnect - " + new Date().toISOString();
    
    console.log("📱 Sending to:", phoneNumber);
    console.log("📱 Message:", message);
    
    const command = new PublishCommand({
      PhoneNumber: phoneNumber,
      Message: message,
    });
    
    const result = await snsClient.send(command);
    
    console.log("✅ SMS API Call Successful");
    console.log("📱 Message ID:", result.MessageId);
    console.log("📱 Sequence Number:", result.SequenceNumber);
    
    // Note: SMS may take time to deliver or may not work due to:
    // 1. Phone number format issues
    // 2. Carrier restrictions
    // 3. AWS SNS sandbox limitations
    // 4. Country-specific regulations
    
  } catch (err) {
    console.error("❌ SMS Test Failed:", err.message);
    console.error("Error Code:", err.Code);
    console.error("Error Name:", err.name);
    
    if (err.Code === 'InvalidParameter') {
      console.log("💡 Possible phone number format issue");
    }
    if (err.Code === 'ThrottlingException') {
      console.log("💡 Too many SMS requests, try again later");
    }
    if (err.Code === 'InternalError') {
      console.log("💡 AWS SNS internal issue, try again");
    }
  }
}

async function runTests() {
  await testSNSConfiguration();
  await testSMS();
  console.log("\n🎯 SMS Testing completed!");
  console.log("⚠️  If SMS shows success but you don't receive it:");
  console.log("   1. Check if phone number format is correct");
  console.log("   2. Verify AWS SNS SMS spending limit");
  console.log("   3. Check if your country/carrier is supported");
  console.log("   4. Wait a few minutes - SMS can be delayed");
}

runTests().catch(console.error);
