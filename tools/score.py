"""Rat Trumps Plus, three original chamber scores. Run with Python 3, NumPy,
SciPy, FluidSynth 2, TimGM6mb.sf2 and FFmpeg to regenerate the bundled MP3s.
Only the rendered music goes to the browser. No sound bank is shipped.
"""
from pathlib import Path
import ctypes as c, ctypes.util, random, os, sys, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
ROOT=Path(__file__).resolve().parents[1]
SF=os.environ.get('RAT_SOUNDFONT','/usr/share/sounds/sf2/TimGM6mb.sf2')
fs=c.CDLL(ctypes.util.find_library('fluidsynth'))
ptr=c.c_void_p; i=c.c_int; st=c.c_char_p; SR=44100
def bind(name,result,*args):
    fn=getattr(fs,name);fn.argtypes=args;fn.restype=result;return fn
settings=bind('new_fluid_settings',ptr)()
bind('fluid_settings_setnum',i,ptr,st,c.c_double)(settings,b'synth.sample-rate',SR)
bind('fluid_settings_setnum',i,ptr,st,c.c_double)(settings,b'synth.gain',.46)
bind('fluid_settings_setint',i,ptr,st,i)(settings,b'synth.chorus.active',0)
synth=bind('new_fluid_synth',ptr,ptr)(settings)
sf=bind('fluid_synth_sfload',i,ptr,st,i)(synth,SF.encode(),1)
assert sf>=0
program=bind('fluid_synth_program_select',i,ptr,i,i,i,i)
cc=bind('fluid_synth_cc',i,ptr,i,i,i)
on=bind('fluid_synth_noteon',i,ptr,i,i,i)
off=bind('fluid_synth_noteoff',i,ptr,i,i)
write=bind('fluid_synth_write_float',i,ptr,i,ptr,i,i,ptr,i,i)
rng=random.Random(118)
def begin(name,bpm,bars,beats,orch,room):
    global title,unit,bar,length,events
    title=name;unit=60/bpm;bar=beats;length=bars*bar;events=[]
    bind('fluid_synth_system_reset',i,ptr)(synth)
    for channel,(patch,vol,pan) in enumerate(orch):
        assert program(synth,channel,sf,128 if channel==9 else 0,patch)==0
        for num,val in [(7,vol),(10,pan),(91,room),(11,112)]:cc(synth,channel,num,val)
def n(ch,t,p,d,v,loose=.012):
    if not p:return
    start=t+rng.uniform(-loose,loose)/unit
    duration=max(.04,d*rng.uniform(.98,1.01))
    events.append((start,1,ch,p,min(125,max(1,round(v+rng.uniform(-3,3))))))
    events.append((start+duration,0,ch,p,0))
def express(ch,t,d,a,b):
    for j in range(9): events.append((t+j*d/8,2,ch,11,round(a+(b-a)*j/8)))
def line(ch,t,phrase,vel,trans=0,gate=.91):
    for j,(pitch,dur) in enumerate(phrase):
        if pitch:n(ch,t,pitch+trans,dur*gate,vel+(4 if j==0 else 0)-2*(dur<.48))
        t+=dur
def sustain(ch,t,notes,d,v):
    for j,p in enumerate(notes):n(ch,t+.016*j,p,d-.016*j,v-j*2)
