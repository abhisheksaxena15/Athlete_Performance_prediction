import dotenv from "dotenv";
import { snsClient } from "./config/aws.js";
import { PublishCommand } from "@aws-sdk/client-sns";
import { GetSMSAttributesCommand } from "@aws-sdk/client-sns";
import { CheckIfPhoneNumberIsOptedOutCommand } from "@aws-sdk/client-sns";

dotenv.config();

const cleanEnvVar = (varName) => {
  const value = process.env[varName];
  return value && value.startsWith('"') && value.endsWith('"') 
    ? value.slice(1, -1) 
    : value;
};

console.log("🔍 Advanced SMS Troubleshooting...\n");

async function checkPhoneOptOut() {
  try {
    console.log("📱 Checking if phone number is opted out...");
    
    const phoneNumber = "+919876543210"; // Replace with your actual number
    
    const command = new CheckIfPhoneNumberIsOptedOutCommand({
      phoneNumber: phoneNumber
    });
    
    const result = await snsClient.send(command);
    
    console.log("📱 Opt Out Status:", result);
    console.log("Is Opted Out:", result.isOptedOut);
    
    if (result.isOptedOut) {
      console.log("❌ Phone number is opted out of SMS");
      console.log("💡 To opt back in, the user needs to reply START to an AWS SMS");
    } else {
      console.log("✅ Phone number is not opted out");
    }
    
  } catch (err) {
    console.error("❌ Opt Out Check Error:", err.message);
  }
}

async function testDifferentFormats() {
  try {
    console.log("\n📱 Testing different phone number formats...");
    
    const formats = [
      "+919876543210",
      "919876543210", 
      "+91-9876543210",
      "00919876543210"
    ];
    
    for (const format of formats) {
      try {
        console.log(`📱 Testing format: ${format}`);
        
        const command = new PublishCommand({
          PhoneNumber: format,
          Message: `Test SMS - Format: ${format} - ${new Date().toISOString()}`,
        });
        
        const result = await snsClient.send(command);
        console.log(`✅ Success - Message ID: ${result.MessageId}`);
        
        // Wait a bit between tests
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (err) {
        console.log(`❌ Failed: ${err.message}`);
      }
    }
    
  } catch (err) {
    console.error("❌ Format Test Error:", err.message);
  }
}

async function checkSNSLimits() {
  try {
    console.log("\n💰 Checking SNS SMS spending limits...");
    
    const command = new GetSMSAttributesCommand({});
    const result = await snsClient.send(command);
    
    const attrs = result.attributes;
    
    console.log("Monthly Spend Limit:", attrs.MonthlySpendLimit || "Not set");
    console.log("Daily Spend Limit:", attrs.DailySpendLimit || "Not set");
    
    // Check if limits are too low
    const monthlyLimit = parseFloat(attrs.MonthlySpendLimit || "0");
    if (monthlyLimit <= 1) {
      console.log("⚠️  Monthly spend limit is very low ($1)");
      console.log("💡 This might prevent SMS delivery");
      console.log("💡 Consider increasing the limit in AWS SNS console");
    }
    
  } catch (err) {
    console.error("❌ Limits Check Error:", err.message);
  }
}

async function runTroubleshooting() {
  console.log("⚠️  IMPORTANT: Replace '+919876543210' with your actual phone number in this script");
  console.log("⚠️  Current tests use a placeholder number\n");
  
  await checkPhoneOptOut();
  await checkSNSLimits();
  await testDifferentFormats();
  
  console.log("\n🎯 Troubleshooting completed!");
  console.log("\n📋 Common SMS Issues & Solutions:");
  console.log("1. 📱 Phone number format - Try different formats");
  console.log("2. 💰 Spend limit - Increase from $1 to higher amount");
  console.log("3. 🚫 Opt-out - User may have opted out (reply START to opt-in)");
  console.log("4. 🌍 Country support - Check if India is supported for your account");
  console.log("5. ⏰ Delivery time - SMS can take 5-10 minutes to arrive");
  console.log("6. 📱 Carrier - Some carriers block promotional SMS");
}

runTroubleshooting().catch(console.error);
