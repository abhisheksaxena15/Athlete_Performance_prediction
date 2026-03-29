import { SESClient } from "@aws-sdk/client-ses";
import { SNSClient } from "@aws-sdk/client-sns";
import { fromEnv } from "@aws-sdk/credential-providers";

// Remove quotes from environment variables if they exist
const cleanEnvVar = (varName) => {
  const value = process.env[varName];
  return value && value.startsWith('"') && value.endsWith('"') 
    ? value.slice(1, -1) 
    : value;
};

const awsConfig = {
  region: cleanEnvVar("AWS_REGION") || "ap-south-1",
  credentials: fromEnv(),
};

export const sesClient = new SESClient(awsConfig);
export const snsClient = new SNSClient(awsConfig);