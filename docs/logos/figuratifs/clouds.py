"""Draw the twelve clouds in three styles: vignette, volumes, engraving (64-unit grid)."""
import itertools
uid=itertools.count()
def circ(ps,dx=0,dy=0,k=1): return ''.join(f'<circle cx="{x+dx:g}" cy="{y+dy:g}" r="{r*k:g}"/>' for x,y,r in ps)
def mixc(a,b,t): return '#'+''.join(f'{round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t):02x}' for i in(1,3,5))
def hull(ps,dx=0,dy=0): return '<path d="M'+'L'.join(f'{x+dx:g} {y+dy:g}' for x,y,r in ps)+'Z"/>'
def cluster(ps,base,c,x0=None,x1=None):
    """puffs cut flat at `base`, shaded in three tones that follow the puffs"""
    i=next(uid); xs=[x-r for x,y,r in ps]; xe=[x+r for x,y,r in ps]
    lo=[p for p in ps if p[1]+p[2]>=base-.5] or ps; a=min(x for x,y,r in lo); b=max(x for x,y,r in lo); top=min(y for x,y,r in lo)
    body=f'<rect x="{a:g}" y="{top:g}" width="{b-a:g}" height="{base-top:g}"/>'
    s=circ(ps)+hull(ps)+body
    return (f'<clipPath id="k{i}"><rect x="-10" y="-10" width="90" height="{base+10:g}"/></clipPath><mask id="m{i}"><g fill="#fff" clip-path="url(#k{i})">{s}</g></mask>'
      f'<g mask="url(#m{i})"><rect width="64" height="64" fill="{c[2]}"/><g fill="{c[1]}">{circ(ps,-1,-3.2)}{hull(ps,-1,-3.2)}</g><g fill="{c[0]}">{circ(ps,-2.2,-7.2,.98)}{hull(ps,-2.2,-7.2)}</g></g>')
# cloud geometry: back cluster, front cluster, base
CU=dict(back=[(23,31,9.5),(34,23,12.5),(46,31,9)],front=[(14,41,7.5),(25,38,9),(37,39,9.500),(49,41,8)],base=49)
PI=dict(back=[(24,38,8.5),(34,31.500,11),(44,38.500,8)],front=[(15,47,6.5),(25,45,8),(37,45,8.5),(48,47,7)],base=54)
CB=dict(back=[(27,30,8),(37,28,8.5),(32,22,9)],front=[(20,41,7),(30,38,8.500),(41,40,8.5),(47,43,5.500)],base=48.500)
CAP='M9.500 32.500C12 18 22 9.500 33.500 9.500S55 17.500 58 31.500C51.500 26 43 23.800 33.800 23.800S16.500 26.500 9.500 32.500Z'
CAP2='M9.500 32.500C12 18 22 9.500 33.500 9.500S55 17.500 58 31.500C51 22.500 42.500 18.600 33.500 18.600S16.500 22.800 9.500 32.500Z'
ANV='M5 14.500C10 9.500 20 8.500 32 8.500S55 9 60 13.500C56 17.500 48.500 18 44.500 20.500C42 22.300 41.500 25 41 28H23.500C23.300 24.500 22 22.300 19 20.500C15 18.200 8.500 18 5 14.500Z'
ANV2='M5 14.500C10 9.500 20 8.500 32 8.500S55 9 60 13.500C51 13.800 44 14 32 14.200S12 14.300 5 14.500Z'
# cirrus: tapered strands ending in a hook
def strand(x,y,l,h,t): # head at (x,y), tail sweeping right and down
    return (f'M{x+5.5:g} {y+3.8:g}C{x+1:g} {y+4.600:g} {x-1.5:g} {y+.5:g} {x+1:g} {y-2.5:g}C{x+4:g} {y-6:g} {x+11:g} {y-5:g} {x+18:g} {y-1.5:g}C{x+l*.55:g} {y+h*.42:g} {x+l*.8:g} {y+h*.86:g} {x+l:g} {y+h:g}'
            f'C{x+l*.75:g} {y+h*1.02:g} {x+l*.5:g} {y+h*.78+t*.4:g} {x+16:g} {y+t*.75:g}C{x+11:g} {y+t*.1:g} {x+7:g} {y-1.5:g} {x+5:g} {y-.2:g}C{x+3.500:g} {y+.9:g} {x+3.900:g} {y+2.800:g} {x+5.5:g} {y+3.8:g}Z')
