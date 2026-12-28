'use strict';
/* Dependency-free ZIP STORE writer/reader. Assets remain binary files, not base64 in content.js. */
window.NazimPackage=(()=>{
 const enc=new TextEncoder(),dec=new TextDecoder();
 const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
 async function crc(blob){let c=0xffffffff;for(let i=0;i<blob.size;i+=4*1024*1024){const bytes=new Uint8Array(await blob.slice(i,i+4*1024*1024).arrayBuffer());for(const b of bytes)c=table[(c^b)&255]^(c>>>8)}return (c^0xffffffff)>>>0}
 const header=n=>{const bytes=new Uint8Array(n),v=new DataView(bytes.buffer);return {bytes,u16:(i,x)=>v.setUint16(i,x,true),u32:(i,x)=>v.setUint32(i,x,true)}};
 async function makeZip(entries,status=()=>{}){
  const parts=[],central=[];let offset=0,centralSize=0,i=0;
  for(const [path,blob] of entries){status('Packing '+(++i)+' / '+entries.size+': '+path);const name=enc.encode(path),sum=await crc(blob);if(offset+blob.size+name.length+30>0xffffffff||entries.size>65535)throw Error('ZIP exceeds 4 GB; export smaller packages or use hosted video URLs');
   const h=header(30);h.u32(0,0x04034b50);h.u16(4,20);h.u16(6,0x800);h.u16(12,33);h.u32(14,sum);h.u32(18,blob.size);h.u32(22,blob.size);h.u16(26,name.length);
   const c=header(46);c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u16(14,33);c.u32(16,sum);c.u32(20,blob.size);c.u32(24,blob.size);c.u16(28,name.length);c.u32(42,offset);
   parts.push(h.bytes,name,blob);central.push(c.bytes,name);centralSize+=46+name.length;offset+=30+name.length+blob.size;
  }
  if(offset+centralSize+22>0xffffffff)throw Error('ZIP exceeds 4 GB');
  const end=header(22);end.u32(0,0x06054b50);end.u16(8,entries.size);end.u16(10,entries.size);end.u32(12,centralSize);end.u32(16,offset);
  return new Blob([...parts,...central,end.bytes],{type:'application/zip'});
 }
 const mime=p=>({'png':'image/png','jpg':'image/jpeg','jpeg':'image/jpeg','webp':'image/webp','gif':'image/gif','mp4':'video/mp4','webm':'video/webm','ogg':'video/ogg'})[p.split('.').pop().toLowerCase()]||'application/octet-stream';
 async function fetchFile(path){const res=await fetch(path,{cache:'no-store'});if(!res.ok)throw Error('Missing file: '+path);const blob=await res.blob();if(blob.type.includes('text/html')&&!path.endsWith('.html'))throw Error('Invalid asset: '+path);return blob}
 async function exportSite(content,local,status){
  const snapshot=Nazim.clone(content),files=new Map(),extra={...local};
  // Legacy embeds are converted to independent assets during export.
  async function convert(obj){if(!obj||typeof obj!=='object')return;for(const [key,v] of Object.entries(obj)){if(typeof v==='string'&&/^data:(image\/(png|jpeg|webp|gif)|video\/(mp4|webm));base64,/i.test(v)){const blob=await (await fetch(v)).blob(),ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm'})[blob.type];const path='assets/uploads/legacy-'+crypto.randomUUID()+'.'+ext;extra[path]=blob;obj[key]=path}else if(v&&typeof v==='object')await convert(v)}}
  await convert(snapshot);
  const manifest=await (await fetch('assets-manifest.json',{cache:'no-store'})).json();
  const requiredAssets=Nazim.collectAssets(snapshot);
  const optionalDocs=new Set(['README.md','START-HERE-BANGLA.txt']);
  for(const p of new Set([...manifest.files,...requiredAssets])){
   if(p==='content.js')continue;
   status('Collecting '+p+'…');
   try{files.set(p,extra[p]||await fetchFile(p))}
   catch(err){
    // Hosting platforms may not publish repository documentation or deployment config.
    if(optionalDocs.has(p)&&!requiredAssets.has(p))continue;
    if(p==='vercel.json'){files.set(p,new Blob([JSON.stringify({framework:null,buildCommand:null,outputDirectory:'.'},null,2)+'\n'],{type:'application/json'}));continue}
    throw err;
   }
  }
  // Keep the exported manifest consistent with the actual archive.
  files.set('assets-manifest.json',new Blob([JSON.stringify({...manifest,files:[...files.keys()]},null,2)+'\n'],{type:'application/json'}));
  files.set('content.js',new Blob(['window.SITE_CONTENT = '+JSON.stringify(snapshot,null,2)+';\n'],{type:'application/javascript'}));
  return makeZip(files,status);
 }
 async function importSite(zip){
  let pos=0,content=null,files={},n=0;
  while(pos+30<=zip.size){const head=new DataView(await zip.slice(pos,pos+30).arrayBuffer());if(head.getUint32(0,true)!==0x04034b50)break;
   if(++n>10000)throw Error('Too many files');
   const flags=head.getUint16(6,true),method=head.getUint16(8,true),size=head.getUint32(18,true),plain=head.getUint32(22,true),nameLen=head.getUint16(26,true),extraLen=head.getUint16(28,true);
   if(method!==0||(flags&9)||size!==plain)throw Error('Use a ZIP exported directly by Content Studio (uncompressed)');
   const start=pos+30+nameLen+extraLen;const name=dec.decode(await zip.slice(pos+30,pos+30+nameLen).arrayBuffer());if(start+size>zip.size)throw Error('Incomplete ZIP');
   const blob=zip.slice(start,start+size,mime(name));if(name==='content.js'){if(await crc(blob)!==head.getUint32(14,true))throw Error('Corrupted content file');content=Nazim.parse(await blob.text())}else if(Nazim.validAsset(name)){if(await crc(blob)!==head.getUint32(14,true))throw Error('Corrupted asset: '+name);files[name]=blob}
   pos=start+size;
  }
  if(!content)throw Error('No content.js at ZIP root');
  for(const path of Nazim.collectAssets(content))if(!files[path])throw Error('Backup is missing '+path);
  return {content,files};
 }
 return {makeZip,importSite,exportSite};
})();
