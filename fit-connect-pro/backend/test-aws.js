import dotenv from "dotenv";
import { sesClient, snsClient } from "./config/aws.js";
import { ListIdentitiesCommand } from "@aws-sdk/client-ses";
import { GetSMSAttributesCommand } from "@aws-sdk/client-sns";

dotenv.config();

console.log("🔧 Testing AWS Configuration...\n");

// Remove quotes from environment variables if they exist
const cleanEnvVar = (varName) => {
  const value = process.env[varName];
  return value && value.startsWith('"') && value.endsWith('"') 
    ? value.slice(1, -1) 
    : value;
};

// Test environment variables
console.log("Environment Variables:");
console.log("AWS_ACCESS_KEY_ID:", cleanEnvVar("AWS_ACCESS_KEY_ID") ? "✅ Set" : "❌ Missing");
console.log("AWS_SECRET_ACCESS_KEY:", cleanEnvVar("AWS_SECRET_ACCESS_KEY") ? "✅ Set" : "❌ Missing");
console.log("AWS_REGION:", cleanEnvVar("AWS_REGION") || "❌ Missing");
console.log("SES_SOURCE_EMAIL:", cleanEnvVar("SES_SOURCE_EMAIL") || "❌ Missing");

// Debug credentials
console.log("\n🔍 Debug Credentials:");
console.log("Access Key Length:", cleanEnvVar("AWS_ACCESS_KEY_ID")?.length);
console.log("Secret Key Length:", cleanEnvVar("AWS_SECRET_ACCESS_KEY")?.length);
console.log("Access Key starts with AKIA:", cleanEnvVar("AWS_ACCESS_KEY_ID")?.startsWith("AKIA"));

// Test SES Configuration
async function testSES() {
  try {
    console.log("\n📧 Testing SES Configuration...");
    
    const command = new ListIdentitiesCommand({
      IdentityType: "EmailAddress"
    });
    
    const result = await sesClient.send(command);
    console.log("✅ SES Connection Successful");
    console.log("📧 Verified Identities:", result.Identities);
    
    if (result.Identities.includes(cleanEnvVar("SES_SOURCE_EMAIL"))) {
      console.log("✅ Source email is verified in SES");
    } else {
      console.log("❌ Source email is NOT verified in SES");
      console.log("⚠️  Please verify your email in AWS SES console");
    }
    
  } catch (err) {
    console.error("❌ SES Connection Failed:", err.message);
    console.error("Error Code:", err.Code);
    console.error("Error Name:", err.name);
  }
}

// Test SNS Configuration
async function testSNS() {
  try {
    console.log("\n📱 Testing SNS Configuration...");
    
    const command = new GetSMSAttributesCommand({});
    const result = await snsClient.send(command);
    
    console.log("✅ SNS Connection Successful");
    console.log("📱 SMS Attributes:", result.attributes);
    
  } catch (err) {
    console.error("❌ SNS Connection Failed:", err.message);
    console.error("Error Code:", err.Code);
    console.error("Error Name:", err.name);
  }
}

// Run tests
async function runTests() {
  await testSES();
  await testSNS();
  console.log("\n🎯 Test completed!");
}

runTests().catch(console.error);