CI=[(11,15,46,13,3.6),(5,27,54,19,4.600),(15,42,38,11,3.200)]
FIL={0:[(33,17,2.4)],1:[(44,25,3.2),(40,12,2.6)],2:[(26,13,2.2)]}
def cloud(n,c,rain=None):
    if n in SCENES: return scene(n,c,rain)
    if n=='cirrus': 
        return ''.join(''.join(f'<path fill="{t}" d="{strand(x,y,l,h,w)}"/>' for (l,h,w),t in zip(FIL[k],(c[2],c[1])))+f'<path fill="{c[0]}" d="{strand(x,y,L,H,W)}"/>' for k,(x,y,L,H,W) in enumerate(CI))
    g={'cumulus':CU,'pileus':PI,'cumulonimbus':CB}[n]; o=''
    if n=='cumulonimbus':
        o+=f'<path fill="{c[1]}" d="{ANV}"/><path fill="{c[0]}" d="{ANV2}"/>'
    o+=cluster(g['back'],g['base'],(mixc(c[0],c[1],.38),mixc(c[1],c[2],.12),c[2]))+cluster(g['front'],g['base'],c)
    if n=='pileus': o+=f'<path fill="{c[1]}" d="{CAP}"/><path fill="{c[0]}" d="{CAP2}"/>'
    if n=='cumulonimbus': o+=f'<path fill="{rain or c[2]}" d="M33 50.500h7l-3.500 5h4.500L31.500 63l2.500-6h-4Z"/>'+f'<g stroke="{c[1]}" stroke-width="2" stroke-linecap="round"><path d="M23 52.500l-2 4.500M47 52.500l-2 4.500"/></g>'
    return o
B=('#9cc4ff','#4f8ffb','#0b49bd')
def volumes(n): return cloud(n,B,'#ffb800')
# engraving
from math import cos,sin,pi
def engraving(n):
    pen=lambda w: f'fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
    paper='fill="var(--pg,#fff)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"'
    if n in SCENES: return escene(n)
    if n=='cirrus':
        o=''
        for k,(x,y,l,h,t) in enumerate(CI):
            for L,H,W in FIL[k]: o+=f'<path {pen(1.1)} d="M{x+9} {y+1.5}C{x+15} {y+1} {x+L*.6:g} {y+H*.5:g} {x+L} {y+H}M{x+12} {y+4}C{x+17} {y+4.500} {x+L*.6:g} {y+H*.8:g} {x+L-5} {y+H+1.5}"/>'
            o+=f'<path {paper} d="{strand(x,y,l,h,t)}"/>'
        return o
    g={'cumulus':CU,'pileus':PI,'cumulonimbus':CB}[n]; b=g['base']; o=''
    if n=='cumulonimbus': o+=f'<path {paper} d="{ANV}"/><path {pen(1.1)} d="M13 12.300H51M17 15H47M22 17.700H42"/>'
    for ps in (g['back'],g['front']):
        i=next(uid); lo=[p for p in ps if p[1]+p[2]>=b-.5] or ps; a=min(x for x,y,r in lo); e=max(x for x,y,r in lo); top=min(y for x,y,r in lo)
        inside=circ(ps)+hull(ps)+f'<rect x="{a}" y="{top}" width="{e-a}" height="{b-top}"/>'
        grow=circ([(x,y,r+1.6) for x,y,r in ps])+hull(ps)+f'<rect x="{a}" y="{top}" width="{e-a}" height="{b-top+1.6}"/>'
        o+=f'<clipPath id="e{i}"><rect x="-9" y="-9" width="90" height="{b+10.6}"/></clipPath><clipPath id="f{i}"><rect x="-9" y="-9" width="90" height="{b+9}"/></clipPath><g clip-path="url(#e{i})" fill="currentColor">{grow}</g><g clip-path="url(#f{i})" fill="var(--pg,#fff)">{inside}</g>'
        for x,y,r in ps:
            if r<7: continue
            q=r*.66; p=lambda d:(x+q*cos(d*pi/180),y+q*sin(d*pi/180)); (x1,y1),(x2,y2)=p(-165),p(-95)
            o+=f'<path {pen(1.1)} d="M{x1:.1f} {y1:.1f}A{q:.1f} {q:.1f} 0 0 1 {x2:.1f} {y2:.1f}"/>'
    f=g['front']; x0=min(x-r for x,y,r in f); x1=max(x+r for x,y,r in f)
    o+=f'<path {pen(1.1)} d="'+''.join(f'M{x0+2.2+k*1.3+(k%2)*3:.1f} {b-2.300-k*2.200:.1f}H{x1-2.2-k*3.500:.1f}' for k in range(3))+'"/>'
    if n=='pileus': o+=f'<path {paper} d="{CAP}"/><path {pen(1.1)} d="M18.500 22.500C23 17 28 15 33.500 15S45 17 49.500 22M24 23.300C27 20.500 30 19.400 33.500 19.400S40.500 20.500 43.500 23"/>'
    if n=='cumulonimbus': o+=f'<path {paper} d="M33 51.500h7l-3.500 4.500h4.500L31.500 63l2.500-5.500h-4Z"/><path {pen(1.6)} d="M22.500 53l-2 4.500M47.500 53l-2 4.500"/>'
    return o
