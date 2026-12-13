import assert from 'node:assert/strict';
import fs from 'node:fs';

const worker=fs.readFileSync('src/worker.js','utf8');
const start=worker.indexOf('async function seedInventory(env){');
const end=worker.indexOf('async function ',start+25);
assert.ok(start>=0&&end>start,'Deve preservar o bootstrap de estoque');
const source=worker.slice(start,end).trim();
const keys=[...source.matchAll(/completedInventoryMigrations\.has\('([^']+)'\)/g)].map(m=>m[1]);
assert.equal(keys.length,29,'Preserve all 29 inventory migration markers');
assert.ok(keys.includes('catalog-price-v29-designer-invictus-59090-20261213'),'Invictus price migration marker required');
assert.ok(keys.includes('catalog-stock-v27-bareeq-al-dhahab-20261212'),'Bareeq Al Dhahab migration marker required');
assert.ok(keys.includes('catalog-stock-v28-hawas-black-20261212'),'Hawas Black migration marker required');
assert.ok(keys.includes('catalog-stock-v25-qaed-al-fursan-20261212'),'Qaed Al Fursan migration marker required');
assert.ok(keys.includes('catalog-stock-v26-watani-purple-20261212'),'Watani Purple migration marker required');
assert.ok(keys.includes('catalog-stock-v23-fakhar-black-20261212'),'Fakhar Black migration marker required');
assert.equal(new Set(keys).size,keys.length,'Sem marcadores repetidos');
assert.match(source,/SELECT key FROM inventory_meta/);
assert.doesNotMatch(source,/SELECT value FROM inventory_meta WHERE key=/,'Evitar 22 consultas serializadas');
assert.match(source,/ON CONFLICT\(product_id\) DO UPDATE SET stock=excluded\.stock/);
assert.match(source,/catalog-stock-v21-elite-sob-encomenda-20261014/);
assert.match(source,/catalog-cleanup-v3/);

const prepareCalls=[];let readCount=0;
const env={DB:{prepare(sql){prepareCalls.push(sql);return {
 async run(){return {meta:{changes:0}}},
 async all(){assert.equal(sql,'SELECT key FROM inventory_meta');readCount++;return {results:keys.map(key=>({key}))}}
}}}};
const seed=new Function('return ('+source+')')();
await seed(env);
assert.equal(readCount,1,'Uma leitura dos marcadores com todos eles existentes');
assert.equal(prepareCalls.length,2,'A criação da tabela e uma consulta de marcadores bastam');
assert.equal(prepareCalls[0].startsWith('CREATE TABLE IF NOT EXISTS inventory_meta'),true);
for(const [marker,id,cost] of [['catalog-stock-v23-fakhar-black-20261212','fakhar-black',180.25],['catalog-stock-v24-hawas-20261212','hawas',180.78],['catalog-stock-v25-qaed-al-fursan-20261212','qaed-al-fursan',157.32],['catalog-stock-v26-watani-purple-20261212','watani-purple',142.62],['catalog-stock-v27-bareeq-al-dhahab-20261212','bareeq-al-dhahab',145.5],['catalog-stock-v28-hawas-black-20261212','hawas-black',204.3]]) {
assert.ok(keys.includes(marker));
let batchCount=0, batches=[], reads=0;
const mock={DB:{prepare(sql){return {bind(...args){return {sql,args}},async run(){return {meta:{changes:0}}},async all(){assert.equal(sql,'SELECT key FROM inventory_meta');reads++;return {results:keys.filter(k=>k!==marker).map(key=>({key}))}}}},async batch(ops){batchCount++;batches.push(ops);return []}}};
await seed(mock);
assert.equal(reads,1);assert.equal(batchCount,1);assert.equal(batches[0].length,3);
assert.match(batches[0][0].sql,/INSERT INTO inventory/);assert.match(batches[0][0].sql,/ON CONFLICT\(product_id\) DO NOTHING/);assert.deepEqual(batches[0][0].args.slice(0,2),[id,100]);
assert.match(batches[0][1].sql,/INSERT INTO product_settings/);assert.match(batches[0][1].sql,/ON CONFLICT\(product_id\) DO NOTHING/);assert.deepEqual(batches[0][1].args.slice(0,2),[id,cost]);
assert.ok(batches[0][2].sql.includes(marker));
}
{
const marker='catalog-price-v29-designer-invictus-59090-20261213';let batchCount=0,batches=[],reads=0;
const mock={DB:{prepare(sql){return {bind(...args){return {sql,args}},async run(){return {meta:{changes:0}}},async all(){assert.equal(sql,'SELECT key FROM inventory_meta');reads++;return {results:keys.filter(k=>k!==marker).map(key=>({key}))}}}},async batch(ops){batchCount++;batches.push(ops);return []}}};
await seed(mock);
assert.equal(reads,1);assert.equal(batchCount,1);assert.equal(batches[0].length,2);
assert.match(batches[0][0].sql,/INSERT INTO product_settings/);assert.match(batches[0][0].sql,/price_override=excluded\.price_override/);assert.deepEqual(batches[0][0].args.slice(0,3),['designer-invictus',590.9,386.64]);
assert.ok(batches[0][1].sql.includes(marker));
}
console.log('VALENZA: 29 migrations preserved; one D1 read; Fakhar Black, Hawas, Qaed Al Fursan, Watani Purple, Bareeq Al Dhahab and Hawas Black and Invictus price migrations safe and idempotent.');
