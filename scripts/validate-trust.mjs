import fs from 'node:fs';

const fail=[];
const CPF='140.992.757-10';
const EMAIL='contato@valenzaparfums.com.br';
const WHATS='99796-2708';
const ADDRESS='Av. Silvio Avidos, 1077';
const CEP='29703-131';
const read=p=>fs.readFileSync(p,'utf8');

const files={
 home:read('public/index.html'),
 privacy:read('public/privacidade/index.html'),
 terms:read('public/termos/index.html'),
 returns:read('public/politica-de-devolucao/index.html'),
 shipping:read('public/envio-e-entrega/index.html'),
 directCheckout:read('src/direct-checkout.mjs')
};

const allLegal=[files.privacy,files.terms,files.returns,files.shipping];
const legalNames=['privacidade','termos','política de devolução','envio/entrega'];

const h1Open=(files.home.match(/<h1\b/gi)||[]).length;
const h1Close=(files.home.match(/<\/h1>/gi)||[]).length;
if(h1Open!==1||h1Close!==1)fail.push(`Home deve ter exatamente um H1 válido; encontrado ${h1Open}/${h1Close}.`);

for(const [i,html] of allLegal.entries()){
 if(!html.includes(CPF))fail.push(`${legalNames[i]}: CPF do fornecedor ausente.`);
 if(!html.includes(EMAIL))fail.push(`${legalNames[i]}: e-mail oficial ausente.`);
 if(!html.includes(WHATS))fail.push(`${legalNames[i]}: WhatsApp oficial ausente.`);
 if(!html.includes('Colatina/ES'))fail.push(`${legalNames[i]}: local da operação ausente.`);
 if(!html.includes(ADDRESS)||!html.includes(CEP))fail.push(`${legalNames[i]}: endereço operacional completo ausente.`);
 if(!/não funciona como loja física nem ponto de retirada/i.test(html))fail.push(`${legalNames[i]}: aviso sobre ausência de loja física/ponto de retirada ausente.`);
 if(!html.includes('rel="icon"'))fail.push(`${legalNames[i]}: favicon ausente.`);
 if(!html.includes('rel="canonical"'))fail.push(`${legalNames[i]}: canonical ausente.`);
}

for(const path of ['/termos/','/politica-de-devolucao/','/envio-e-entrega/','/privacidade/','/catalogo/']){
 if(!files.home.includes(path))fail.push(`Home/checkout sem link para ${path}`);
}

if(!files.home.includes('checkout-policies'))fail.push('Checkout sem bloco de políticas.');
if(!files.home.includes('.commerce-trust{')||!files.home.includes('.commerce-trust-grid{')||!files.home.includes('.commerce-trust-card{'))fail.push('CSS da confiança comercial ausente.');
if(!files.home.includes('.checkout-policies{'))fail.push('CSS do bloco de políticas do checkout ausente.');
if(!files.home.includes(CPF))fail.push('Home sem identificação por CPF.');
if(!files.home.includes('"taxID":"'+CPF+'"'))fail.push('Schema da loja sem taxID.');
if(!files.home.includes('"@type":"PostalAddress"')||!files.home.includes('"postalCode":"29703-131"'))fail.push('Schema da loja sem endereço postal estruturado.');
if(!files.home.includes(ADDRESS)||!files.home.includes(CEP))fail.push('Home sem endereço operacional completo.');
if(!/Não é loja física nem ponto de retirada\./i.test(files.home))fail.push('Home sem aviso de que o endereço não é loja física/ponto de retirada.');
if(!/Fornecedor responsável/i.test(files.home))fail.push('Rodapé sem identificação do fornecedor.');
if(!/Dúvidas sobre o produto\?/i.test(files.home))fail.push('Home sem bloco de transparência sobre produto/procedência.');

if(!files.terms.includes('7 dias úteis'))fail.push('Termos sem prazo de postagem de 7 dias úteis.');
if(files.terms.includes('10 dias úteis')||files.shipping.includes('10 dias úteis')||files.home.includes('10 dias úteis')||files.directCheckout.includes('10 dias úteis'))fail.push('Prazo antigo de 10 dias úteis ainda presente.');
if(!files.directCheckout.includes('Postagem em até 7 dias úteis após a confirmação do pagamento'))fail.push('Checkout direto (Instagram) sem postagem em até 7 dias úteis.');
if(!/postagem em até 7 dias úteis após a confirmação do pagamento/i.test(files.home))fail.push('Home sem postagem em até 7 dias úteis após a confirmação do pagamento.');
if(!files.home.includes('29700-000')||!files.home.includes('29719-999'))fail.push('Home sem faixa de CEP do frete grátis Colatina.');
if(!/produto novo e lacrado/i.test(files.home))fail.push('Home sem produto novo e lacrado.');
if(!files.home.includes('https://wa.me/5527997962708'))fail.push('Home sem WhatsApp oficial.');
if(/troca fácil/i.test(files.home+files.terms+files.returns+files.shipping))fail.push('Promessa de troca fácil não permitida.');
if(!files.terms.includes('7 dias'))fail.push('Termos sem referência ao arrependimento.');
if(!files.terms.includes('até 5 dias'))fail.push('Termos sem prazo legal de atendimento.');

if(!files.returns.includes('7 dias'))fail.push('Política de devolução sem prazo de arrependimento.');
if(!/sem ônus/i.test(files.returns))fail.push('Política de devolução sem indicação de ausência de ônus no arrependimento legal.');
if(!/logística reversa/i.test(files.returns))fail.push('Política de devolução sem orientação de logística reversa.');
if(!/PIX/i.test(files.returns)||!/cartão/i.test(files.returns))fail.push('Política de devolução sem explicar reembolso por PIX/cartão.');

if(!files.shipping.includes('7 dias úteis'))fail.push('Envio sem prazo de postagem de 7 dias úteis.');
if(!/começa após a postagem/i.test(files.shipping))fail.push('Envio sem separar postagem do prazo da transportadora.');

if(!/LGPD/i.test(files.privacy))fail.push('Privacidade sem referência à LGPD.');
if(!/Dados completos do cartão/i.test(files.privacy))fail.push('Privacidade sem esclarecimento sobre dados completos do cartão.');

if(/original garantid|100% original|autenticidade garantida/i.test(files.home+files.terms+files.returns+files.shipping+files.privacy)){
 fail.push('Encontrada promessa absoluta de autenticidade não sustentada.');
}

if(fail.length){
 console.error('\nETAPA 4 REPROVADA — '+fail.length+' erro(s):\n- '+fail.join('\n- ')+'\n');
 process.exit(1);
}
console.log('ETAPA 4 APROVADA — políticas, contato, identificação, checkout e transparência comercial íntegros.');
