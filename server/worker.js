/**
 * Global achievement stats for Tunnel Fire Escape Sim.
 * Deploy on Cloudflare Workers with a KV namespace bound as TFESTATS.
 *
 *   wrangler kv namespace create TFESTATS
 *   wrangler deploy
 *
 * Routes:
 *   GET  /stats   -> { players: number, ach: { achievementId: count } }
 *   POST /submit  -> { ids: ["survive", ...] }
 *
 * Privacy: no accounts, no cookies, no IP storage. Only aggregate counters.
 */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

const VALID_ID = /^[a-z_]{2,32}$/;

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    const url = new URL(request.url);

    if (url.pathname === "/stats" && request.method === "GET") {
      const players = Number(await env.TFESTATS.get("players") || 0);
      const list = await env.TFESTATS.list({ prefix: "a:" });
      const ach = {};
      for (const key of list.keys) {
        ach[key.name.slice(2)] = Number(await env.TFESTATS.get(key.name) || 0);
      }
      return new Response(JSON.stringify({ players, ach }), { headers: CORS });
    }

    if (url.pathname === "/submit" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: "bad json" }), { status: 400, headers: CORS });
      }
      const ids = Array.isArray(body && body.ids) ? body.ids.filter(id => VALID_ID.test(id)).slice(0, 30) : [];
      if (!ids.length) {
        return new Response(JSON.stringify({ ok: false, error: "no ids" }), { status: 400, headers: CORS });
      }

      // One run counts once toward the player base.
      const players = Number(await env.TFESTATS.get("players") || 0) + 1;
      await env.TFESTATS.put("players", String(players));

      for (const id of new Set(ids)) {
        const key = "a:" + id;
        const n = Number(await env.TFESTATS.get(key) || 0) + 1;
        await env.TFESTATS.put(key, String(n));
      }

      return new Response(JSON.stringify({ ok: true }), { headers: CORS });
    }

    return new Response(JSON.stringify({ ok: false, error: "not found" }), { status: 404, headers: CORS });
  }
};