const test=require('node:test');
const assert=require('node:assert/strict');
const Cad=require('./cad.js');
const segment=(L,D,d=0)=>({L:L/1000,D:D/1000,d:d/1000});
const cases={
  solid:[segment(500,50)],
  tube:[segment(240,70,30)],
  stepped:[segment(55,65,20),segment(215,85,10),segment(45,40,30)],
  blind:[segment(45,40,15),segment(60,40),segment(55,40,15)],
  multi:[segment(120,30),segment(210,55,10),segment(80,34)]
};
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
for(const [name,segments] of Object.entries(cases)){
  test('CAD closed oriented mesh, units and volume • '+name,()=>{
    const p={segments}, text=Cad.stl(p);
    assert.ok(text.startsWith('solid Shaft_mm')&&text.endsWith('endsolid Shaft_mm\n'));
    const edges=new Map(), X=[],Y=[];
    let volume=0;
    const faces=text.split('  facet normal ').slice(1);
    assert.ok(faces.length>100);
    for(const face of faces){
      const n=face.split('\n')[0].split(' ').map(Number);
      const pts=Array.from(face.matchAll(/vertex (.*)/g),m=>m[1].split(' ').map(Number));
      assert.equal(pts.length,3);
      const [a,b,c]=pts;
      assert.ok(dot(n,cross(b.map((x,i)=>x-a[i]),c.map((x,i)=>x-a[i])))>0);
      volume+=dot(a,cross(b,c))/6;
      pts.forEach((point,i)=>{
        const left=point.join(','),right=pts[(i+1)%3].join(',');
        const key=[left,right].sort().join('|');
        const signs=edges.get(key)||[];
        signs.push(left<right?1:-1);edges.set(key,signs);
        X.push(point[0]);Y.push(point[1]);
      });
    }
    for(const signs of edges.values())assert.ok(signs.length===2&&signs[0]+signs[1]===0);
    const exact=segments.reduce((s,{L,D,d})=>s+Math.PI*1e9*L*(D*D-d*d)/4,0);
    assert.ok(Math.abs(volume/exact-1)<.00041);
    assert.equal(Math.min(...X),0);
    assert.ok(Math.abs(Math.max(...X)-segments.reduce((s,t)=>s+t.L*1000,0))<1e-8);
    assert.equal(Math.max(...Y),Math.max(...segments.map(s=>s.D*500)));
    const d=Cad.dxf(p).trim().split('\r\n');
    assert.equal(d.length%2,0);assert.ok(d.includes('LINE'));assert.equal(d.at(-1),'EOF');
    assert.equal(d[d.indexOf('$INSUNITS')+2],'4');
    const drawing=Cad.svg(p);assert.ok(drawing.includes('L = '+Math.max(...X)));
    assert.ok(!/undefined|NaN|Infinity|<script/.test(drawing));
    const rows=JSON.parse(Cad.macro(p).match(/rows = (.*)/)[1]);
    assert.deepEqual(rows,segments.map(s=>[s.L*1000,s.D*1000,s.d*1000].map(Math.round)));
  });
}
test('CAD refuses invalid and disconnected sections',()=>{
  for(const segments of [[],[segment(20,5,5)],[segment(20,5,6)],[segment(20,50,20),segment(30,20,10)],[segment(-1,30)],[segment(Infinity,40)]])
    for(const method of ['svg','dxf','macro','stl'])assert.throws(()=>Cad[method]({segments}));
});
