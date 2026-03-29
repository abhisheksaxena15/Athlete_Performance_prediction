// import { SendEmailCommand } from "@aws-sdk/client-ses";
// import { sesClient } from "../config/aws.js";

// // Remove quotes from environment variables if they exist
// const cleanEnvVar = (varName) => {
//   const value = process.env[varName];
//   return value && value.startsWith('"') && value.endsWith('"') 
//     ? value.slice(1, -1) 
//     : value;
// };

// export const sendEmail = async (to, name, date, time, link) => {
//   try {
//     console.log("📤 Sending email to:", to);
//     console.log("🔧 Using source email:", cleanEnvVar("SES_SOURCE_EMAIL"));
//     console.log("🔧 AWS Region:", cleanEnvVar("AWS_REGION"));

//     const emailData = {
//       Destination: {
//         ToAddresses: [to],
//       },
//       Message: {
//         Subject: {
//           Data: "Session Confirmed - FitConnect",
//           Charset: "UTF-8"
//         },
//         Body: {
//           Html: {
//             Data: `
//               <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
//                 <h2 style="color: #333; margin-bottom: 20px;">Hello ${name}!</h2>
//                 <p style="font-size: 16px; color: #555; margin-bottom: 20px;">Your session has been confirmed.</p>
                
//                 <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
//                   <p style="margin: 5px 0;"><strong>Date:</strong> ${date}</p>
//                   <p style="margin: 5px 0;"><strong>Time:</strong> ${time}</p>
//                 </div>
                
//                 <div style="text-align: center; margin: 30px 0;">
//                   <p style="font-size: 14px; color: #777; margin-bottom: 15px;">Click the button below to join your meeting:</p>
//                   <a href="${link}" style="display: inline-block; background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Join Meeting</a>
//                 </div>
                
//                 <p style="font-size: 12px; color: #999; margin-top: 30px; border-top: 1px solid #e0e0e0; padding-top: 15px;">
//                   Meeting Link: <a href="${link}">${link}</a>
//                 </p>
//               </div>
//             `,
//             Charset: "UTF-8"
//           },
//         },
//       },
//       Source: cleanEnvVar("SES_SOURCE_EMAIL") || "abhisheksxna.15@gmail.com",
      
//     };

//     const result = await sesClient.send(command);

//     console.log("✅ Email sent successfully:", result);
//     console.log("📧 Message ID:", result.MessageId);

//   } catch (err) {
//     console.error("❌ EMAIL ERROR:", err);
//     console.error("❌ Error Code:", err.Code);
//     console.error("❌ Error Message:", err.message);
//     throw err;
//   }
// };

import { SendEmailCommand } from "@aws-sdk/client-ses";
import { sesClient } from "../config/aws.js";

export const sendEmail = async (to, name, date, time, link) => {
  try {
    console.log("📤 Sending email to:", to);

    // ✅ DEFINE COMMAND PROPERLY
    const command = new SendEmailCommand({
      Destination: {
        ToAddresses: [to],
      },
      Message: {
        Subject: {
          Data: "Session Confirmed - FitConnect",
        },
        Body: {
          Html: {
            Data: `
              <h2>Hello ${name}</h2>
              <p>Your session is confirmed.</p>
              <b>Date:</b> ${date}<br/>
              <b>Time:</b> ${time}<br/><br/>
              <a href="${link}">Join Meeting</a>
            `,
          },
        },
      },
      Source: "abhisheksxna.15@gmail.com",
    });

    // ✅ SEND EMAIL
    await sesClient.send(command);

    console.log("✅ Email sent successfully");

  } catch (err) {
    console.error("❌ EMAIL ERROR:", err.message);
  }
};