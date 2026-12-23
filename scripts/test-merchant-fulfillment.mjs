import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {merchantFulfillment} from '../src/merchant-fulfillment.mjs';
// 7 dias úteis, corte 14h America/Sao_Paulo, feriados 12/10, 25/12 e 01/01 no caminho.
for(const [now,date] of [
 ['2026-10-03T18:00:00Z','14/10/2026'],
 ['2026-10-02T16:00:00Z','14/10/2026'],
 ['2026-10-02T17:00:00Z','15/10/2026'],
 ['2026-10-03T01:00:00Z','15/10/2026'],
 ['2026-12-24T13:00:00Z','06/01/2027']
])assert.equal(merchantFulfillment(new Date(now)).label,date);
const source=fs.readFileSync('src/worker.js','utf8');
const context={Response,Headers,URL,console,merchantFulfillment,pixPrice:n=>n*.95,officialCatalog:async()=>({asad:{price:269.9,name:"Asad",brand:"Lattafa",type:"EDP \u00b7 100ml"}}),catalogProductRows:async()=>[],validCatalogGtin:value=>/^\d{13}$/.test(String(value||'')),escapeHtml:value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),disabledProductSet:async()=>new Set(),siteVisualState:async()=>({customized:false,published:null}),securityHeaders:{"Strict-Transport-Security":"max-age=31536000; includeSubDomains","X-Content-Type-Options":"nosniff","X-Frame-Options":"SAMEORIGIN","Content-Security-Policy":"frame-ancestors 'self'","Referrer-Policy":"strict-origin-when-cross-origin","Permissions-Policy":"camera=(), microphone=(), geolocation=(self)"},xmlEscapeText:value=>String(value??'').replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'\"':"&quot;","'":"&apos;"}[c]))};
vm.runInNewContext(source.slice(source.indexOf('function normalizeDispatchText('),source.indexOf('async function consultarEstoque('))+';this.feed=dynamicMerchantFeed;this.page=servirAssets;this.sitemap=dynamicSitemap;this.customPage=customProductPageHtml;this.normalizeDispatchText=normalizeDispatchText;',context);
const dbStatement={bind(){return this},all:async()=>({results:[{product_id:'asad',stock:100}]}),first:async()=>null};
const env={ASSETS:{fetch:async()=>new Response(fs.readFileSync('public/google-merchant.xml','utf8'))},DB:{prepare:()=>dbStatement}};
const feed=await (await context.feed(new Request('https://www.valenzaparfums.com.br/google-merchant.xml'),env)).text();
assert.ok(!feed.includes('__VALENZA_'));assert.equal((feed.match(/<item>/g)||[]).length,1);
assert.ok(feed.includes('<g:availability>backorder</g:availability>'));
assert.ok(feed.includes("<g:title>Asad Lattafa EDP \u00b7 100ml</g:title>"));
const originalItem=fs.readFileSync("public/google-merchant.xml","utf8").match(/<item>\s*<g:id>asad<\/g:id>[\s\S]*?<\/item>/)[0];
assert.ok(feed.includes(context.normalizeDispatchText(originalItem.match(/<g:description>[\s\S]*?<\/g:description>/)[0])),"Missing preserved (deadline-normalized) description");assert.ok(!feed.includes("10 dias úteis"),"feed ainda promete prazo antigo");
const date=feed.match(/<g:availability_date>([^<]+)</)[1];assert.ok(Date.parse(date)>Date.now());
env.ASSETS.fetch=async()=>new Response(fs.readFileSync('public/perfume/asad/index.html','utf8'),{headers:{'Content-Type':'text/html'}});
const html=await (await context.page(new Request('https://www.valenzaparfums.com.br/perfume/asad/'),env)).text();
assert.ok(!html.includes('__VALENZA_'));assert.ok(html.includes(date));assert.ok(html.includes(merchantFulfillment().label));
context.officialCatalog=async()=>({"armaf-club-de-nuit-elite":{price:299.9,name:"Club de Nuit Elite",brand:"Armaf",type:"EDP 105ml",gtin:"6295199829110",img:"/produto-img/club-de-nuit-elite-caixa-frasco.jpg"}});
env.ASSETS.fetch=async()=>new Response(fs.readFileSync("public/google-merchant.xml","utf8"));
const elite=await (await context.feed(new Request("https://www.valenzaparfums.com.br/google-merchant.xml"),env)).text();
assert.equal((elite.match(/<g:additional_image_link>/g)||[]).length,1);
assert.ok(elite.includes("<g:additional_image_link>https://www.valenzaparfums.com.br/produto-img/club-de-nuit-elite.jpg</g:additional_image_link>"));
context.officialCatalog=async()=>({"armaf-club-de-nuit-elite":{price:299.9,name:"Club de Nuit Elite",brand:"Armaf",gtin:"0000000000000",img:"/produto-img/club-de-nuit-elite-caixa-frasco.jpg"}});
const wrong=await (await context.feed(new Request("https://www.valenzaparfums.com.br/google-merchant.xml"),env)).text();assert.ok(!wrong.includes("<g:additional_image_link>"));
context.officialCatalog=async()=>{throw new Error('simulated catalog outage')};
assert.equal((await context.feed(new Request('https://www.valenzaparfums.com.br/google-merchant.xml'),env)).status,503);

