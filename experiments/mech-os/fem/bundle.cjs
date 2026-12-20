const fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const legacy=fs.existsSync(path.join(__dirname,'../src/advanced.js'))?'../src/advanced.js':'base/src/advanced.js';
const code=[legacy,'project.js','beam.js','strength.js','rotor.js','cad.js','solid.js','studio.js'].map(read).join('\n;\n');
fs.writeFileSync(path.join(__dirname,legacy.startsWith('base')?'studio.html':'../studio.html'),read('studio.tpl').replace('/*modules*/',()=>code));