import fs from 'node:fs';
import path from 'node:path';

const escape = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g,'&gt;');
const decode = s => s.replace(/&#x27;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const meta = (attr,key,value) => `<meta ${attr}="${key}" content="${escape(value)}"/>`;
// Keep legacy URLs reachable without exposing duplicate search landing pages.
const CANONICAL_ALIASES = new Map([
  ['/work/', '/testimonials/'],
  ['/services/web-development/', '/services/website-development/'],
  ['/services/automation/', '/services/ai-business-automation/']
]);
export const canonicalRoute = route => CANONICAL_ALIASES.get(route) ?? route;
export function enhanceExportSeo(root, siteUrl, files) {
  const share = siteUrl + '/images/social/scalekit-india-share-v52.jpg';
  for (const file of files) {
    const rel = path.relative(root,file).split(path.sep).join('/');
    const route = rel==='index.html' ? '/' : rel.endsWith('/index.html') ? '/' + rel.slice(0,-'index.html'.length) : '/' + rel;
    if (route === '/404.html' || route.startsWith('/404/')) continue;
    const url=siteUrl + canonicalRoute(route);
    const html=fs.readFileSync(file,'utf8');
    const end=html.indexOf('</head>');
    if(end<0)continue;
    let head=html.slice(0,end);
    // Preserve existing per-route title and description while unifying the
    // crawler-visible card. Static visitors and WhatsApp obtain this in HTML.
    const title=decode(head.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || 'ScaleKit India | Website Development, Mobile Apps & Meta Ads');
    const description=decode(head.match(/<meta name="description" content="([^"]*)"/i)?.[1] || 'ScaleKit digital growth and technology studio.');
    head=head.replace(/<meta\s+(?:property="og:[^"]+"|name="twitter:[^"]+")\s+[^>]*\/?>(?:\s*)/gi,'');
    head=head.replace(/<link\s+rel="canonical"[^>]*>/gi,'');
    head+=`<link rel="canonical" href="${escape(url)}"/>`;
    for(const [key,value] of Object.entries({'og:type':'website','og:site_name':'ScaleKit','og:locale':'en_IN','og:title':title,'og:description':description,'og:url':url,'og:image':share,'og:image:secure_url':share,'og:image:type':'image/jpeg','og:image:width':'1200','og:image:height':'630','og:image:alt':'ScaleKit — websites, mobile apps and Meta Ads'}))head+=meta('property',key,value);
    for(const [key,value] of Object.entries({'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':share,'twitter:image:alt':'ScaleKit — websites, mobile apps and Meta Ads'}))head+=meta('name',key,value);
    fs.writeFileSync(file,head+html.slice(end));
  }
}