# tile
SKY={'cumulus':('#1668f5','#3b86ff','#74abff',('#ffffff','#dbe9ff','#9dc1fb')),'pileus':('#ef6a4c','#f88a63','#ffb489',('#fffaf5','#ffe3d1','#f3a88d')),
'cirrus':('#0a7f8c','#1f9da6','#66c3c4',('#ffffff','#c9eeec','#8ad3d2')),'cumulonimbus':('#2b2f77','#40469b','#6b72c4',('#f3f3ff','#c3c7f3','#8087d0'))}
def tile(n):
    a,b,c,cl=SKY[n]; i=next(uid)
    s=POS.get(n,'translate(5.500 3) scale(.83)')
    return (f'<clipPath id="t{i}"><rect width="64" height="64" rx="14"/></clipPath><g clip-path="url(#t{i})"><rect width="64" height="64" fill="{a}"/>'
     f'<path fill="{b}" d="M0 42C10 38 20 39 31 42S53 45 64 40V64H0Z"/><g transform="{s}">{cloud(n,cl,"#ffcf5c")}</g>'
     f'<path fill="{c}" fill-opacity=".92" d="M0 53C9 49.500 18 50 28 53S49 56.500 64 51V64H0Z"/></g>')

# ---- scenes: one description, drawn filled or engraved
def lens(x,y,w,h,k=.36): # smooth lenticular shape, flat-ish underside
    a,b=x-w/2,x+w/2
    return (f'M{a:g} {y:g}C{a+w*.2:g} {y-h:g} {b-w*.2:g} {y-h:g} {b:g} {y:g}C{b-w*.22:g} {y+h*k:g} {a+w*.22:g} {y+h*k:g} {a:g} {y:g}Z',
            f'M{a:g} {y:g}C{a+w*.2:g} {y-h:g} {b-w*.2:g} {y-h:g} {b:g} {y:g}C{b-w*.24:g} {y-h*.34:g} {a+w*.24:g} {y-h*.34:g} {a:g} {y:g}Z')
def mini(x,y,k): return [(x-4.6*k,y+1.2*k,3.6*k),(x+.2*k,y-1.6*k,5*k),(x+5*k,y+1.3*k,3.5*k)],y+4.8*k
def veil(x,y,w,t,wob=2): # long tapered band
    a,b=x-w/2,x+w/2
    return f'M{a:g} {y:g}C{a+w*.25:g} {y-t-wob:g} {a+w*.45:g} {y-t*.3+wob:g} {x+w*.1:g} {y-t*.8:g}S{b-w*.12:g} {y-t-wob*.6:g} {b:g} {y-wob*.4:g}C{b-w*.2:g} {y+t*.7:g} {x+w*.05:g} {y+t*.2:g} {x-w*.08:g} {y+t*.8:g}S{a+w*.12:g} {y+t:g} {a:g} {y:g}Z'
