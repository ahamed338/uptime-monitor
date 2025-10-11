// backend/src/worker.js
import { WhatsAppService } from './services/whatsapp.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Simple auth
    const authHeader = request.headers.get('Authorization');
    const userId = authHeader ? authHeader.replace('Bearer ', '') : 'system';

    try {
      // Health check
      if (path === '/health' && method === 'GET') {
        return Response.json({ status: 'ok' }, { headers: corsHeaders });
      }

      // Get monitors
      if (path === '/api/monitors' && method === 'GET') {
        const { results } = await env.DB.prepare(`
          SELECT * FROM monitors WHERE user_id = ? ORDER BY created_at DESC
        `).bind(userId).all();
        return Response.json(results, { headers: corsHeaders });
      }

      // Add monitor
      if (path === '/api/monitors' && method === 'POST') {
        const { name, url, watchText } = await request.json();
        const result = await env.DB.prepare(`
          INSERT INTO monitors (user_id, name, url, watch_text, status) VALUES (?, ?, ?, ?, 'unknown')
        `).bind(userId, name, url, watchText || '').run();
        
        // Check immediately
        ctx.waitUntil(checkMonitor(result.meta.last_row_id, env));
        return Response.json({ success: true }, { headers: corsHeaders });
      }

      // Delete monitor
      if (path.startsWith('/api/monitors/') && method === 'DELETE') {
        const id = path.split('/').pop();
        await env.DB.prepare(`DELETE FROM monitors WHERE id = ? AND user_id = ?`)
          .bind(id, userId).run();
        return Response.json({ success: true }, { headers: corsHeaders });
      }

      // Update user settings (NEW ENDPOINT)
      if (path === '/api/user/settings' && method === 'PUT') {
        const { phoneNumber, enableWhatsAppAlerts } = await request.json();
        
        // Validate phone number if provided
        const whatsappService = new WhatsAppService(env);
        if (phoneNumber && !whatsappService.validatePhoneNumber(phoneNumber)) {
          return Response.json({ 
            error: 'Invalid phone number format. Use international format: +1234567890' 
          }, { status: 400, headers: corsHeaders });
        }

        // Update user settings
        await env.DB.prepare(`
          INSERT OR REPLACE INTO user_settings (user_id, phone_number, whatsapp_alerts) 
          VALUES (?, ?, ?)
        `).bind(userId, phoneNumber, enableWhatsAppAlerts ? 1 : 0).run();

        return Response.json({ success: true }, { headers: corsHeaders });
      }

      // Get user settings (NEW ENDPOINT)
      if (path === '/api/user/settings' && method === 'GET') {
        const settings = await env.DB.prepare(`
          SELECT * FROM user_settings WHERE user_id = ?
        `).bind(userId).first();

        return Response.json(settings || {}, { headers: corsHeaders });
      }

      // Test WhatsApp notification (NEW ENDPOINT)
      if (path === '/api/test-notification' && method === 'POST') {
        const { phoneNumber } = await request.json();
        const whatsappService = new WhatsAppService(env);
        
        if (!whatsappService.validatePhoneNumber(phoneNumber)) {
          return Response.json({ 
            error: 'Invalid phone number format' 
          }, { status: 400, headers: corsHeaders });
        }

        // Get user's first monitor for testing
        const userMonitor = await env.DB.prepare(`
          SELECT * FROM monitors WHERE user_id = ? LIMIT 1
        `).bind(userId).first();

        const result = await whatsappService.sendAlert(
          phoneNumber,
          userMonitor?.url || 'https://example.com',
          'down',
          userMonitor?.name || 'Test Monitor'
        );

        if (result.success) {
          return Response.json({ success: true, message: 'Test notification sent!' }, { headers: corsHeaders });
        } else {
          return Response.json({ error: result.error }, { status: 500, headers: corsHeaders });
        }
      }

      // CRON JOB ENDPOINT - FIXED NAME
      if (path === '/api/check-all' && method === 'POST') {
        const monitors = await env.DB.prepare(`SELECT * FROM monitors`).all();
        for (const monitor of monitors.results) {
          ctx.waitUntil(checkMonitor(monitor.id, env));
        }
        return Response.json({ 
          success: true, 
          checked: monitors.results.length 
        }, { headers: corsHeaders });
      }

      return new Response('Not found', { status: 404, headers: corsHeaders });
    } catch (error) {
      return Response.json({ error: error.message }, { 
        status: 500, headers: corsHeaders 
      });
    }
  }
};

async function checkMonitor(monitorId, env) {
  const monitor = await env.DB.prepare(`SELECT * FROM monitors WHERE id = ?`)
    .bind(monitorId).first();
  if (!monitor) return;

  // Get the previous status
  const previousStatus = monitor.status || 'unknown';

  try {
    const response = await fetch(monitor.url, {
      signal: AbortSignal.timeout(10000) // 10 second timeout
    });
    const newStatus = response.status === 200 ? 'up' : 'down';
    
    // Update monitor status
    await env.DB.prepare(`
      UPDATE monitors SET status = ?, last_checked = ? WHERE id = ?
    `).bind(newStatus, Math.floor(Date.now() / 1000), monitorId).run();

    // Check if status changed and send WhatsApp notification
    if (previousStatus !== newStatus) {
      await sendStatusChangeNotification(monitorId, newStatus, previousStatus, env);
    }

  } catch (error) {
    // Website is down
    await env.DB.prepare(`
      UPDATE monitors SET status = 'down', last_checked = ? WHERE id = ?
    `).bind(Math.floor(Date.now() / 1000), monitorId).run();

    // Only send notification if status changed from up to down
    if (previousStatus === 'up') {
      await sendStatusChangeNotification(monitorId, 'down', previousStatus, env);
    }
  }
}

async function sendStatusChangeNotification(monitorId, newStatus, previousStatus, env) {
  try {
    // Get user settings for this monitor
    const userSettings = await env.DB.prepare(`
      SELECT us.phone_number, us.whatsapp_alerts 
      FROM user_settings us 
      JOIN monitors m ON us.user_id = m.user_id 
      WHERE m.id = ?
    `).bind(monitorId).first();

    // Check if user wants WhatsApp alerts and has phone number
    if (userSettings && userSettings.whatsapp_alerts && userSettings.phone_number) {
      const whatsappService = new WhatsAppService(env);
      const monitor = await env.DB.prepare(`SELECT * FROM monitors WHERE id = ?`)
        .bind(monitorId).first();

      await whatsappService.sendAlert(
        userSettings.phone_number,
        monitor.url,
        newStatus,
        monitor.name
      );
      
      console.log(`WhatsApp notification sent for monitor ${monitorId}`);
    }
  } catch (error) {
    console.error('Failed to send status change notification:', error);
  }
}