// Patch SEO/Merchant 2026-12-22: item custom completo no Merchant (categoria/tipo/labels/peso).
context.officialCatalog=async()=>({
 "custom-com-gtin":{_custom:true,offer:true,name:"Custom Com Gtin",brand:"Marca",type:"EDP 100ml",desc:"Descricao custom, preparação em até 10 dias úteis.",img:"https://example.com/custom.jpg",price:399.9,cat:"feminino",collection:"arabes",weight:0.6,gtin:"3360375010972",_updatedAt:"2026-11-12 00:25:40"},
 "custom-sem-gtin":{_custom:true,offer:true,name:"Custom Sem Gtin",brand:"Marca",type:"EDP 100ml",desc:"Descricao custom.",img:"/produtos/custom.webp",price:299.9,cat:"masculino",collection:"designer",weight:0.5,_updatedAt:""}
});
env.ASSETS.fetch=async()=>new Response(fs.readFileSync("public/google-merchant.xml","utf8"));
const customFeed=await (await context.feed(new Request("https://www.valenzaparfums.com.br/google-merchant.xml"),env)).text();
const customItem=customFeed.match(/<item><g:id>custom-com-gtin<\/g:id>[\s\S]*?<\/item>/)[0];
assert.ok(customItem.includes("<g:google_product_category>479</g:google_product_category>"),"custom sem google_product_category");
assert.ok(customItem.includes("<g:product_type>Perfumes &gt; Árabes &gt; Feminino</g:product_type>"),"custom sem product_type");
assert.ok(customItem.includes("<g:custom_label_0>arabes</g:custom_label_0>"),"custom sem custom_label_0");
assert.ok(customItem.includes("<g:custom_label_1>feminino</g:custom_label_1>"),"custom sem custom_label_1");
assert.ok(customItem.includes("<g:shipping_weight>0.60 kg</g:shipping_weight>"),"custom sem shipping_weight");assert.ok(!customFeed.includes("10 dias"),"merchant custom ainda com prazo antigo");assert.ok(customItem.includes("postagem em até 7 dias úteis após a confirmação do pagamento"),"merchant custom sem postagem 7 dias");
assert.ok(customItem.includes("<g:gtin>3360375010972</g:gtin><g:identifier_exists>true</g:identifier_exists>"),"custom gtin/identifier");
const customNoGtin=customFeed.match(/<item><g:id>custom-sem-gtin<\/g:id>[\s\S]*?<\/item>/)[0];
assert.ok(customNoGtin.includes("<g:google_product_category>479</g:google_product_category>"),"custom sem gtin sem categoria");
assert.ok(customNoGtin.includes("<g:identifier_exists>false</g:identifier_exists>"),"custom sem gtin identifier false");
assert.ok(customNoGtin.includes("<g:product_type>Perfumes &gt; Designer &gt; Masculino</g:product_type>"),"custom sem gtin product_type");
// Sitemap: lastmod real do updated_at; sem data válida, omite lastmod (nunca inventa hoje).
env.ASSETS.fetch=async()=>new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.valenzaparfums.com.br/</loc></url></urlset>',{headers:{"Content-Type":"application/xml"}});
const sitemap=await (await context.sitemap(new Request("https://www.valenzaparfums.com.br/sitemap.xml"),env)).text();
assert.ok(sitemap.includes("<loc>https://www.valenzaparfums.com.br/perfume/custom-com-gtin/</loc><lastmod>2026-11-12</lastmod>"),"sitemap lastmod real");
assert.ok(sitemap.includes("<loc>https://www.valenzaparfums.com.br/perfume/custom-sem-gtin/</loc><changefreq>weekly</changefreq>"),"sitemap sem lastmod inventado");
// Página custom: OG/Twitter, BreadcrumbList e gtin13 (paridade com página estática).
const customHtml=context.customPage("custom-com-gtin",{name:"Custom Com Gtin",brand:"Marca",type:"EDP 100ml",desc:"Descricao custom com preparação em até 10 dias úteis.",details:"<p>Detalhe: preparação de até 10 dias úteis antes da postagem.</p>",seoDescription:"SEO com preparação em até 10 dias úteis antes do prazo da transportadora.",img:"https://example.com/custom.jpg",price:399.9,gtin:"3360375010972",offer:true,_stock:100});
assert.ok(!customHtml.includes("10 dias"),"custom desc/details/seo ainda com prazo antigo");assert.ok(customHtml.includes("postagem em até 7 dias úteis após a confirmação do pagamento"),"custom sem postagem 7 dias normalizada");assert.ok(customHtml.includes('<a href="/catalogo/">Catálogo</a>'),"custom sem breadcrumb Catálogo");assert.ok(customHtml.includes('"name":"Catálogo"'),"custom schema sem Catálogo");assert.ok(customHtml.includes('/politica-de-devolucao/')&&customHtml.includes("https://wa.me/5527997962708"),"custom sem política/WhatsApp");assert.ok(customHtml.includes("29700-000 a 29719-999")&&customHtml.includes("Produto novo e lacrado"),"custom sem confiança honesta");
assert.ok(customHtml.includes('<meta property="og:type" content="product">'),"custom sem og:type");
assert.ok(customHtml.includes('<meta property="og:image" content="https://example.com/custom.jpg">'),"custom sem og:image absoluta");
assert.ok(customHtml.includes('<meta name="twitter:image" content="https://example.com/custom.jpg">'),"custom sem twitter:image");
assert.ok(customHtml.includes('"@type":"BreadcrumbList"'),"custom sem BreadcrumbList");
assert.ok(customHtml.includes('"gtin13":"3360375010972"'),"custom sem gtin13");
assert.ok(!customHtml.includes('"gtin":"3360375010972"'),"custom com gtin genérico");
// Redirect 308 para barra final canônica (handler) + home OG/sameAs + texto Colatina.
assert.ok(source.includes("catalogo|privacidade|termos|trocas-e-devolucoes|politica-de-devolucao|envio-e-entrega|perfume\\/[^/]+"),"redirect barra final ausente");
const home=fs.readFileSync("public/index.html","utf8");
assert.ok(home.includes('<meta property="og:image" content="https://www.valenzaparfums.com.br/brand/valenza-card.webp?v=20261005-glossy-logo1">'),"home sem og:image");
assert.ok(home.includes('"sameAs":["https://www.instagram.com/valenza.parfumsimportados/"]'),"home sem sameAs Instagram");
assert.ok(fs.readFileSync("public/envio-e-entrega/index.html","utf8").includes("Frete grátis para entregas em Colatina/ES"),"envio sem frete grátis Colatina");
console.log('MERCHANT: datas, feriados, corte, feed e página sincronizados; falha de catálogo não envia dados inválidos.');