def finish():
    # Begin a few bars early and retain the reverberant tail at the loop point.
    pre=bar*5
    total=round(length*unit*SR);first=round(pre*unit*SR)
    data=np.empty((first+total+4096,2),dtype='float32')
    ev=[]
    for t,kind,ch,p,v in events:
        for at in (t-length,t,t+length):
            if -pre<=at<=length+.04:ev.append((round((pre+at)*unit*SR),kind,ch,p,v))
    cursor=0
    for pos,kind,ch,p,v in sorted(ev)+[(first+total+3000,3,0,0,0)]:
        if pos>cursor:
            buf=data.ctypes.data+cursor*8
            assert write(synth,pos-cursor,buf,0,2,buf,1,2)==0
            cursor=pos
        if kind==0:off(synth,ch,p)
        elif kind==1:on(synth,ch,p,v)
        elif kind==2:cc(synth,ch,p,v)
    x=data[first:first+total]
    fade=2600;w=np.linspace(0,1,fade,dtype=np.float32)[:,None]
    x[:fade]=data[first+total:first+total+fade]*(1-w)+x[:fade]*w
    x=sosfilt(butter(2,32,fs=SR,btype='highpass',output='sos'),x,axis=0).astype('float32')
    x*=.089/max(.00001,np.sqrt((x*x).mean()))
    x=np.tanh(x*1.13)*.88
    target=ROOT/'music'/(title+'.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','112k','-metadata','title='+title.replace('-',' '),'-metadata','album=Rat Trumps Plus','-metadata','artist=Rat House',str(target)],input=x.astype('<f4').tobytes(),check=True)
    print(title,len(events),len(x)/SR,'s',target.stat().st_size,flush=True)
# Each chord contains the bass plus close upper parts in a comfortable register.
chords={'d':(38,57,62,65,69),'B':(34,58,62,65,70),'F':(41,57,60,65,69),'C':(36,55,60,64,67),
        'g':(43,58,62,67,70),'a':(33,57,60,64,69),'A':(33,57,61,64,69),'G':(43,59,62,67,71),
        'e':(40,55,59,64,67),'D':(38,57,62,66,69),'b':(35,54,59,62,66),'H':(35,54,59,63,66),
        'U':(40,55,60,64,67),'S':(45,55,60,64,69),'T':(42,57,62,66,69)}
def phrase(s):
    out=[]
    for token in s.split():
        a,_,b=token.partition('/');out.append((int(a),float(b or 1)))
    return out
def score(rows):
    return [phrase(x) for x in rows.split('|')]
def enchanted():
    # 4/4, D minor. Harp and woodwind answers grow into an eight-part ensemble.
    begin('Enchanted-Kingdom',78,64,4,[(0,91,57),(46,80,86),(48,61,60),(42,71,47),(73,59,76),(11,48,71),(68,56,38),(49,51,66)],68)
    A=score('69/1.5 72/.5 74/2|77/2 76/.5 74/.5 72|69/2.5 67/.5 65|67/3 0|65 69 74/1.5 76/.5|77/1.5 81/.5 79 77|76/2 72 69|67/2.5 0 64/.5')
    B=score('74 77/.5 79/.5 81/1.5 79/.5|77/2 74 72|76 79 84/1.5 82/.5|81/3 0|79/1.5 77/.5 74 70|72/2 76 79|77/2 76 74|73/3 0')
    C=score('69/2 65 62|65/3 0|67/1.5 72/.5 76 74|72/2 69 65|70 74 77/2|76/1.5 74/.5 72 67|69/3 65|64/3 0')
    sections=[('dBFCdBaC',A,0),('dBFCdBaC',A,4),('BdCFgCdA',B,0),('dBCFB C dA'.replace(' ',''),C,6),
              ('dBFCdBaC',A,0),('BdCFgCdA',B,4),('BdCFgCdA',B,0),('dBCFBCdA',C,0)]
    for sec,(seq,theme,lead) in enumerate(sections):
        for k,key in enumerate(seq):
            t=32*sec+4*k;b,l,m,h,u=chords[key];lift=[-7,-2,0,-5,1,3,5,-6][sec]
            n(3,t,b+12,3.8,49+lift)
            if sec or k>=3:
                sustain(2,t,[l,m,h],3.96,47+lift)
                express(2,t,2.4,70,106);express(2,t+2.45,1.5,106,69)
            if sec in (2,4,5,6):sustain(7,t,[b+12,u],3.88,39+lift)
            notes=[b+12,l,m,h,u,h,m,l] if (k+sec)%2==0 else [b+12,m,h,u,h,m,l,h]
            for j,pitch in enumerate(notes):
                if sec in (0,3,7) and j in (3,5,7):continue
                n(1 if sec not in (3,5) else 0,t+j*.5,pitch,.93,55+lift-(j%2)*8)
            line(lead,t,theme[k],64+lift,0,.94)
            if sec in (1,5) and k%2==1:line(0,t+2,[(m+12,.5),(h+12,.5),(u+12,1)],47)
            if sec in (2,6) and k in (0,2,4,6):n(5,t+.025,theme[k][0][0]+12,2.3,44)
            if sec==6:line(4,t,theme[k],40,0,.94)
            if sec==4 and k%2==0:line(6,t+1,[(h,1.5),(m,1.5)],45)
    finish()
