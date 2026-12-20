from pathlib import Path
import json,hashlib,subprocess,concurrent.futures
root=Path('..')
out=Path('site')
media=out/'img'
media.mkdir(parents=True,exist_ok=True)
catalog=json.loads((out/'catalog.js').read_text().removeprefix('const catalog=').removesuffix(';'))
files=[(media/(key+'.png'),key) for item in catalog for key,label in item['v']]
assert [item['n'] for item in catalog]==list(range(1,len(catalog)+1))
assert len(set(key for path,key in files))==len(files)
assert all(len(item['v'])==1 and item['v'][0][1]=='方形' for item in catalog)
assert set(media.glob('*.png'))=={path for path,key in files}
def make(pair):
 path,key=pair
 dst=media/(key+'.png')
 assert hashlib.sha256(dst.read_bytes()+b'webp-320q74-544q78-fullq86-v1').hexdigest()[:14]==key, dst
 for size,q in [(320,74),(544,78),(0,86)]:
  dst=media/f'{key}-{size}.webp'
  if dst.exists() and dst.stat().st_size>1000:continue
  tmp=dst.with_suffix('.tmp')
  subprocess.run(['cwebp','-quiet','-q',str(q),*(['-resize',str(size),'0'] if size else []),str(path),'-o',str(tmp)],check=True)
  tmp.replace(dst)
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(make,files))
for ext in ['*.png','*-320.webp','*-544.webp','*-0.webp']:print(ext,sum(p.stat().st_size for p in media.glob(ext)))
