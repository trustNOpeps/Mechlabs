<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0e1410"><title>MECH.OS / Shaft Studio · FEM</title>
<style>
:root{font:14px 'Segoe UI',sans-serif;color-scheme:dark;background:#0e1410;color:#edf3ed;--lime:#c3f268;--line:#344338;--muted:#b0bfb2}
*{box-sizing:border-box;min-width:0}body{margin:auto;max-width:1840px;padding:0 3vw 48px}
header,nav,.row,summary,.pair{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{padding:18px 0;border-bottom:1px solid var(--line);margin-bottom:18px}
header strong{font-size:19px;letter-spacing:-.6px}b,em,a,output{color:var(--lime)}
a{padding:8px}small,summary,h2,output,code{font:12px Consolas,monospace;letter-spacing:.04em}
small,label,p{color:var(--muted);line-height:1.5}small,h2,summary{text-transform:uppercase}
h1{font-size:clamp(26px,3vw,44px);margin:0;letter-spacing:-.045em;font-weight:500}
h2{margin:0 0 14px}button,input,select{border:1px solid #485c4c;background:#17231a;color:inherit;padding:9px;border-radius:5px;font:inherit;max-width:100%;min-height:38px}
input{width:100%;background:#0e1610;font-family:Consolas,monospace}input[type=checkbox]{width:20px;vertical-align:middle}
button,summary,select{cursor:pointer}button:hover,select:hover{border-color:var(--lime)}:focus-visible{outline:2px solid #f9ba6a;outline-offset:2px}
.go{color:#152211;background:var(--lime);font-weight:600}
main{display:grid;grid-template-columns:minmax(300px,29%) 1fr;gap:20px;margin-top:14px}
details,article,.panel{border:1px solid var(--line);background:#151f18;border-radius:7px;margin-bottom:12px;padding:16px}
summary{font-weight:600;justify-content:space-between;padding:5px 0}
summary:after{content:'+'}details[open]>summary:after{content:'−'}details[open]>summary{margin-bottom:12px}
.fields,.grid,.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr));gap:9px}
.grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:0 12px}
.metrics{grid-template-columns:repeat(4,1fr);margin:16px 0;gap:1px;background:var(--line);border:1px solid var(--line)}
.metrics div{padding:16px;background:#17231a}.metrics strong{display:block;font:clamp(18px,2vw,32px) Consolas,monospace;margin-top:6px;color:var(--lime)}
.row{justify-content:space-between}nav{margin:12px 0}hr{border:0;border-top:1px solid var(--line)}
canvas{display:block;width:100%;height:clamp(200px,26vw,385px);background:radial-gradient(#334339 1px,transparent 1px) 0 0/20px 20px;touch-action:none}
svg{display:block;width:100%;height:auto}.pair{justify-content:space-between;border-top:1px solid var(--line);padding:7px 0;overflow-wrap:anywhere}.pair code{color:var(--lime);font-size:14px}
#msg,.warn{color:#ffbc98;white-space:pre-line}#msg:empty{display:none}
pre{font-size:12px;white-space:pre-wrap;overflow-wrap:anywhere}footer{margin-top:22px;color:var(--muted)}
@media(max-width:860px){main{display:flex;flex-direction:column;gap:0}.metrics{grid-template-columns:1fr 1fr}.metrics div{padding:10px}details,article,.panel{padding:12px}input,select{font-size:16px}}
@media print{html,body,article,details,.panel,.metrics div{color:black!important;background:white!important}*{color:black!important}button,nav,header,aside,canvas,.no{display:none!important}main{display:block}article,.pair,svg,.panel{break-inside:avoid}.grid{display:block}.metrics{display:flex;flex-wrap:wrap}svg polyline{stroke:black}svg text{fill:black}}
</style><body><header></header><div id="top"></div><div id="msg" role="alert"></div>
<main><aside></aside><section id="results" aria-live="polite"></section></main><footer>Muhamad Hamka · haammkaki &nbsp; / &nbsp; MECH.OS &nbsp; 2.0 β &nbsp; / &nbsp; SI</footer>
<script>/*modules*/</script></body></html>