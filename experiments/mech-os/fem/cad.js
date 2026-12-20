// Nominal, axisymmetric, coaxial geometry. Input metres. All exports in mm.
(function(root) {
  'use strict';
  const mm = x => +(1000*x).toFixed(9);
  const fmt = x => +x.toFixed(6);
  function geometry(p) {
    if (!Array.isArray(p.segments) || !p.segments.length || p.segments.length>500)
      throw Error('Expected 1–500 shaft segments');
    let L=0, R=0, prev;
    const outer=[], inner=[];
    const parts=p.segments.map(({L:length,D,d=0})=>{
      if(![length,D,d].every(Number.isFinite)||length<1e-8||d<0||(d>0&&d<1e-8)||D-d<1e-8||Math.max(D,length)>1e4)
        throw Error('Invalid CAD dimensions');
      const a=L, b=+(L+mm(length)).toFixed(9), r=mm(D)/2, h=mm(d)/2;
      if(prev && Math.min(prev.r,r)-Math.max(prev.h,h)<1e-6) throw Error('Disconnected shaft segments');
      outer.push([a,r],[b,r]); inner.push([a,h],[b,h]);
      R=Math.max(R,r); L=b;
      return prev={a,b,r,h};
    });
    const path=outer.concat(inner.reverse());
    const edges=path.map((s,i)=>[s,path[(i+1)%path.length]]).filter(([[x,y],[u,v]])=>(x!==u||y!==v)&&(y||v));
    return {L,R,parts,path,edges};
  }

  // Sweep each exposed profile edge; a radius of zero produces a fan.
  function faces(g,n,emit,cut=false) {
    const ring=Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n)]);
    const at=([x,r],j)=>[x,r*ring[j%n][0],r*ring[j%n][1]];
    for(const [a,b] of g.edges) {
      for(let j=0;j<(cut?n/2:n);j++) {
        const p=at(a,j), q=at(a,j+1), r=at(b,j+1), s=at(b,j);
        emit(a[1]===0?[p,r,s]:b[1]===0?[p,q,r]:[p,q,r,s],b[0]<a[0]?'bore':a[0]===b[0]?'end':'wall');
      }
    }
    if(cut) for(const {a,b,r,h} of g.parts) for(const m of [-1,1]) {
      const v=[[a,h*m,0],[a,r*m,0],[b,r*m,0],[b,h*m,0]];
      emit(m===1?v:v.reverse(),'cut');
    }
  }
  function normal([a,b,c]) {
    const [x,y,z]=b.map((v,i)=>v-a[i]), [u,v,w]=c.map((v,i)=>v-a[i]);
    const N=[y*w-z*v,z*u-x*w,x*v-y*u], len=Math.hypot(...N);
    if(!len) throw Error('Degenerate triangle');
    return N.map(t=>t/len);
  }
  function stl(p) {
    const lines=['solid Shaft_mm'];
    function triangle(...pts){
      lines.push('  facet normal '+normal(pts).join(' '),'    outer loop',...pts.map(a=>'      vertex '+a.join(' ')),'    endloop','  endfacet');
    }
    faces(geometry(p),128,([a,b,c,d])=>{triangle(a,b,c); if(d)triangle(a,c,d)});
    return lines.concat('endsolid Shaft_mm','').join('\n');
  }

  // Longitudinal section in model space; preserve the actual bore and shoulders.
  function dxf(p){
    const g=geometry(p);
    const lines=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,4,0,'ENDSEC',0,'SECTION',2,'ENTITIES'];
    let id=256;
    function line(layer,x,y,u,v){
      lines.push(0,'LINE',5,(id++).toString(16).toUpperCase(),100,'AcDbEntity',8,layer,100,'AcDbLine',10,x,20,y,30,0,11,u,21,v,31,0);
    }
    for(const [[x,y],[u,v]] of g.edges) for (const k of [-1,1]) line('SECTION',x,k*y,u,k*v);
    line('AXIS',-0.04*g.L,0,1.04*g.L,0);
    return lines.concat(0,'ENDSEC',0,'EOF','').join('\r\n');
  }

  function macro(p){
    const {parts}=geometry(p);
    return `# MECH.OS • nominal stepped shaft; edit rows in millimetres (length, OD, ID)
import FreeCAD as App, Part, math
from PySide import QtGui
rows = ${JSON.stringify(parts.map(({a,b,r,h})=>[+(b-a).toFixed(9),r*2,h*2]))}
axis = App.Vector(1,0,0)
x, expected, result = 0.0, 0.0, None
for L, D, d in rows:
    if not (L > 0 and D > d >= 0):
        raise ValueError('Invalid dimensions')
    origin = App.Vector(x,0,0)
    part = Part.makeCylinder(D/2, L, origin, axis)
    if d:
        part = part.cut(Part.makeCylinder(d/2, L, origin, axis))
    result = part if result is None else result.fuse(part)
    expected += math.pi * L * (D**2-d**2)/4
    x += L
result = result.removeSplitter()
if not result.isValid() or len(result.Solids) != 1 or abs(result.Volume-expected)>1e-7*expected:
    raise ValueError('Solid or volume check failed')
doc = App.newDocument('Shaft')
feature = doc.addObject('Part::Feature','Shaft')
feature.Shape = result
doc.recompute()
if App.GuiUp:
    import FreeCADGui as Gui
    Gui.activeDocument().activeView().viewAxonometric()
    Gui.activeDocument().activeView().fitAll()
    name = QtGui.QFileDialog.getSaveFileName(None, 'Export STEP', 'shaft.step', 'STEP (*.step *.stp)')
    if isinstance(name,tuple):
        name = name[0]
    if name:
        result.exportStep(name)
        check = Part.read(name)
        if not check.isValid() or len(check.Solids)!=1 or abs(check.Volume-expected)>1e-6*expected:
            raise ValueError('STEP read-back check failed')
`;
  }

  function svg(p) {
    const {L,R,parts,path,edges}=geometry(p);
    const k=Math.min(810/L,125/R), left=(880-L*k)/2, y=226;
    const h=452+26*parts.length;
    const out=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 ${h}" role="img" aria-label="Shaft section and left end in millimetres" fill="#142f43" font-family="Arial,sans-serif" font-size="16">
    <defs><pattern id="shaftHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="8" fill="#ebf4f6"/><path d="M0 0V8" stroke="#92b5bd" stroke-width="2"/></pattern></defs>
    <rect width="1100" height="${h}" fill="#fff"/><rect x="12" y="12" width="1076" height="${h-24}" fill="none" stroke="#456272"/>
    <text x="34" y="44" font-weight="bold">MECH.OS   /   SHAFT     •     LONGITUDINAL SECTION</text>
    <text x="1066" y="44" text-anchor="end">NOMINAL   /   mm   /   NTS</text>`];
    const X=x=>left+x*k;
    const line=(x1,y1,x2,y2,dash='')=>out.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#547786" stroke-dasharray="${dash||'none'}"/>`);
    const label=(x,y,s)=>out.push(`<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`);
    for(const m of [-1,1]){
      out.push(`<path d="M${path.map(([x,r])=>X(x)+' '+(y+m*k*r)).join('L')}Z" fill="url(#shaftHatch)"/>`);
      for(const [[x,r],[b,s]] of edges) line(X(x),y+m*k*r,X(b),y+m*k*s);
    }
    line(left-14,y,X(L)+14,y,'20 4 3 4');
    line(left,81,X(L),81);
    for(const a of [0,L]){line(X(a),74,X(a),y-R*k-4);line(X(a)-5,86,X(a)+5,76)}
    label(440,73,'L = '+fmt(L));
    const endK=85/parts[0].r;
    // Exact end section at x=0 (avoid implying hidden shoulders).
    out.push(`<circle cx="972" cy="226" r="${parts[0].r*endK}" fill="url(#shaftHatch)" stroke="#274e60"/><circle cx="972" cy="226" r="${parts[0].h*endK}" fill="white" stroke="#274e60"/>`);
    line(866,y,1078,y,'20 4 3 4');line(972,124,972,328,'20 4 3 4');
    label(972,356,'SECTION X = 0');
    line(12,376,1088,376);
    const row=(i,data)=>data.forEach((v,j)=>label([96,269,468,674,894][j],400+i*26,v));
    row(0,['SEG.','START X','LENGTH','OUTER Ø','BORE Ø']);
    parts.forEach(({a,b,h,r},i)=>row(i+1,[i+1,fmt(a),fmt(b-a),fmt(2*r),fmt(2*h)]));
    out.push(`<text x="32" y="${h-24}" fill="#546d78" font-size="14">Concept geometry only. Specify material, tolerances, fits and surface finish before manufacture.</text></svg>`);
    return out.join('');
  }
  const viewers=new WeakMap();
  function render(canvas,p) {
    const g=geometry(p);
    let v=viewers.get(canvas);
    if(!v) {
      const reset=()=>Object.assign(v,{a:-0.43,b:0.34,zoom:1,dx:0,dy:0,cut:false,wire:false});
      v={}; reset(); viewers.set(canvas,v);
      const redraw=()=>{if(!v.frame)v.frame=requestAnimationFrame(()=>{v.frame=0;v.draw()})};
      const zoom=f=>{v.zoom=Math.max(.2,Math.min(20,v.zoom*f));redraw()};
      canvas.tabIndex=0;
      canvas.style.touchAction='none';
      if(!canvas.hasAttribute('aria-label'))canvas.setAttribute('aria-label','Shaft. Orbit with arrows, zoom with plus or minus, reset with Home. S section, W wireframe.');
      canvas.addEventListener('pointerdown',e=>{
        canvas.setPointerCapture(e.pointerId);
        v.drag=[e.clientX,e.clientY,e.pointerId];
      });
      canvas.addEventListener('pointermove',e=>{
        if(!v.drag||v.drag[2]!==e.pointerId)return;
        const dx=e.clientX-v.drag[0],dy=e.clientY-v.drag[1];
        if(e.shiftKey){v.dx+=dx;v.dy+=dy}else{v.a+=dx*.012;v.b+=dy*.012}
        v.drag=[e.clientX,e.clientY,e.pointerId];redraw();
      });
      canvas.addEventListener('lostpointercapture',()=>v.drag=null);
      canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))},{passive:false});
      canvas.addEventListener('dblclick',()=>{reset();redraw()});
      canvas.addEventListener('keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return;
        switch(e.key.toLowerCase()){
          case 'arrowright':v.a+=.1;break;
          case 'arrowleft':v.a-=.1;break;
          case 'arrowup':v.b-=.1;break;
          case 'arrowdown':v.b+=.1;break;
          case 'f':v.a=v.b=0;break;
          case 'e':v.a=-Math.PI/2;v.b=0;break;
          case 'i':v.a=-Math.PI/4;v.b=Math.asin(1/Math.sqrt(3));break;
          case 'home':reset();break;
          case 's':v.cut=!v.cut; if(v.cut)v.b=Math.PI-.2;else v.b=.34;break;
          case 'w':v.wire=!v.wire;break;
          case '+':case '=':zoom(1.15);break;
          case '-':zoom(1/1.15);break;
          default:return;
        }
        e.preventDefault();redraw();
      });
      if(typeof ResizeObserver!=='undefined'){
        v.resize=new ResizeObserver(redraw);v.resize.observe(canvas);
      }
    }
    v.draw=()=>{
      const w=canvas.clientWidth||600,h=canvas.clientHeight||300;
      const ctx=canvas.getContext('2d'), ratio=Math.min(root.devicePixelRatio||1,2);
      if(!ctx)return;
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      ctx.scale(ratio,ratio);
      const {L,R}=g;
      const ca=Math.cos(v.a),sa=Math.sin(v.a),cb=Math.cos(v.b),sb=Math.sin(v.b);
      const transform=([x,y,z])=>[ca*x-sa*z,cb*y-sb*(sa*x+ca*z),sb*y+cb*(sa*x+ca*z)];
      const scale=v.zoom*Math.min(.86*w/(Math.abs(ca)*L+2*R*Math.abs(sa)),.68*h/(Math.abs(sb*sa)*L+2*R*Math.hypot(cb,sb*ca)));
      const project=([x,y,z])=>{
        const [u,t,d]=transform([x-L/2,y,z]);
        return [w/2+v.dx+u*scale,h/2+v.dy-t*scale,d];
      };
      const polys=[];
      faces(g,64,(pts,type)=>{
        const [a,b,c]=transform(normal(pts));
        if(c<=1e-10&&!v.wire)return;
        const light=Math.max(0,-a*.32+b*.72+c*.61);
        const lum=type==='bore'?18+light*24:32+light*48+Math.pow(light,20)*14;
        const hue=type==='cut'?'#f0ac57':'hsl(202, 24%, '+lum+'%)';
        const points=pts.map(project);
        const depth=points.reduce((acc,q)=>acc+q[2],0)/points.length;
        polys.push({points,depth,hue});
      },v.cut);
      for(const {points,hue} of polys.sort((a,b)=>a.depth-b.depth)){
        ctx.beginPath();
        points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        ctx.closePath();
        ctx.lineWidth=v.wire?.55:.85;ctx.strokeStyle=v.wire?'#639ab2':hue;
        if(!v.wire){ctx.fillStyle=hue;ctx.fill()}
        ctx.stroke();
      }
      ctx.font='11px monospace';
      const badge=(x,y,t,color)=>{
        const width=ctx.measureText(t).width+10;
        ctx.fillStyle='#142f43';ctx.fillRect(x,y-12,width,18);
        ctx.fillStyle=color;ctx.fillText(t,x+5,y);
      };
      badge(8,h-14,'L '+fmt(L)+' mm'+(v.cut?'   ½':'')+(v.wire?'   W':''),'#e3f3fc');
      [['X',[1,0,0],'#dd6958'],['Y',[0,1,0],'#359f77'],['Z',[0,0,1],'#528de6']].forEach(([t,dir,color])=>{
        const [x,y]=transform(dir);
        ctx.beginPath();ctx.moveTo(41,41);ctx.lineTo(41+x*22,41-y*22);
        ctx.lineWidth=2;ctx.strokeStyle=color;ctx.stroke();
        ctx.fillStyle=color;ctx.fillText(t,38+x*29,45-y*29);
      });
    };
    v.draw();
  }

  const api={svg,dxf,stl,macro,render};
  root.Cad=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
