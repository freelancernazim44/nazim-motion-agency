'use strict';
window.Nazim = (() => {
 const clone = x => JSON.parse(JSON.stringify(x));
 const esc = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const draftURLs=new Map(),draftBlobs=new Map();
 const validAsset=p=>typeof p==='string'&&/^assets\/[A-Za-z0-9_./%-]+$/.test(p)&&!p.split('/').some(v=>v==='..'||v==='.'||v==='')&&!/%(?:2e|2f|5c)/i.test(p);
 const setDraftFiles=files=>{files=files||{};for(const [k,u] of draftURLs)if(files[k]!==draftBlobs.get(k)){URL.revokeObjectURL(u);draftURLs.delete(k);draftBlobs.delete(k)}for(const [k,v] of Object.entries(files))if(validAsset(k)&&v instanceof Blob&&!draftURLs.has(k)){draftURLs.set(k,URL.createObjectURL(v));draftBlobs.set(k,v)}};
 const assetURL=p=>draftURLs.get(p)||p;
 const safe = value => {const s=String(value||'').trim();return /^(https?:\/\/|assets\/|data:image\/(?:png|jpeg|webp|gif);base64,)/i.test(s)&&!/[\u0000-\u001f]/.test(s)?assetURL(s):''};
 const web = value => /^https?:\/\//i.test(String(value||''))?safe(value):'';
 const media = (value,alt='',cls='') => {
  const obj=typeof value==='string'?{src:value}:value||{},src=safe(obj.src);if(!src)return '<div class="empty-art '+esc(cls)+'">No image added</div>';
  const c=obj.crop;
  if(Array.isArray(c)&&c.length===6&&c.every(Number.isFinite)&&c[2]>0&&c[3]>0&&c[4]>0&&c[5]>0){
   const [x,y,w,h,W,H]=c;return '<div class="art crop '+esc(cls)+'" role="img" aria-label="'+esc(alt)+'" style="aspect-ratio:'+w+'/'+h+'"><img alt="" loading="lazy" src="'+esc(src)+'" style="width:'+(W/w*100)+'%;max-width:none;height:auto;left:'+(-x/w*100)+'%;top:'+(-y/h*100)+'%"></div>';
  }return '<div class="art '+esc(cls)+'"><img loading="lazy" src="'+esc(src)+'" alt="'+esc(alt)+'"></div>';
 };
 const db=()=>new Promise((resolve,reject)=>{const r=indexedDB.open('NazimAgencyContentV2',1);r.onupgradeneeded=()=>r.result.createObjectStore('draft');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 const readLegacyDraft=async()=>{const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('draft','readonly'),r=t.objectStore('draft').get('content');r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);t.oncomplete=()=>d.close()})};
 const writeLegacyDraft=async(v)=>{const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('draft','readwrite');if(v===null)t.objectStore('draft').delete('content');else t.objectStore('draft').put(v,'content');t.oncomplete=()=>{d.close();resolve()};t.onerror=()=>{d.close();reject(t.error)};t.onabort=()=>{d.close();reject(t.error)}})};
 const parse=s=>{const str=s.trim().replace(/^\s*\/\/[^\n]*\n/,'').replace(/^window\.SITE_CONTENT\s*=\s*/,'').replace(/;\s*$/,'');const v=JSON.parse(str);if(!v||!v.profile||!Array.isArray(v.services)||!Array.isArray(v.stock)||!Array.isArray(v.videos)||!v.copy||!Array.isArray(v.skills)||!Array.isArray(v.workflow)||!Array.isArray(v.tools)||!Array.isArray(v.benefits)||!Array.isArray(v.reviews)||!Array.isArray(v.social)||!Array.isArray(v.profileLinks))throw Error('Invalid or incompatible content file');return v};
 const fingerprint=o=>{const s=JSON.stringify(o);let h=2166136261;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),16777619)}return (h>>>0).toString(16)+':'+s.length};
 const workspaceDB=()=>new Promise((resolve,reject)=>{const r=indexedDB.open('NazimAgencyWorkspaceV3',1);r.onupgradeneeded=()=>r.result.createObjectStore('workspace');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 const readWorkspace=async()=>{const d=await workspaceDB();return new Promise((resolve,reject)=>{const t=d.transaction('workspace','readonly'),r=t.objectStore('workspace').get('current');r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);t.oncomplete=()=>d.close()})};
 const writeWorkspace=async(value,expected)=>{const d=await workspaceDB();return new Promise((resolve,reject)=>{const t=d.transaction('workspace','readwrite'),st=t.objectStore('workspace'),r=st.get('current');let conflict=false;const rev=(crypto.randomUUID?.()||Date.now()+'-'+Math.random());r.onsuccess=()=>{if((r.result?.rev||null)!==expected){conflict=true;t.abort();return}st.put({...value,rev},'current')};t.oncomplete=()=>{d.close();resolve(rev)};t.onabort=()=>{d.close();reject(Error(conflict?'Another editor tab saved a newer draft. Close duplicate tabs and reload; your current edits can still be exported.':'Draft storage failed or is full. Export ZIP now.'))};t.onerror=()=>{}})};
 const readDraft=async()=>{const r=await readWorkspace();if(!r||r.base!==fingerprint(SITE_CONTENT))return null;setDraftFiles(r.files);return r.content};
 const collectAssets=(obj,out=new Set())=>{if(typeof obj==='string'&&validAsset(obj))out.add(obj);else if(obj&&typeof obj==='object')for(const v of Object.values(obj))collectAssets(v,out);return out};
 return {clone,esc,safe,web,media,readDraft,readLegacyDraft,parse,validAsset,assetURL,setDraftFiles,fingerprint,readWorkspace,writeWorkspace,collectAssets};
})();