SCENES={
 'stratus':[('bank',[(19+k*8.7,20.5-(k%2)*1.3,4.6+(k%2)*.9) for k in range(5)],25.2,1),('bank',[(7+k*9.8,33-(k%2)*1.6,5.2+(k%2)*1.1) for k in range(6)],38.5,0),('bank',[(15+k*8.9,46.5-(k%2)*1.3,4.6+(k%2)*.9) for k in range(5)],51.2,1)],
 'stratocumulus':[('bank',[(18,25,6),(26,21.500,7.500),(33,25,5.500)],30.500,1),('bank',[(40,24,5.500),(47,21.500,6.500),(54,25,5)],30,1),('bank',[(9,44,5.500),(17,39,8.500),(25,44,5.500)],49.500,0),('bank',[(29,45.500,5),(36,41,7.500),(43,45.500,5)],50.500,0),('bank',[(47,44,5),(53,40,6.500),(58,44,4)],48.500,0)],
 'altocumulus':[('bank',*mini(15,17,.82),1),('bank',*mini(33,14,.9),1),('bank',*mini(50,18,.8),1),('bank',*mini(13,32,1.05),0),('bank',*mini(33,30,1.15),0),('bank',*mini(52.500,33,1),0),('bank',*mini(22,48,1.35),0),('bank',*mini(44,48,1.35),0)],
 'cirrocumulus':[('bank',*mini(12+k*13.4+(r%2)*6.7,15+r*11.4+((k-1.5)**2)*.6,.74+r*.09),1 if r<2 else 0) for r in range(4) for k in range(4 if r%2==0 else 3)],
 'cirrostratus':[('ring',32,28,20),('sun',32,28,8.5),('band',veil(33,34,52,2.6),0),('band',veil(29,43,46,2.4,1.6),1),('band',veil(36,51,38,2,1.4),0)],
 'altostratus':[('sun',33,25,14),('band',veil(32,24,50,2.6,1.5),1),('bank',[(13,35.500,4.500),(22,33,6),(33,34,6),(44,32.500,6),(52,35.500,4.500)],39.500,0),('bank',[(17,47,4.500),(27,45,6),(39,45.500,6),(49,47.500,4)],51,1)],
 'nimbostratus':[('bank',[(17,23,8),(28,17.500,9.500),(40,18.500,9),(50,24,7)],31,1),('bank',[(12,32,6.500),(22,29,8),(34,30.500,8),(46,29.500,7.500),(53,33,5.500)],38.500,0),('rain',)],
 'lenticularis':[('peak',),('lens',lens(35,14.5,28,9),1),('lens',lens(31,23,50,12),0),('lens',lens(34,31.5,34,8.5),1)],
}
RAIN=[(15,43,9),(23,43,14),(31,43,10),(39,43,15),(47,43,9)]
PEAK='M6 58L25.500 38.500L31 43.500L36.500 36L58 58Z'
SNOW='M25.500 38.500L31 43.500L36.500 36L44.800 44.500L41 47.500L37.500 44.500L33.500 49.500L29 46L24 49L18.600 45.500Z'
def scene(n,c,sun=None):
    sun=sun or '#ffb800'; o=''
    for t,*a in SCENES[n]:
        k=a[-1] if a else 0; tone=c if k==0 else (mixc(c[0],c[1],.42),mixc(c[1],c[2],.15),c[2])
        if t=='bank': o+=cluster(a[0],a[1],tone)
        elif t=='lens': o+=f'<path fill="{tone[2] if k else c[1]}" d="{a[0][0]}"/><path fill="{tone[0]}" d="{a[0][1]}"/>'
        elif t=='sun': o+=f'<circle cx="{a[0]}" cy="{a[1]}" r="{a[2]}" fill="{sun}"/>'
        elif t=='ring': o+=f'<circle cx="{a[0]}" cy="{a[1]}" r="{a[2]}" fill="none" stroke="{c[1]}" stroke-width="2.4"/>'
        elif t=='band': o+=f'<path fill="{tone[0]}" d="{a[0]}"/>'
        elif t=='rain': o+=f'<g stroke="{c[1]}" stroke-width="2.6" stroke-linecap="round">'+''.join(f'<path d="M{x} {y}l{-l*.32:g} {l}"/>' for x,y,l in RAIN)+'</g>'
        elif t=='peak': o+=f'<path fill="{c[2]}" d="{PEAK}"/><path fill="{c[0]}" d="{SNOW}"/>'
    return o
