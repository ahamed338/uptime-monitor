import { Router } from 'express';
import { whatsappService } from '../services/whatsapp.js';

const router = Router();

// Update user phone number and notification preferences
router.put('/settings/notifications', async (req, res) => {
    try {
        const { phoneNumber, enableWhatsAppAlerts } = req.body;
        const userId = req.user.id; // Assuming you have authentication

        // Validate phone number if provided
        if (phoneNumber && !whatsappService.validatePhoneNumber(phoneNumber)) {
            return res.status(400).json({ 
                error: 'Invalid phone number format. Please use international format: +1234567890' 
            });
        }

        // Update user settings in your database
        // This is pseudo-code - replace with your actual database logic
        await updateUserSettings(userId, {
            phone_number: phoneNumber,
            whatsapp_alerts: enableWhatsAppAlerts
        });

        res.json({ 
            success: true, 
            message: 'Notification settings updated successfully' 
        });
    } catch (error) {
        console.error('Error updating notification settings:', error);
        res.status(500).json({ error: 'Failed to update notification settings' });
    }
});

// Test WhatsApp notification
router.post('/test-whatsapp', async (req, res) => {
    try {
        const { phoneNumber } = req.body;
        const userId = req.user.id;

        // Get user's monitor for testing
        const userMonitor = await getUserMonitor(userId); // Your function to get user monitor

        if (!whatsappService.validatePhoneNumber(phoneNumber)) {
            return res.status(400).json({ 
                error: 'Invalid phone number format' 
            });
        }

        const result = await whatsappService.sendAlert(
            phoneNumber, 
            userMonitor?.url || 'https://example.com', 
            'down',
            userMonitor?.name || 'Test Monitor'
        );

        if (result.success) {
            res.json({ success: true, message: 'Test notification sent successfully' });
        } else {
            res.status(500).json({ error: result.error });
        }
    } catch (error) {
        console.error('Error sending test notification:', error);
        res.status(500).json({ error: 'Failed to send test notification' });
    }
});

export default router;