import numpy as np, soundfile as sf, subprocess, sys
subprocess.run(['ffmpeg','-y','-v','error','-i','voz_raw.mp3','-ac','1','-ar','44100','raw.wav'],check=True)
x,sr=sf.read('raw.wav'); f=int(.01*sr); n=len(x)//f
db=20*np.log10(np.sqrt((x[:n*f].reshape(n,f)**2).mean(1))+1e-9); sil=db<-42
keep=np.ones(n,bool); i=0; MAX=36
while i<n:
    if sil[i]:
        j=i
        while j<n and sil[j]: j+=1
        if j-i>MAX: keep[i+MAX//2:j-MAX//2]=False
        i=j
    else: i+=1
y=np.concatenate([x[k*f:(k+1)*f] for k in range(n) if keep[k]]); sf.write('voz_trim.wav',y,sr)
subprocess.run(['ffmpeg','-y','-v','error','-i','voz_trim.wav','-af','atempo=1.06','-b:a','192k','voz_goat.mp3'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','voz_goat.mp3','-ac','1','-ar','16000','voz16.wav'],check=True)
print(len(x)/sr, len(y)/sr, len(y)/sr/1.06)
