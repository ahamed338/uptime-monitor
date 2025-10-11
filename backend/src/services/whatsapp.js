// backend/src/services/whatsapp.js - Using direct HTTP requests
export class WhatsAppService {
    constructor(env) {
        this.accountSid = env.TWILIO_ACCOUNT_SID;
        this.authToken = env.TWILIO_AUTH_TOKEN;
        this.whatsappNumber = env.TWILIO_WHATSAPP_NUMBER;
    }

    async sendAlert(phoneNumber, websiteUrl, status, monitorName = '') {
        try {
            const messageBody = status === 'down' 
                ? `🚨 WEBSITE DOWN ALERT!\n\n📱 Monitor: ${monitorName || websiteUrl}\n🌐 URL: ${websiteUrl}\n⏰ Time: ${new Date().toLocaleString()}\n\nYour website is currently down. Please check immediately.`
                : `✅ WEBSITE BACK ONLINE!\n\n📱 Monitor: ${monitorName || websiteUrl}\n🌐 URL: ${websiteUrl}\n⏰ Time: ${new Date().toLocaleString()}\n\nYour website is now responding normally.`;

            // Basic authentication for Twilio API
            const auth = btoa(`${this.accountSid}:${this.authToken}`);
            
            const formData = new URLSearchParams();
            formData.append('Body', messageBody);
            formData.append('From', `whatsapp:${this.whatsappNumber}`);
            formData.append('To', `whatsapp:${phoneNumber}`);

            const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData.toString()
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Twilio API error: ${response.status} - ${errorText}`);
            }

            const result = await response.json();
            console.log(`WhatsApp ${status} notification sent to ${phoneNumber}:`, result.sid);
            return { success: true, messageId: result.sid };
        } catch (error) {
            console.error('Failed to send WhatsApp notification:', error);
            return { success: false, error: error.message };
        }
    }

    // Validate phone number format
    validatePhoneNumber(phoneNumber) {
        // Basic E.164 format validation
        const phoneRegex = /^\+[1-9]\d{1,14}$/;
        return phoneRegex.test(phoneNumber);
    }
}