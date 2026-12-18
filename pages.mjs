import {readFileSync,writeFileSync,cpSync,readdirSync} from 'node:fs'
import {randomBytes,createCipheriv} from 'node:crypto'
import {join} from 'node:path'
const out=process.argv[2]
const secret=Buffer.from(readFileSync('data/invite','utf8').trim(),'hex')
const files=readdirSync('data').filter(name=>name.endsWith('.mp3'))
if(files.length!==9) throw Error('Expected five songs and four effects')
cpSync('public',out,{recursive:true})
for(const file of files){
  const iv=randomBytes(12)
  const cipher=createCipheriv('aes-256-gcm',secret,iv)
  const body=cipher.update(readFileSync(join('data',file)))
  writeFileSync(join(out,file+'.bin'),Buffer.concat([iv,body,cipher.final(),cipher.getAuthTag()]))
}
writeFileSync(join(out,'config.js'),readFileSync('public/config.js','utf8')+'\nwindow.pagesMusic='+JSON.stringify(files)+'\n')
writeFileSync(join(out,'.nojekyll'),'')
