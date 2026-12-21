#!/usr/bin/env python3
"""Build the 3 image sizes + items.js for the stack page.
usage: build.py PIN_DIR URLS_TXT   (pins are named by the last part of their URL)"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = [("01","Pétad — Launch Party","poster"),("02","Hanamichi","manga"),("03","Mixtape Notes","photo"),
 ("04","Incompleteness","manga"),("05","Film Strip","photo"),("06","Wild Style","manga"),("07","Starburster","poster"),
 ("08","Smile Diary","photo"),("09","Red","manga"),("10","Headband","manga"),("11","Inked — The Fashion Issue","mag"),
 ("12","Man — Like a Boy","mag"),("13","Big Beat Elite","poster"),("14","Girl — 12","mag"),("15","Bleach Blond","photo"),
 ("16","I ♡ Waichi","poster"),("17","Libera","photo")]
def size(f):
    o = subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","csv=p=0",f]).decode().strip()
    w,h = o.split(",")[:2]; return int(w), int(h)
def ff(src, dst, vf, q):
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): return
    subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-vf",vf,"-q:v",str(q),dst], check=True)
def make(src, id):
    for d in "ft": os.makedirs(f"{ROOT}/img/{d}", exist_ok=True)
    ff(src, f"{ROOT}/img/f/{id}.jpg", "scale='min(1000,iw)':-2", 4)            # full, shown in focus / opened
    ff(src, f"{ROOT}/img/t/{id}.jpg", "scale='min(600,iw)':-2", 7)             # thumb, everything else
    return size(f"{ROOT}/img/f/{id}.jpg")
items = []
for id, title, cat in BASE:
    w, h = make(f"{ROOT}/img/{id}.jpg", id); items.append([id, title, cat, w, h])
if len(sys.argv) > 2:
    pin_dir, urls = sys.argv[1], sys.argv[2]
    n = 0
    for u in open(urls).read().split():
        f = os.path.join(pin_dir, u.rsplit("/",1)[1])
        if not os.path.exists(f) or os.path.getsize(f) < 1000: continue
        n += 1; id = f"p{n:03d}"
        w, h = make(f, id); items.append([id, f"Pin {n:03d}", "pin", w, h])
open(f"{ROOT}/items.js","w").write("window.ITEMS=" + json.dumps(items, ensure_ascii=False) + ";\n")
print(len(items), "items")
