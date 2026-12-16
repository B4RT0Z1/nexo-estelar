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
if a.language=='pt-BR':
    config=json.loads((a.model/'model/config.json').read_text(encoding='utf8'))
    if config.get('bos_token')!='>>pob<<':
        ap.error('Usar la copia brasileña del modelo con el marcador >>pob<<')
model=ct.Translator(str(a.model/"model"),device="cpu",compute_type="int8",intra_threads=3)
tok=sp.SentencePieceProcessor(model_file=str(a.model/"sentencepiece.model"))
protected=re.compile(r'(<<[^<>\n]*>>|<(?:<<[^<>]*>>|[^<>\n])*>|\{[^{}]*\}|%[\d.]*\$?[a-zA-Z]|\$\w+|\\[nt]|@[\w.]+@|https?://[^\s<>]+|\[[^\[\]\n]{1,90}\]|[\r\n\t]+|[<>]|\d+(?:[.,:/-]\d+)*%?)')
boundary=re.compile(r'(?<!\bMr\.)(?<!\bDr\.)(?<!\bLt\.)(?<!\b[A-Z]\.)(?<=[.!?])(\s+)(?=["\'(A-Z0-9])')
def fragments(s):
    for i,x in enumerate(protected.split(s)):
        if i%2:
            yield (False,x)
            continue
        for y in boundary.split(x):
            while len(y)>300 and ' ' in y[:300]:
                end=y.rindex(' ',0,300)+1
                yield part(y[:end])
                y=y[end:]
            yield part(y)
def part(s):
    return (len(s)<=300 and '_' not in s and bool(re.search('[a-zA-Z]{2}',s)),s)
def write(rows,f):
    if not rows:return
    parts=[list(fragments(r['english'])) for r in rows]
    keys=list(dict.fromkeys(s.strip() for row in parts for active,s in row if active))
    tr={}
    if keys:
        inputs=tok.encode(keys,out_type=str)
        results=model.translate_batch(inputs,beam_size=2,max_batch_size=48,max_decoding_length=480,replace_unknowns=True)
        for k,out in zip(keys,results):
            v=''.join(out.hypotheses[0]).replace('▁',' ').strip()
            if not v or re.search(r'[<>{}@%$\\\[\]\r\n_▁\ufffd\0]',v):continue
            if len(v)<len(k)*0.5 or len(v)>len(k)*2.5+10:continue
            if v.endswith('.') and k[-1] not in '.?!':v=v[:-1].rstrip()
            if v:tr[k]=v
    for r,row in zip(rows,parts):
        src=r['english']
        assert ''.join(s for _,s in row)==src
        text=''.join(s.replace(s.strip(),tr[s.strip()],1) if active and s.strip() in tr else s for active,s in row)
        if src==text or protected.findall(src)!=protected.findall(text):continue
        f.write(json.dumps(dict(id=r["id"],sha256=r["sha256"],draft=text,locale=a.language),ensure_ascii=False)+'\n')
    f.flush()
with open(a.pending,encoding="utf8") as src,open(a.output,'x',encoding='utf8') as f:
    batch=[]
    seen=0
    for line in src:
        r=json.loads(line)
        if r["reason"]=="pending" and not a.include_pending:continue
        if not re.search('[a-zA-Z]{2}',r['english']):continue
        if a.limit and seen>=a.limit:break
        seen+=1
        batch.append(r)
        if len(batch)==48:write(batch,f);batch=[]
    write(batch,f)
