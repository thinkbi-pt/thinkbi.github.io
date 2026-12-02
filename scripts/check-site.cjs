
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const pages=fs.readdirSync(root).filter(f=>f.endsWith('.html'));
const html=new Map(pages.map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
const ids=new Map([...html].map(([f,h])=>[f,[...h.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])]));
const voids=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
for(const [file,source] of html){
 assert.equal((source.match(/<h1\b/g)||[]).length,1,file+': one h1');
 assert.equal(ids.get(file).length,new Set(ids.get(file)).size,file+': duplicate ids');
 assert.match(source,/<meta name="description" content="[^"]+"/,file+': description');
 const stack=[],clean=source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
 for(const m of clean.matchAll(/<(\/?)([a-z][a-z0-9:-]*)\b[^>]*>/gi)){
  const closing=m[1],tag=m[2].toLowerCase();
  if(voids.has(tag)||m[0].endsWith('/>'))continue;
  if(closing)assert.equal(stack.pop(),tag,file+': tag nesting near '+m[0]);
  else stack.push(tag);
 }
 assert.deepEqual(stack,[],file+': unclosed tags');
 for(const m of source.matchAll(/\b(?:src|href)="([^"]+)"/g)){
  if(/^(?:https?:|mailto:|tel:|data:)/.test(m[1]))continue;
  const [url,hash]=m[1].split('#'),target=decodeURIComponent((url||file).split('?')[0]);
  assert.ok(fs.existsSync(path.join(root,target)),file+': missing '+target);
  if(hash&&html.has(target))assert.ok(ids.get(target).includes(hash),file+': missing anchor '+target+'#'+hash);
 }
 for(const m of source.matchAll(/\b(?:aria-controls|aria-labelledby)="([^"]+)"/g)){
  for(const id of m[1].split(' '))assert.ok(ids.get(file).includes(id),file+': missing aria reference '+id);
 }
}
for(const [pt,en] of [['index.html','index-en.html'],['diagnostico.html','diagnostic.html']]){
 assert.match(html.get(en),/<html lang="en"/);
 assert.ok(html.get(en).includes('href="'+pt+'" lang="pt"'));
 assert.ok(html.get(pt).includes('href="'+en+'" lang="en"'));
}
const app=fs.readFileSync(path.join(root,'assets/site.js'),'utf8');
for(const lang of ['pt-PT','en']) for(const requested of ['retail','distribution','industry','hotels','ai','invalid']){
 let handler,url='',opened='',status='',analyticsLoaded=false;
 const data={name:'Teste & revisão',company:'A+B #1',interest:lang==='en'?'AI & automation':'IA & automação',message:'Linha 1\nLinha 2: 50% & dados?'};
 const labels={retail:'ThinkBI Retail',distribution:'ThinkBI Distribution',industry:'ThinkBI Industry',hotels:lang==='en'?'ThinkBI Hotels':'ThinkBI Hotels',ai:lang==='en'?'AI chat, document OCR & automated controls':'Chat IA, OCR & controlos automáticos'};
 const interest={value:'',options:[{value:''},...Object.keys(labels).map(value=>({value}))],get selectedOptions(){return this.value?[{textContent:labels[this.value]}]:[];}};
 const form={addEventListener:(type,fn)=>{if(type==='submit')handler=fn;}};
 const doc={
  documentElement:{lang,classList:{replace(){}}},
  querySelector:s=>s==='#diagnostic-form'?form:s==='#contact-interest'?interest:null,
  querySelectorAll:()=>[],addEventListener(){},
  getElementById:()=>({set textContent(v){status=v;}}),
  createElement:()=>({}),head:{appendChild(){analyticsLoaded=true;}}
 };
 const win={location:{hostname:'127.0.0.1',search:'?sector='+requested,set href(v){url=v;}},matchMedia:()=>({addEventListener(){}}),open:(v)=>{opened=v;}};
 vm.runInNewContext(app,{document:doc,window:win,URLSearchParams,FormData:class{get(k){return data[k];}}});
 assert.equal(analyticsLoaded,false,'no local analytics');
 assert.equal(interest.value,labels[requested]?requested:'','known sector preselection only');
 handler({preventDefault(){},submitter:{value:'email'}});
 assert.ok(url.startsWith('mailto:geral@thinkbi.pt?'));
 const mail=new URL(url);assert.ok(mail.searchParams.get('body').includes(data.name));assert.ok(mail.searchParams.get('body').includes(data.message));
 assert.equal(opened,'','email flow must not open WhatsApp');
 assert.ok(mail.searchParams.get('subject').includes(lang==='en'?'Demo':'demonstração'));
 assert.ok(mail.searchParams.get('body').includes(labels[requested]||data.interest),'message includes the readable interest');
 handler({preventDefault(){},submitter:{value:'whatsapp'}});
 const wa=new URL(opened);assert.equal(wa.hostname,'wa.me');assert.equal(wa.pathname,'/351965562200');assert.ok(wa.searchParams.get('text').includes(data.message));assert.ok(status.length>0);
}
console.log('PASS: '+pages.length+' pages, HTML nesting, unique IDs, local links/assets, language switches, ARIA references sector preselection and both contact channels in PT/EN.');
