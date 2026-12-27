const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
class Elem{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.events={};this._text='';this._html='';this.hidden=false;this.value='';this.className='';this.classList={toggle(){},remove(){}};this.open=false;if(tag==='textarea')Object.defineProperty(this,'type',{get:()=> 'textarea'})}
 set textContent(v){this._text=v;this.children=[]}get textContent(){return this._text}
 set innerHTML(v){this._html=v}get innerHTML(){return this._html}
 append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}
 setAttribute(k,v){this.attributes[k]=v}getAttribute(k){return this.attributes[k]}
 addEventListener(k,v){this.events[k]=v}querySelector(q){return this._sub??=new Elem('button')}
 showModal(){this.open=true}close(){this.open=false}scrollIntoView(){}remove(){}click(){this.events.click?.({target:this})}
 all(tag){return this.children.flatMap(c=>c instanceof Elem?[...(c.tagName===tag?[c]:[]),...c.all(tag)]:[])}
}
const ids={};const get=id=>ids[id]??=new Elem();const doc={createElement:t=>new Elem(t),querySelector:get,body:new Elem('body'),events:{},addEventListener(k,v){this.events[k]=v}};
const ctx={document:doc,location:{search:''},URL,URLSearchParams,Date,console,Set,Array,JSON,FormData:class{get(k){return {'name':'Test','email':'test@example.com','service':'Facebook Ads','requirements':'Example','channel':'whatsapp'}[k]}},encodeURIComponent,Blob,confirm:()=>true,setTimeout:()=>1,clearTimeout(){},open:(url)=>{ctx.opened=url;return {location:{},close(){}}}};
ctx.window=ctx;vm.createContext(ctx);
(async()=>{
 vm.runInContext(read('content.js'),ctx);vm.runInContext(read('shared.js'),ctx);
 const real=ctx.Nazim;let saved=null;ctx.Nazim={...real,readDraft:async()=>saved,writeDraft:async v=>{saved=v}};
 const d=ctx.SITE_CONTENT;
 assert.equal(d.services.length,6);assert(d.services.every(s=>s.proof.length===5));assert.equal(d.stock.length,4);
 let mediaCount=0;function walk(v){if(v&&typeof v==='object'){if(v.src&&v.src.startsWith('assets/')){assert(fs.existsSync(path.join(root,v.src)),v.src);mediaCount++}for(const k of Object.values(v))walk(k)}}walk(d);
 assert(fs.existsSync(path.join(root,d.videos[0].url)));
 assert.equal(real.safe('javascript:alert(1)'),'');assert.equal(real.web('data:image/png;base64,AA'),'');
 assert.deepEqual(JSON.parse(JSON.stringify(real.parse(read('content.js')))),JSON.parse(JSON.stringify(d)));
 await vm.runInContext(read('app.js'),ctx);
 const html=get('#site').innerHTML;
 assert.equal((html.match(/<section /g)||[]).length,11);assert(get('#footer').innerHTML.includes('Privacy Policy'));
 assert.equal((get('#proof').innerHTML.match(/data-proof=/g)||[]).length,5);assert(get('#gallery-title').innerHTML.includes('Facebook Ads'));assert(get('#video-main').innerHTML.includes('<video'));
 const click=doc.events.click;const el=(selector,dataset)=>({closest:s=>s===selector?{dataset,matches:()=>true}:null});
 click({target:el('[data-service]',{service:'1'})});assert(get('#gallery-title').innerHTML.includes('Instagram Ads'));assert.equal((get('#proof').innerHTML.match(/data-proof=/g)||[]).length,5);
 click({target:el('[data-proof]',{proof:'0'})});assert(get('#lightbox').open);get('#lightbox').querySelector('.close').click();assert(!get('#lightbox').open);
 click({target:el('[data-video]',{video:'2'})});assert(get('#video-main').innerHTML.includes('Brand Motion'));assert(get('#video-main').innerHTML.includes('Video not added'));
 get('#review-next').click();assert.equal(get('#review-position').textContent,'2 / 3');
 get('#inquiry-form').events.submit({preventDefault(){},target:{}});assert(ctx.opened.includes('wa.me/8801605810741'));assert(ctx.opened.includes('Facebook%20Ads'));
 console.log('Public DOM smoke test: 11 content sections + footer, all 6 categories, 30 proof slots, service filters, preview modal, video, reviews and inquiry handoff passed; '+mediaCount+' image references verified.');
 await vm.runInContext(read('editor.js'),ctx);
 const nav=get('#editor-nav'),panel=get('#editor-panel');assert.equal(nav.children.length,10);assert(panel.all('INPUT').length>0);
 for(let i=0;i<10;i++){nav.children[i].click();assert(panel.children.length>1,'editor group '+i);}
 nav.children[2].click();assert(panel.all('SELECT').length===1);assert(panel.all('TEXTAREA').length>=6);
 const add=panel.all('BUTTON').find(b=>b.textContent==='+ Add new');assert(add);add.click();assert(panel.all('TEXTAREA').length>=7);
 nav.children[0].click();const first=panel.all('INPUT')[0];first.value='Test Brand';first.events.input();get('#save').click();await new Promise(r=>setImmediate(r));assert.equal(saved.profile.brand,'Test Brand');assert.equal(saved.services[0].proof.length,6);assert.equal(ctx.Nazim.parse(JSON.stringify(saved)).profile.brand,'Test Brand');
 console.log('Editor DOM smoke test: all 10 groups, readonly textarea.type, service selector, add 6th proof, edit and local save passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
