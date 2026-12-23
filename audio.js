function edit(x,r){
 let n=0,start=0,count=0,peak=0
 const step=Math.round(r*.02)
 for(let i=0;i<x.length;i+=step){
  let end=Math.min(i+step,x.length), power=0
  for(let j=i;j<end;j++) power+=x[j]**2
  if(power/(end-i)<.00001 && end<x.length) continue
  let a=start,b=i
  if(b-a>r){
   a+=Math.round(.2*r)
   b-=Math.round(.2*r)
   count++
  }else a=b
  for(let j=start;j<end;j++){
   if(j>=a && j<b)continue
   let v=x[j]
   if(a<b)v*=Math.min(1,Math.abs(j-(j<a?a:b))/(r*.005))
   peak=Math.max(peak,Math.abs(v))
   x[n++]=v
  }
  start=end
 }
 if(peak<.0032)throw Error()
 let buf=new ArrayBuffer(44+n*2),d=new DataView(buf)
 for(let [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])
  for(let c of s)d.setUint8(i++,c.charCodeAt(0))
 for(let [i,v] of [[4,36+n*2],[16,16],[24,r],[28,r*2],[40,n*2]])d.setUint32(i,v,true)
 for(let [i,v] of [[20,1],[22,1],[32,2],[34,16]])d.setUint16(i,v,true)
 for(let i=0;i<n;i++)d.setInt16(44+i*2,Math.round(x[i]*29204/peak),true)
 return {buf,count,saved:(x.length-n)/r}
}
if(typeof document!=='undefined'){
 const el=id=>document.getElementById(id)
 let url
 el('run').onclick=async function(){
  this.disabled=true
  el('result').hidden=true
  if(url) URL.revokeObjectURL(url)
  el('msg').textContent='Procesando…'
  try{
   let f=el('file').files[0]
   if(!f || f.size>15000000)throw Error()
   let audio=await new OfflineAudioContext(1,1,44100).decodeAudioData(await f.arrayBuffer())
   let x=new Float32Array(audio.length)
   for(let c=0;c<audio.numberOfChannels;c++){
    let y=audio.getChannelData(c)
    for(let i=0;i<x.length;i++)x[i]+=y[i]/audio.numberOfChannels
   }
   let {buf,count,saved}=edit(x,audio.sampleRate)
   url=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
   el('play').src=el('save').href=url
   el('msg').textContent=count+' pausas acortadas · '+saved.toFixed(1)+' s recuperados'
   el('result').hidden=false
  }catch{el('msg').textContent='Selecciona un WAV o MP3 de voz audible de hasta 15 MB compatible con tu navegador.'}
  finally{this.disabled=false}
 }
}
