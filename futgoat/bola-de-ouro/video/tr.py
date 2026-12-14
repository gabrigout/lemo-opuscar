import json,sys
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8")
import soundfile as sf; a,_=sf.read(sys.argv[1],dtype="float32")
segs,_=m.transcribe(a,language="pt",word_timestamps=True,beam_size=5)
W=[];S=[]
for s in segs:
    S.append({"s":round(s.start,2),"e":round(s.end,2),"t":s.text.strip()})
    for w in s.words: W.append({"w":w.word.strip(),"s":round(w.start,2),"e":round(w.end,2)})
json.dump({"segs":S,"words":W},open(sys.argv[2],"w"),ensure_ascii=False,indent=0)
for s in S: print(s["s"],s["e"],s["t"])
