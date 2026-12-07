const fs=require('node:fs');
const path=require('node:path');
const esbuild=require('esbuild');
const base=path.join(__dirname,'src','landscape');
const files=require('./src/scene-files.json');
const modules=files.map(name=>fs.readFileSync(path.join(base,name),'utf8').replace('KITA_BUILDING_DATA',()=>fs.readFileSync(path.join(base,'kita-buildings.json'),'utf8')));
const imports=[],bodies=[];
for(const block of modules){
  const body=[];
  for(const line of block.split('\n')){
    if(line.startsWith('import '))imports.push(line);
    else body.push(line);
  }
  bodies.push(body.join('\n'));
}
const yieldFrame='\nawait new Promise(resolve=>setTimeout(resolve,0));\n';
const code=imports.join('\n')+'\n(async()=>{\n'+bodies.join(yieldFrame)+'\n})().catch(error=>{console.error(error);window.rideHost.failure();});';
esbuild.buildSync({stdin:{contents:code,resolveDir:__dirname},bundle:true,minify:true,target:'es2021',format:'iife',legalComments:'inline',outfile:path.join(__dirname,'scene.js')});
esbuild.buildSync({entryPoints:[path.join(__dirname,'src/drive/phone-app.js')],bundle:true,minify:true,target:'es2020',format:'iife',outfile:path.join(__dirname,'drive/app.js')});
