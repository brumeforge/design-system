"""Measure every mark in Chrome: bounding box and smallest gap between masses."""
import json, subprocess, html, re
from marks import MARKS
js='''const M=%s,O={};for(const k in M){const P=M[k].map(d=>{const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",d);document.querySelector("svg").append(p);const L=p.getTotalLength(),a=[];for(let i=0;i<900;i++){const q=p.getPointAtLength(L*i/900);a.push([q.x,q.y])}return a});let g=99;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)for(const a of P[i])for(const b of P[j]){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<g)g=d}const A=P.flat(),x=A.map(p=>p[0]),y=A.map(p=>p[1]),r=v=>Math.round(v*100)/100;O[k]=[r(Math.min(...x)),r(Math.min(...y)),r(Math.max(...x)),r(Math.max(...y)),r(g)]}document.body.textContent=JSON.stringify(O)'''%json.dumps(MARKS)
open("check.html","w").write(f'<body><svg></svg><script>{js}</script>')
o=subprocess.run("google-chrome-stable --headless --virtual-time-budget=60000 --dump-dom check.html 2>/dev/null",shell=True,capture_output=True,text=True).stdout
for k,v in json.loads(html.unescape(re.search(r"\{.*\}",re.sub("<script.*?</script>","",o)).group())).items(): print(f"{k:15}",v, "KO" if min(v[:2])<1.95 or max(v[2:4])>30.05 or v[4]<1.95 else "ok")