def tavern():
    # 6/8 folk dance. Two strains, a quieter trio and an ornamented return.
    begin('The-Rat-Tavern',204,112,6,[(24,101,46),(45,76,83),(110,55,62),(75,55,73),(21,48,50),(43,89,60),(32,64,67),(25,74,78),(71,60,57),(0,73,63)],33)
    A=score('71 74 76 79/2 76|74 71 67 69/2 71|72 76 79 81 79 76|74/3 71/2 67|69 71 72 76/2 72|71 69 67 66 67 69|71 74 79 76 74 71|69/3 67/2 0')
    B=score('81/2 79 78 74 69|71 74 79 83/2 79|81 79 76 72 76 79|78/2 76 74/2 0|76 79 83 86/2 83|84 83 81 79 76 72|74 76 78 81 78 74|79/3 79/2 0')
    C=score('64 67 71 76/2 74|72/2 71 69 67 69|71 74 79 76/2 74|71/3 0/2 67|69 72 76 79 76 72|71 69 67 66 67 71|69 71 74 78 76 74|71/3 67/2 0')
    parts={'A':('eGCGaDGD',A),'B':('DGCD eCDG'.replace(' ',''),B),'C':('eCGGaGDG',C)}
    # Last half of A resolves to G.
    for s,key in enumerate('AABBACCBBAABCA'):
        seq,mel=parts[key]; lead=[0,2,3,2,8,0,8,3,2,0,2,2,8,3][s]
        for j,chord in enumerate(seq):
            t=(s*8+j)*6
            if key=='A' and j==7:chord='G'
            b,l,m,h,u=chords[chord]
            for a in (0,3):
                bp=b if not a else b+7 if b<41 else b-5
                n(5,t+a,bp,1.85,62 if a==0 else 55)
                if s in (2,3,7,8,10,11):n(6,t+a,bp,1.36,51)
                if s not in (0,5):
                    n(9,t+a,36 if a==0 else 41,.55,48 if a==0 else 40)
                    n(9,t+a+2,54,.42,29 if a==0 else 37)
                if j==7 and a==3 and s not in (0,5,12):
                    for x,drum in enumerate([47,45,43]):n(9,t+3+x,drum,.49,40+x*5)
            for a in (0,3):
                n(7,t+a,b+12,.85,64)
                for q in (1,2):
                    if s in (0,5) and q==2:continue
                    for j2,p in enumerate([l,m,h]):n(7,t+a+q+.06*j2,p,.60,51-q*4)
            if lead!=0:
                for z,p in enumerate(([l,h,u,m,h,u] if j%2 else [m,u,h,l,h,m])):
                    n(0,t+z,p,.95,56+8*(z%3==0))
            if s in (3,4,7,8,11,13):sustain(4,t,[m,h],2.47,44);sustain(4,t+3,[l,h],2.1,39)
            if s in (1,2,6,8,10,11,13):
                for z,p in enumerate((u,h,m)):n(1,t+3+z,p+12,.82,44)
            phrase_now=mel[j][:]
            if s in (3,8,10,11,13) and j in (0,2,4,6):
                pitch,d=phrase_now[0];phrase_now[:1]=[(pitch+2,.24),(pitch,d-.24)]
            line(lead,t,phrase_now,65 if lead!=0 else 79,0,.81 if lead==2 else .87)
            if s==11:line(3,t,mel[j],40,-12,.78)
    finish()
