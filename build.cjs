const fs=require('fs'),path=require('path');
const out=path.join(__dirname,'dist');fs.mkdirSync(out,{recursive:true});
for(const name of fs.readdirSync(__dirname)){if(/\.(?:js|css|html)$/.test(name))fs.copyFileSync(path.join(__dirname,name),path.join(out,name));}
fs.cpSync(path.join(__dirname,'assets'),path.join(out,'assets'),{recursive:true,filter:src=>!src.split(path.sep).includes('new-photos')});
console.log('Build ready: dist/ (used assets only).');
