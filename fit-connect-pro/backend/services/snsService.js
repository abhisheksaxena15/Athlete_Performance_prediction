import { PublishCommand } from "@aws-sdk/client-sns";
import { snsClient } from "../config/aws.js";

// Remove quotes from environment variables if they exist
const cleanEnvVar = (varName) => {
  const value = process.env[varName];
  return value && value.startsWith('"') && value.endsWith('"') 
    ? value.slice(1, -1) 
    : value;
};

export const sendSMS = async (phone, message) => {
  try {
    console.log("📱 Sending SMS to:", phone);
    console.log("🔧 AWS Region:", cleanEnvVar("AWS_REGION"));

    // Clean and validate phone number
    let cleanPhone = phone.replace(/[\s\-\(\)]/g, ''); // Remove spaces, dashes, parentheses
    
    // Ensure it starts with country code for India
    if (!cleanPhone.startsWith('+')) {
      if (cleanPhone.startsWith('91') && cleanPhone.length === 12) {
        cleanPhone = '+' + cleanPhone;
      } else if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
        cleanPhone = '+91' + cleanPhone.substring(1);
      } else if (cleanPhone.length === 10) {
        cleanPhone = '+91' + cleanPhone;
      } else {
        cleanPhone = '+91' + cleanPhone;
      }
    }

    console.log("📱 Formatted phone number:", cleanPhone);

    const command = new PublishCommand({
      PhoneNumber: cleanPhone,
      Message: message,
      MessageAttributes: {
        'AWS.SNS.SMS.SMSType': {
          DataType: 'String',
          StringValue: 'Transactional'
        }
      }
    });

    const result = await snsClient.send(command);

    console.log("✅ SMS sent successfully:", result);
    console.log("📱 Message ID:", result.MessageId);
    
    return result;

  } catch (err) {
    console.error("❌ SMS ERROR:", err);
    console.error("❌ Error Code:", err.Code);
    console.error("❌ Error Message:", err.message);
    
    // Provide specific error guidance
    if (err.Code === 'InvalidParameter') {
      console.error("💡 Check phone number format");
    } else if (err.Code === 'ThrottlingException') {
      console.error("💡 Too many SMS requests - wait and retry");
    } else if (err.Code === 'InternalError') {
      console.error("💡 AWS SNS internal error - retry in a few minutes");
    }
    
    throw err;
  }
};