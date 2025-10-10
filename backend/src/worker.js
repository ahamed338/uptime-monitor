// backend/src/worker.js - QUEUE-FREE VERSION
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
      // Routes
      if (path === '/api/monitors' && method === 'GET') {
        const { results } = await env.DB.prepare(`
          SELECT * FROM monitors WHERE user_id = ? ORDER BY created_at DESC
        `).bind(userId).all();
        
        return Response.json(results, { headers: corsHeaders });
      }

      if (path === '/api/monitors' && method === 'POST') {
        const { name, url, watchText } = await request.json();
        
        if (!name || !url) {
          return Response.json({ error: 'Name and URL are required' }, { 
            status: 400, 
            headers: corsHeaders 
          });
        }

        try {
          new URL(url);
        } catch (e) {
          return Response.json({ error: 'Invalid URL format' }, { 
            status: 400, 
            headers: corsHeaders 
          });
        }
        
        const result = await env.DB.prepare(`
          INSERT INTO monitors (user_id, name, url, watch_text)
          VALUES (?, ?, ?, ?)
        `).bind(userId, name, url, watchText || '').run();

        // Check immediately (no queue)
        ctx.waitUntil(checkMonitor(result.meta.last_row_id, env));

        return Response.json({ 
          success: true, 
          monitorId: result.meta.last_row_id 
        }, { headers: corsHeaders });
      }

      if (path.startsWith('/api/monitors/') && method === 'DELETE') {
        const id = path.split('/').pop();
        
        const monitor = await env.DB.prepare(`
          SELECT * FROM monitors WHERE id = ? AND user_id = ?
        `).bind(id, userId).first();

        if (!monitor) {
          return Response.json({ error: 'Monitor not found' }, { 
            status: 404, 
            headers: corsHeaders 
          });
        }

        await env.DB.prepare(`
          DELETE FROM monitors WHERE id = ? AND user_id = ?
        `).bind(id, userId).run();

        return Response.json({ success: true }, { headers: corsHeaders });
      }

      if (path === '/api/check-all' && method === 'POST') {
        // Check all monitors (for cron jobs)
        const monitors = await env.DB.prepare(`
          SELECT * FROM monitors WHERE status != 'paused'
        `).all();

        let checkedCount = 0;
        for (const monitor of monitors.results) {
          ctx.waitUntil(checkMonitor(monitor.id, env));
          checkedCount++;
        }

        return Response.json({ 
          success: true,
          checked: checkedCount,
          message: `Checking ${checkedCount} monitors`
        }, { headers: corsHeaders });
      }

      // Health check
      if (path === '/health' && method === 'GET') {
        try {
          await env.DB.prepare('SELECT 1').run();
          return Response.json({ 
            status: 'ok', 
            database: 'connected',
            timestamp: new Date().toISOString()
          }, { headers: corsHeaders });
        } catch (error) {
          return Response.json({ 
            status: 'error', 
            database: 'disconnected',
            error: error.message 
          }, { 
            status: 500,
            headers: corsHeaders 
          });
        }
      }

      return new Response('Not found', { status: 404, headers: corsHeaders });
    } catch (error) {
      console.error('Error:', error);
      return Response.json({ 
        error: 'Internal server error',
        message: error.message 
      }, { 
        status: 500,
        headers: corsHeaders 
      });
    }
  }
};

async function checkMonitor(monitorId, env) {
  const monitor = await env.DB.prepare(`
    SELECT * FROM monitors WHERE id = ?
  `).bind(monitorId).first();

  if (!monitor) return;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(monitor.url, {
      headers: { 'User-Agent': 'Uptime-Monitor/1.0' },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const currentStatus = response.status === 200 ? 'up' : 'down';
    const content = await response.text();
    const currentHash = await generateHash(content);

    // Check status change
    if (monitor.status !== currentStatus) {
      console.log(`Status changed for ${monitor.url}: ${monitor.status} → ${currentStatus}`);
    }

    // Check content change
    if (monitor.watch_text && monitor.last_hash && monitor.last_hash !== currentHash) {
      console.log(`Content changed for ${monitor.url}`);
    }

    // Update monitor
    await env.DB.prepare(`
      UPDATE monitors 
      SET status = ?, last_checked = ?, last_hash = ?, updated_at = ?
      WHERE id = ?
    `).bind(
      currentStatus,
      Math.floor(Date.now() / 1000),
      currentHash,
      Math.floor(Date.now() / 1000),
      monitorId
    ).run();

    console.log(`Checked ${monitor.url}: ${currentStatus}`);

  } catch (error) {
    console.error(`Error checking ${monitor.url}:`, error.message);

    await env.DB.prepare(`
      UPDATE monitors 
      SET status = 'down', last_checked = ?, updated_at = ?
      WHERE id = ?
    `).bind(
      Math.floor(Date.now() / 1000),
      Math.floor(Date.now() / 1000),
      monitorId
    ).run();

    if (monitor.status !== 'down') {
      console.log(`ALERT: ${monitor.name} is now down`);
    }
  }
}

async function generateHash(content) {
  const encoder = new TextEncoder();
  const data = encoder.encode(content);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}