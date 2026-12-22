# Original, deterministic score. All instruments produced with mathematical synthesis.
import numpy as np, subprocess, tempfile, os
from scipy.signal import butter, sosfilt
from pathlib import Path
SR=24000
rng=np.random.default_rng(61222)
out=Path(__file__).resolve().parent.parent / 'music'; out.mkdir(exist_ok=True)
def hz(n):return 440*2**((n-69)/12)
def env(t,d,a,r):
    return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/r))
def render(name,bpm,chords,melodies,kind,loops=True):
    beat=60/bpm; bars=len(chords); length=bars*4*beat; count=round(length*SR)
    mix=np.zeros((count,2),dtype=np.float64)
    def note(n,b,d,vol,inst,pan=0):
        duration=d*beat; t=np.arange(max(1,int(duration*SR)))/SR; f=hz(n)
        if inst=='harp':
            y=(np.sin(2*np.pi*f*t)+.43*np.sin(2*np.pi*2*f*t+.1)*np.exp(-t*3)+.22*np.sin(2*np.pi*3*f*t)*np.exp(-t*5)+.12*np.sin(2*np.pi*4.01*f*t)*np.exp(-t*9))
            y*=np.minimum(1,t/.009)*np.exp(-t*2.6)*env(t,duration,.009,.14)
        elif inst=='bell':
            y=(np.sin(2*np.pi*f*t)+.26*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*3)+.17*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*8))*np.exp(-t*1.7)*env(t,duration,.016,.19)
        elif inst=='flute':
            mod=.5*np.sin(2*np.pi*5.1*t)*np.minimum(1,t/.55)
            y=(np.sin(2*np.pi*f*t+mod)+.22*np.sin(2*np.pi*2*f*t+mod)+.08*np.sin(2*np.pi*3*f*t+mod))*env(t,duration,.09,.18)*(.81+.14*np.sin(2*np.pi*1.4*t))
        elif inst=='choir':
            y=sum((np.sin(2*np.pi*f*k*t+.17*np.sin(2*np.pi*4.4*t+k))+np.sin(2*np.pi*f*k*1.003*t+.8))/(2*k**1.5) for k in range(1,7))
            y*=env(t,duration,.33,.48)
        elif inst=='drum':
            y=(np.sin(2*np.pi*(63*t+30*(1-np.exp(-14*t))/14))+.18*rng.normal(size=len(t)))*np.exp(-t*10)*env(t,duration,.005,.12)
        else: # bowed string ensemble, multiple slightly detuned voices
            y=sum((np.sin(2*np.pi*f*k*t)+.8*np.sin(2*np.pi*f*k*.996*t+1)+.7*np.sin(2*np.pi*f*k*1.004*t+2))/(2.5*k**1.35) for k in range(1,7))
            y*=env(t,duration,.27,.35)*(.9+.1*np.sin(2*np.pi*.6*t))
        y*=vol
        i=round(b*beat*SR)+np.arange(len(y))
        if loops: i%=count
        else: y=y[i<count];i=i[i<count]
        mix[i,0]+=y*np.sqrt((1-pan)/2);mix[i,1]+=y*np.sqrt((1+pan)/2)
    for j,(bass,triad) in enumerate(chords):
        b=j*4
        for i,n in enumerate(triad):
            note(n-12,b-.06 if j else b,4.18,.037 if kind!='divine' else .074,'choir' if kind=='divine' else 'strings',(-.37,0,.37)[i])
        note(bass,b,3.95,.065,'strings',-.06)
        if kind in ('menu','battle','victory','defeat','draw'):
            pat=[0,1,2,1,0,2,1,2] if kind=='battle' else [0,2,1,2,0,1,2,1]
            for i,k in enumerate(pat):
                note(triad[k]+(12 if i in (3,7) else 0),b+i*.5,1.28,.072 if i%2==0 else .046,'harp',-.36 if i%2==0 else -.1)
            if kind=='battle':
                note(bass,b,.7,.075,'drum',0);note(bass,b+2.5,.5,.045,'drum',.08)
        if kind=='divine':
            for i,n in enumerate(triad):
                note(n+12,b+i*.12,3.3,.045,'bell',-.5+i*.5)
            note(bass,b,1.15,.13,'drum',0)
        for offset,n,d in melodies[j%len(melodies)]:
            note(n,b+offset,d,.092 if kind!='divine' else .12,'flute' if kind!='divine' else 'choir',.24)
            if kind in ('menu','victory','divine') and offset==0:
                note(n+12,b+offset,1.6,.023,'bell',.52)
    # Stereo reflections, gentle low-pass and clipping protection. Wrap loop tails.
    wet=mix.copy()
    for ms,g in [(89,.14),(153,.095),(231,.07),(347,.05),(491,.035)]:
        shift=int(ms*SR/1000)
        if loops: wet+=g*np.roll(mix[:,::-1],shift,axis=0)
        else: wet[shift:]+=g*mix[:-shift,::-1]
    wet=sosfilt(butter(2,7300,fs=SR,output='sos'),wet,axis=0)
    wet*=.77/max(.12,np.max(np.abs(wet)))
    if not loops:
        fade=int(.8*SR);wet[-fade:]*=np.linspace(1,0,fade)[:,None]
    pcm=(wet*32767).astype('<i2')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','64k','-metadata','title='+name,str(out/(name+'.mp3'))],input=pcm.tobytes(),check=True)
    print(name,round(length,2),'sec')
