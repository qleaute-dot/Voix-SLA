# Ajoute papa3 (30 époques) au panneau n4 : mêmes prises XTTS que n4x, timbre papa3, « Essai H/I/J »
import json, os, subprocess
V="/root/voix"; B=f"{V}/n4"; P="/tmp/claude-0/-home-user-Voix-SLA/1c69338f-3c8e-524c-9834-35b5bd9a198c/scratchpad/publi/comparer"
items=json.load(open(f"{B}/items8.json")); man=json.load(open(f"{P}/manifest.json"))
files={"comparer/manifest.json":"comparer/manifest.json"}
paires=[p for p in man["paires"] if p["version"]!="n4p3"]
for it in items:
    grp=[]
    for r in range(3):
        s=f"{B}/out_p3/{it['id']}r{r}_0.wav"
        if not os.path.exists(s): continue
        os.makedirs(f"{P}/n4p3",exist_ok=True); k=f"{it['id']}r{r}"
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",s,"-ac","1","-b:a","128k",f"{P}/n4p3/{k}.mp3"],check=True)
        files[f"comparer/n4p3/{k}.mp3"]=f"comparer/n4p3/{k}.mp3"
        grp.append({"id":f"n4p3-{k}","texte":it["texte"],"vrai":None,"clone":f"n4p3/{k}.mp3","version":"n4p3","nomVersion":"Essai "+"HIJ"[r]})
    last=max(i for i,p in enumerate(paires) if p["texte"]==it["texte"])
    paires[last+1:last+1]=grp
man["paires"]=paires; json.dump(man,open(f"{P}/manifest.json","w"),ensure_ascii=False,indent=0)
json.dump(files,open(f"{V}/pipe/p3_files.json","w")); print(len(files)-1,"essais papa3 ajoutés")
