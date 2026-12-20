import QRCode from 'qrcode'
import {mkdir,readFile} from 'node:fs/promises'
const catalog=JSON.parse((await readFile('site/catalog.js','utf8')).trim().replace(/^const catalog=/,'').replace(/;$/,''))
await mkdir('site/qr',{recursive:true})
for(const id of ['gallery',...catalog.flatMap(d=>d.v.map((_,i)=>'art-'+d.n+'-'+i))]){
 const url='https://odd-stitches.xiaosang.cc/'+(id==='gallery'?'':'#'+id)
 await QRCode.toFile('site/qr/'+id+'.png',url,{scale:6,margin:4,version:4,errorCorrectionLevel:'M'})
}
