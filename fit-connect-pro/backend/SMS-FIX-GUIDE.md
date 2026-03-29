# SMS Issue Resolution Guide

## 🚨 Main Problem Found
Your AWS SNS monthly spend limit is only **$1**, which is preventing SMS delivery.

## 🔧 Immediate Solutions

### 1. Increase AWS SNS Spending Limit (Most Important)
1. Go to AWS Management Console
2. Navigate to **SNS Service**
3. Click on **Mobile -> Text messaging (SMS)**
4. Click on **Manage spending limits**
5. Increase monthly limit from $1 to at least **$5-10**
6. Save changes

### 2. Test with Real Phone Number
Update the test script with your actual phone number:

```javascript
// In sms-troubleshoot.js, change this line:
const phoneNumber = "+91YOUR_REAL_PHONE_NUMBER";
```

### 3. Check SMS Delivery Status
After sending SMS, check:
- AWS SNS Console -> Mobile -> Text messaging
- Look at delivery reports
- Check if SMS shows "Delivered" or "Failed"

## 📱 Additional Fixes Applied

### Enhanced Phone Number Formatting
- Automatically handles different phone formats
- Ensures proper +91 prefix for Indian numbers
- Removes special characters

### Better Error Handling
- Specific error messages for different failure types
- Guidance on how to fix common issues

### Transactional SMS Type
- Added SMS type attribute for better deliverability

## 🎯 Next Steps

1. **Increase spending limit** (this is the main issue)
2. **Test with your real phone number**
3. **Wait 5-10 minutes** after sending - SMS can be delayed
4. **Check AWS SNS delivery logs** for detailed status

## 📋 Common SMS Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Not receiving SMS | $1 spend limit | Increase to $5-10 |
| Invalid phone format | Wrong number format | Use enhanced formatting |
| Delayed delivery | Carrier processing | Wait 5-10 minutes |
| Opted out | User opted out | Reply START to SMS |
| Country blocked | Region restrictions | Check AWS console |

## 🔍 Testing Commands

```bash
# Test SMS configuration
node test-sms.js

# Advanced troubleshooting
node sms-troubleshoot.js

# Test booking API with SMS
curl -X POST http://localhost:3001/api/book \
  -H "Content-Type: application/json" \
  -d '{"name":"Your Name","email":"your@email.com","phone":"YOUR_PHONE","date":"2026-03-27","time":"10:00 AM"}'
```

## ✅ Expected Results

After fixing the spending limit:
- SMS should show "Delivered" in AWS console
- You should receive SMS within 5-10 minutes
- Message ID should be logged in server

## 🆘 If Still Not Working

1. Check if your phone carrier supports international SMS
2. Verify your country is supported in AWS SNS
3. Contact AWS support for account-specific issues
4. Try a different phone number (different carrier)
