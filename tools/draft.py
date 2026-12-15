"""Borradores sin subir datos. Requiere sentencepiece y ctranslate2."""
import argparse,json,pathlib,re
import sentencepiece as sp
import ctranslate2 as ct
ap=argparse.ArgumentParser()
ap.add_argument("language",choices=["es-419","pt-BR"])
ap.add_argument("model",type=pathlib.Path)
ap.add_argument("pending")
ap.add_argument("output")
ap.add_argument("--limit",type=int,default=0)
ap.add_argument("--include-pending",action="store_true")
a=ap.parse_args()
model=ct.Translator(str(a.model/"model"),device="cpu",compute_type="int8",intra_threads=3)
tok=sp.SentencePieceProcessor(model_file=str(a.model/"sentencepiece.model"))
protected=re.compile(r'[<>{}@%$\\\[\]\r\n_]|https?://|[\x00-\x1f]')
def write(rows,f):
    if not rows:return
    chunks=[tok.encode(r['english'],out_type=str) for r in rows]
    res=model.translate_batch(chunks,beam_size=2,max_decoding_length=480)
    for r,out in zip(rows,res):
        text=tok.decode(out.hypotheses[0])
        src=r["english"]
        if not text or protected.search(text) or text==src:continue
        if re.findall(r'\d+',text)!=re.findall(r'\d+',src):continue
        if len(text)<len(src)*0.5 or len(text)>len(src)*2.5+10:continue
        f.write(json.dumps(dict(id=r["id"],sha256=r["sha256"],draft=text,locale=a.language),ensure_ascii=False)+'\n')
    f.flush()
with open(a.pending,encoding="utf8") as src,open(a.output,'x',encoding='utf8') as f:
    batch=[]
    seen=0
    for line in src:
        r=json.loads(line)
        if r["reason"]=="pending" and not a.include_pending:continue
        s=r['english']
        if protected.search(s) or not 2<len(s)<360 or not re.search('[a-z]',s):continue
        if a.limit and seen>=a.limit:break
        seen+=1
        batch.append(r)
        if len(batch)==48:write(batch,f);batch=[]
    write(batch,f)
