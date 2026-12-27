// Serves the site's files. Its only job of its own: answering partial requests for video, which iPhones and Safari need in order to play it.
export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(new Request(request.url, { method: request.method }));
    if (res.status !== 200) return res;
    const h = new Headers(res.headers); h.set('Accept-Ranges', 'bytes');
    const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    if (request.method !== 'GET' || !m || (!m[1] && !m[2])) return new Response(res.body, { status: 200, headers: h });
    const all = await res.arrayBuffer(), n = all.byteLength;
    const a = m[1] ? +m[1] : Math.max(0, n - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    if (a > b) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
    h.set('Content-Range', `bytes ${a}-${b}/${n}`); h.set('Content-Length', String(b - a + 1)); h.delete('ETag');
    return new Response(all.slice(a, b + 1), { status: 206, headers: h });
  },
};