Am=(45,[60,64,69]);F=(41,[60,65,69]);C=(48,[60,64,67]);G=(43,[59,62,67]);Dm=(50,[62,65,69]);E=(40,[59,64,68]);Em=(40,[59,64,67]);D=(50,[62,66,69])
menu=[[(0,76,1.4),(1.5,74,.5),(2,72,1.7)],[(0,69,1),(1,72,.75),(2,77,1.7)],[(0,76,1.7),(2,72,.75),(3,74,.7)],[(0,71,1.5),(2,67,1.6)],[(0,69,.75),(1,72,.75),(2,76,1.8)],[(0,77,1.4),(2,76,.8),(3,72,.8)],[(0,74,1),(1,72,1),(2,69,1.8)],[(0,71,1),(1.5,68,.5),(2,69,1.7)],[(0,76,2.7),(3,79,.7)],[(0,81,1.5),(2,77,1.7)],[(0,79,1),(1,76,1),(2,72,1.8)],[(0,74,2.5)],[(0,77,1),(1,76,.8),(2,74,1.8)],[(0,72,1.5),(2,69,1.5)],[(0,71,1),(2,74,1)],[(0,76,2),(2.5,68,.8)]]
render('Moonlit-Hall',76,[Am,F,C,G,Am,F,Dm,E,Am,F,C,G,Dm,F,Em,E],menu,'menu')
battle=[[(0,72,.7),(.75,74,.7),(1.5,76,1),(3,72,.8)],[(0,74,1.6),(2,72,.7),(3,69,.8)],[(0,77,1),(1,76,.7),(2,74,1.7)],[(0,71,1),(1,68,.6),(2,69,1.8)],[(0,76,1.5),(2,79,.7),(3,81,.8)],[(0,77,1.6),(2,76,.7),(3,72,.7)],[(0,74,1),(1,71,.7),(2,67,1.7)],[(0,68,1.4),(2,71,.9),(3,76,.7)],[(0,81,1),(1.5,79,.75),(2.5,76,1)],[(0,77,1.8),(2,69,1.5)],[(0,74,.8),(1,76,.8),(2,77,.8),(3,74,.8)],[(0,76,2.8)],[(0,79,1.5),(2,76,1.5)],[(0,77,1),(1.5,74,1),(3,72,.8)],[(0,71,1),(1.5,74,.75),(2.5,76,.8)],[(0,68,1),(1.5,71,.8),(2.5,69,1.2)]]
render('The-Rat-Court',94,[Am,Dm,F,E,Am,F,G,E,Am,F,Dm,E,C,Dm,G,E],battle,'battle')
render('The-Heavens',88,[Dm,F,E], [[(0,74,3.7)],[(0,77,3.7)],[(0,76,3.5)]],'divine',False)
render('Crowned',85,[C,F,G,C,Am,F,G,C], [[(0,72,.7),(1,76,.7),(2,79,1.7)],[(0,81,2),(2,77,1.5)],[(0,74,1),(1,79,1),(2,83,1.5)],[(0,84,3)],[(0,81,1),(1,76,1),(2,72,1.5)],[(0,77,1),(1,81,2)],[(0,79,1),(1,83,2)],[(0,84,3)]],'victory')
render('Fallen-Crown',65,[Am,Dm,F,E,Am,F,Dm,Am], [[(0,76,1.5),(2,72,1.5)],[(0,74,1.5),(2,69,1.6)],[(0,72,3)],[(0,71,1),(2,68,1.5)],[(0,69,3)],[(0,72,1.8),(2,69,1.8)],[(0,65,1.8),(2,69,1.8)],[(0,69,3.2)]],'defeat')
render('An-Unfinished-Tale',72,[Dm,F,C,G], [[(0,74,1.4),(2,69,1.5)],[(0,72,2.8)],[(0,76,1),(1,74,1),(2,72,1.5)],[(0,71,2.6)]],'draw')
