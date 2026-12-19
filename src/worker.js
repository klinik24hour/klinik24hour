async function healthNews(request) {
 const cache=caches.default; const key=new Request(new URL(request.url).origin+'/api/health-news');
 const cached=await cache.match(key); if(cached)return cached;
 try {
 const url='https://news.google.com/rss/search?q='+encodeURIComponent('(dengue OR influenza OR HFMD OR vaccination OR healthcare OR disease outbreak) Malaysia when:14d')+'&hl=en-MY&gl=MY&ceid=MY:en';
 const r=await fetch(url);if(!r.ok)throw Error('RSS unavailable');const xml=await r.text();
 const decode=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'");
 const field=(s,t)=>decode((s.match(new RegExp('<'+t+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+t+'>'))||[])[1]||'');
 const items=[...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,8).map(m=>({title:field(m[1],'title'),link:field(m[1],'link'),source:field(m[1],'source'),date:field(m[1],'pubDate')})).filter(x=>x.title&&x.link.startsWith('https://news.google.com/'));
 const response=Response.json(items,{headers:{'Cache-Control':'public, max-age=1800'}});if(items.length)await cache.put(key,response.clone());return response;
 }catch(e){return Response.json([],{status:503});}
}
export default { async fetch(request, env) { const url = new URL(request.url); if (url.pathname === "/api/health-news") { if (request.method !== "GET") return new Response("Method not allowed", {status:405}); return healthNews(request); } return env.ASSETS.fetch(request); } };
