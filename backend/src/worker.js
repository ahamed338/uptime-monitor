// backend/src/worker.js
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
          INSERT INTO monitors (user_id, name, url, watch_text) VALUES (?, ?, ?, ?)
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

  try {
    const response = await fetch(monitor.url);
    const status = response.status === 200 ? 'up' : 'down';
    await env.DB.prepare(`
      UPDATE monitors SET status = ?, last_checked = ? WHERE id = ?
    `).bind(status, Math.floor(Date.now() / 1000), monitorId).run();
  } catch (error) {
    await env.DB.prepare(`
      UPDATE monitors SET status = 'down', last_checked = ? WHERE id = ?
    `).bind(Math.floor(Date.now() / 1000), monitorId).run();
  }
}