def ebank(ps,b,small):
    pen=f'fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"'; g=1.2 if small else 1.6
    i=next(uid); lo=[p for p in ps if p[1]+p[2]>=b-.5] or ps; a=min(x for x,y,r in lo); e=max(x for x,y,r in lo); top=min(y for x,y,r in lo)
    box=lambda h: f'<rect x="{a:g}" y="{top:g}" width="{e-a:g}" height="{h:g}"/>'
    o=f'<clipPath id="e{i}"><rect x="-9" y="-9" width="90" height="{b+9+g:g}"/></clipPath><clipPath id="f{i}"><rect x="-9" y="-9" width="90" height="{b+9:g}"/></clipPath><g clip-path="url(#e{i})" fill="currentColor">{circ([(x,y,r+g) for x,y,r in ps])}{hull(ps)}{box(b-top+g)}</g><g clip-path="url(#f{i})" fill="var(--pg,#fff)">{circ(ps)}{hull(ps)}{box(b-top)}</g>'
    if small: return o
    for x,y,r in ps:
        if r<6: continue
        q=r*.62; (x1,y1),(x2,y2)=[(x+q*cos(d*pi/180),y+q*sin(d*pi/180)) for d in(-165,-95)]; o+=f'<path {pen} d="M{x1:.1f} {y1:.1f}A{q:.1f} {q:.1f} 0 0 1 {x2:.1f} {y2:.1f}"/>'
    x0=min(x-r for x,y,r in ps); x1=max(x+r for x,y,r in ps)
    return o+f'<path {pen} d="M{x0+3:.1f} {b-2:.1f}H{x1-3.5:.1f}M{x0+6.5:.1f} {b-4:.1f}H{x1-9:.1f}"/>'
def escene(n):
    P='fill="var(--pg,#fff)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"'; L='fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"'; o=''
    for t,*a in SCENES[n]:
        if t=='bank': o+=ebank(a[0],a[1],n in('altocumulus','cirrocumulus'))
        elif t=='lens':
            y=float(a[0][0][1:].split('C')[0].split()[1]); o+=f'<path {P} d="{a[0][0]}"/>'+''.join(f'<path {L} d="M{x-w} {q}Q{x} {q-h} {x+w} {q}"/>' for x,q,w,h in {14.5:[(35,13,7,4)],23:[(31,20,14,5),(31,23.6,18,4)],31.5:[(34,30.3,10,3.6)]}[y])
        elif t=='sun': 
            o+=f'<circle cx="{a[0]}" cy="{a[1]}" r="{a[2]}" {P}/>'
            if n=='altostratus': o+=f'<path {L} d="'+''.join(f'M{a[0]-(a[2]**2-d*d)**.5+2.5:.1f} {a[1]+d}H{a[0]+(a[2]**2-d*d)**.5-2.5:.1f}' for d in(-9,-6))+'"/>'
        elif t=='ring': o+=f'<circle cx="{a[0]}" cy="{a[1]}" r="{a[2]}" {L}/><circle cx="{a[0]}" cy="{a[1]}" r="{a[2]-2.6}" {L} stroke-dasharray="3 3"/>'
        elif t=='band': o+=f'<path {P} d="{a[0]}"/>'
        elif t=='rain': o+=f'<g {L.replace("1.1","1.6")}>'+''.join(f'<path d="M{x} {y}l{-l*.32:g} {l}"/>' for x,y,l in RAIN)+'</g>'
        elif t=='peak': o+=f'<path {P} d="{PEAK}"/><path {L} d="M18.600 45.500L24 49L29 46L33.500 49.500L37.500 44.500L41 47.500L44.800 44.500"/>'
    return o
for n,b in {'cirrocumulus':'#6a45c9','cirrostratus':'#b93a6c','altocumulus':'#19804f','altostratus':'#b86a00','nimbostratus':'#42566b','stratocumulus':'#83398a','stratus':'#6f6256','lenticularis':'#9a4526'}.items():
    w='#ffffff'; SKY[n]=(b,mixc(b,w,.16),mixc(b,w,.36),(mixc(b,w,.98),mixc(b,w,.8),mixc(b,w,.52)))
POS={'cumulus':'translate(5.500 3) scale(.83)','pileus':'translate(5 1.500) scale(.82)','cirrus':'translate(6 3.500) scale(.83)','cumulonimbus':'translate(6 1.500) scale(.81)','lenticularis':'translate(5.500 2) scale(.83)','cirrocumulus':'translate(6.500 4) scale(.8)','stratocumulus':'translate(5 3) scale(.83)','altocumulus':'translate(5.500 3) scale(.82)'}

N=['cirrus','cirrocumulus','cirrostratus','altocumulus','altostratus','nimbostratus','stratocumulus','stratus','cumulus','cumulonimbus','pileus','lenticularis']
F={'vignette':tile,'volumes':volumes,'gravure':engraving}
def svg(f,n,z,extra=''): return f'<svg viewBox="0 0 64 64" width="{z}" height="{z}" {extra}>{F[f](n)}</svg>'
