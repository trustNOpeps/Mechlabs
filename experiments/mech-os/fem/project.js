(function(root){
'use strict';
const units={m:1,mm:.001,in:.0254,N:1,kN:1000,lbf:4.4482216152605};
function drive({power,rpm,ratio,eta,diameter,pressure,helix,tight,slack,angle,service}){
 if(![power,rpm,ratio,eta,diameter,service].every(x=>x>0)||eta>1||Math.abs(helix)>=89||pressure<0||pressure>=89||tight<slack||slack<0)throw Error('Check drive geometry / power');
 const rad=Math.PI/180,omega=rpm*Math.PI/30,T=power/omega*ratio*eta*service,Ft=2*T/diameter;
 return {omega,T,Ft,Fr:Ft*Math.tan(rad*pressure)/Math.cos(rad*helix),Fa:Ft*Math.tan(rad*helix),speed:diameter*omega/ratio/2,loss:power*(1-eta),beltY:-tight-slack*Math.cos(rad*angle),beltZ:slack*Math.sin(rad*angle),beltT:(tight-slack)*diameter/2};
}
function damage(blocks){
 return blocks.reduce((s,{n,N})=>{if(!(N>0&&n>=0))throw Error('Check n / N');return s+n/N},0)
}
function examples(defaults){
 const segment=(L,D,d=0)=>({L,D,d,E:200e9,G:80e9,rho:7850,kappa:.9});
 const pin=x=>({x,type:'pin'});
 const make=(name,segments,loads,T=0,supports=[pin(0),pin(1)],design={})=>({schema:2,name,segments,supports,loads:[...loads,...(T?[{x:0,T:-T},{x:1,T}]:[])],rpm:1500,design:{...defaults,...design},gravity:false,theory:'EB',blocks:[],drive:{power:10000,ratio:1,eta:1,diameter:.2,pressure:20,helix:0,tight:900,slack:300,angle:0,service:1,x:.5}});
 const solid=[segment(1,.05)],steps=[segment(.2,.04,.018),segment(.6,.06,.018),segment(.2,.04,.018)],force=[{x:.5,Fy:-1000}];
 const list=[
 make('01   Central load',solid,force,500),
 make('02   Gearbox',steps,[{x:.5,Fy:-1000,Fz:1000*Math.tan(Math.PI/9),T:100},{x:0,T:-100}],0,[pin(.1),pin(.9)],{Kt:1.6,Kts:1.4,notchX:.2}),
 make('03   Overhung pulley',solid,[{x:1,Fy:-1200}],60,[pin(0),pin(.75)]),
 make('04   Pump impeller',steps,[{x:1,mass:14,Fy:-700,Fx:300}],120,[pin(.1),pin(.75)],{Y:1,Y0:.5}),
 make('05   Motor rotor',solid,[{x:.5,mass:22,unbalance:.0001}],80,[0,1].map(x=>({x,type:'spring',k:2e7,c:800}))),
 make('06   Hollow drive', [segment(1,.06,.04)],[],500),
 make('07   Conveyor',solid,[{x:.7,Fy:-1800,T:100},{x:0,T:-100}],0,undefined,{priceKg:3,hourly:30,minutes:45}),
 make('08   Shoulder fatigue',steps,force,200,undefined,{notchX:.2,Kt:2,Kts:1.5}),
 make('09   Three bearings',steps,[{x:.1,end:.9,qy:-1200,qyEnd:-2100}],0,[pin(0),{x:.5,type:'spring',k:1e6},pin(1)]),
 make('10   Mass study', [segment(1,.08,.025)],force,350,undefined,{priceKg:4,hourly:25,minutes:30})];
 list[7].blocks=[{n:100000,N:1000000},{n:200000,N:500000}];
 return list.map(p=>JSON.parse(JSON.stringify(p)));
}
const api={examples,drive,damage,units};
if(typeof module!=='undefined')module.exports=api;else root.Project=api;
})(globalThis);