def empire():
    # 4/4, E minor. Alternating bowed ostinato, low drum, horn and wordless choir.
    begin('Rise-of-the-Rat-Gods',96,80,4,[(48,77,43),(42,77,75),(60,79,60),(52,66,68),(47,87,50),(49,58,74),(46,80,42),(61,53,51),(43,73,64),(0,85,63)],60)
    A=score('64/1.5 71/.5 76/2|74 72 67/2|71/1.5 74/.5 79 78|74/2 69/1.5 0/.5|71 76/.5 78/.5 79/2|81/1.5 79/.5 76 72|74 71 66 69|71/3 0')
    B=score('79/2 76 72|74/1.5 78/.5 81/2|83/2 79 76|71/3 0|72 76 79 83|81/2 78 74|76/2 74 71|75/3 0')
    C=score('64/2 67 71|72/2 71 67|69 72 76/2|74/3 0|76/2 79/2|78/2 74/2|71/3 66|63/2 0/2')
    for s,(seq,motif) in enumerate([('eCGDeCDH',A),('eCGDeCDH',A),('CDeGCD eH'.replace(' ',''),B),('eCaD eDbH'.replace(' ',''),C),('eCGDeCDH',A),('CDeGCDeH',B),('eCaDeDbH',C),('CDeGCDeH',B),('eCGDeCDH',A),('eCaDeDbH',C)]):
        energy=[.55,.76,.87,.45,.72,.94,.63,1,.9,.52][s]
        for k,key in enumerate(seq):
            t=32*s+4*k;b,l,m,h,u=chords[key];v=round(47+energy*21)
            n(8,t,b,3.82,v-2)
            sustain(5,t,[l,m,h],3.98,v-9)
            express(5,t,2.6,67,108);express(5,t+2.65,1.30,108,70)
            if s in (2,3,5,6,7,8):
                sustain(3,t,[m,h,u],3.92,v-14)
                express(3,t,2,54,94);express(3,t+2,1.95,94,50)
            for z,pit in enumerate([b+12,l,m,l,b+12,m,h,l]):
                if energy<.6 and z%2:continue
                n(1,t+.5*z,pit,.36 if energy>.6 else .85,v+(6 if z in (0,3,6) else -8))
            if s in (0,3,6,9):
                for z,pit in enumerate([l,m,h,u]):n(6,t+z*.5,pit,.9,52)
            if s in (1,2,4,7,8):
                for z,pit in enumerate([h,u,h,m,u,h,m,l]):n(0,t+.5*z,pit,.32,v-12)
            if s in (1,2,4,5,7,8):line(2,t,motif[k],v+5,-12,.94)
            if s not in (1,4):line(0 if s in (0,3,5,6,9) else 7,t,motif[k],v,0,.94)
            if s in (5,7):line(7 if s==5 else 5,t,[(m,1.9),(l,1.9)],48,0,.92)
            for beat in ([0,1.5,2,3.25] if energy>.85 else [0,2] if energy>.6 else [0]):
                n(4,t+beat,b+12 if b<39 else b,.66,v-6 if beat==0 else v-19)
                if s not in (3,9):n(9,t+beat,36 if beat in (0,2) else 41,.55,v-3 if beat==0 else v-16)
            if k==0 and energy>.7:n(9,t,49,2.45,43)
            if k==7 and s not in (3,9):
                for z in range(4):n(9,t+3+z*.25,45-(z//2)*2,.23,37+z*6)
    finish()
if __name__=='__main__':
    for func in (enchanted,tavern,empire):
        if len(sys.argv)==1 or func.__name__ in sys.argv:func()
