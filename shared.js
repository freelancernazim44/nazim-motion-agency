'use strict';
window.Nazim = (() => {
 const clone = x => JSON.parse(JSON.stringify(x));
 const esc = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safe = value => {const s=String(value||'').trim();return /^(https?:\/\/|assets\/|data:image\/(?:png|jpeg|webp|gif);base64,)/i.test(s)&&!/[\u0000-\u001f]/.test(s)?s:''};
 const web = value => /^https?:\/\//i.test(String(value||''))?safe(value):'';
 const media = (value,alt='',cls='') => {
  const obj=typeof value==='string'?{src:value}:value||{},src=safe(obj.src);if(!src)return '<div class="empty-art '+esc(cls)+'">No image added</div>';
  const c=obj.crop;
  if(Array.isArray(c)&&c.length===6&&c.every(Number.isFinite)&&c[2]>0&&c[3]>0&&c[4]>0&&c[5]>0){
   const [x,y,w,h,W,H]=c;return '<div class="art crop '+esc(cls)+'" role="img" aria-label="'+esc(alt)+'" style="aspect-ratio:'+w+'/'+h+'"><img alt="" loading="lazy" src="'+esc(src)+'" style="width:'+(W/w*100)+'%;max-width:none;height:auto;left:'+(-x/w*100)+'%;top:'+(-y/h*100)+'%"></div>';
  }return '<div class="art '+esc(cls)+'"><img loading="lazy" src="'+esc(src)+'" alt="'+esc(alt)+'"></div>';
 };
 const db=()=>new Promise((resolve,reject)=>{const r=indexedDB.open('NazimAgencyContentV2',1);r.onupgradeneeded=()=>r.result.createObjectStore('draft');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 const readDraft=async()=>{const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('draft','readonly'),r=t.objectStore('draft').get('content');r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);t.oncomplete=()=>d.close()})};
 const writeDraft=async(v)=>{const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('draft','readwrite');if(v===null)t.objectStore('draft').delete('content');else t.objectStore('draft').put(v,'content');t.oncomplete=()=>{d.close();resolve()};t.onerror=()=>{d.close();reject(t.error)};t.onabort=()=>{d.close();reject(t.error)}})};
 const parse=s=>{const str=s.trim().replace(/^\s*\/\/[^\n]*\n/,'').replace(/^window\.SITE_CONTENT\s*=\s*/,'').replace(/;\s*$/,'');const v=JSON.parse(str);if(!v||!v.profile||!Array.isArray(v.services)||!Array.isArray(v.stock)||!Array.isArray(v.videos)||!v.copy||!Array.isArray(v.skills)||!Array.isArray(v.workflow)||!Array.isArray(v.tools)||!Array.isArray(v.benefits)||!Array.isArray(v.reviews)||!Array.isArray(v.social)||!Array.isArray(v.profileLinks))throw Error('Invalid or incompatible content file');return v};
 return {clone,esc,safe,web,media,readDraft,writeDraft,parse};
})();
