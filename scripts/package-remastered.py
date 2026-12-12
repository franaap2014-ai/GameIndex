#!/usr/bin/env python3
"""Package committed sources, and verify UPDATE overlay exactly reproduces FULL."""
import argparse,hashlib,json,subprocess,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DEFAULT_BASE='1a7268601e327c17eab56cee8d7128c28b49ed3a'
def git(*args): return subprocess.check_output(['git',*args],cwd=ROOT)
def safe(path):
 p=Path(path)
 return not (p.is_absolute() or '..' in p.parts or any(x in p.parts for x in ['.git','node_modules','.superpowers','__pycache__']) or p.suffix in ['.zip','.sqlite','.sqlite-shm','.sqlite-wal','.log'] or (p.name.startswith('.env') and p.name!='.env.example') or path.startswith('public/uploads/avatars/') and p.name!='.gitkeep')
def tree(rev):
 paths=git('ls-tree','-r','--name-only','-z',rev).decode().split('\0')
 return {p:git('show',rev+':'+p) for p in paths if p and safe(p)}
def digest(blob):return hashlib.sha256(blob).hexdigest()
def build(base,out):
 head=git('rev-parse','HEAD').decode().strip();base=git('rev-parse',base).decode().strip()
 before,after=tree(base),tree(head)
 changed={p:b for p,b in after.items() if before.get(p)!=b};deleted=sorted(set(before)-set(after))
 manifest={'product':'GameIndex Rebirth','baseCommit':base,'targetCommit':head,'schema':47,'productionApproved':False,'addedOrModified':{p:{'bytes':len(b),'sha256':digest(b)} for p,b in sorted(changed.items())},'deleted':deleted}
 out.mkdir(parents=True,exist_ok=True)
 for suffix,files in [('FULL',after),('UPDATE_ONLY',changed)]:
  with zipfile.ZipFile(out/f'GameIndex_Remastered_{suffix}.zip','w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
   for p,b in sorted(files.items()):z.writestr(p,b)
   z.writestr('PACKAGE_MANIFEST.json',json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
   if deleted:z.writestr('DELETED_FILES.txt','\n'.join(deleted)+'\n')
 # Read the produced ZIP, validate hashes, and prove patch(base) == full source tree.
 with zipfile.ZipFile(out/'GameIndex_Remastered_UPDATE_ONLY.zip') as z:
  assert z.testzip() is None
  overlay={**before,**{p:z.read(p) for p in changed}}
  for p in deleted:overlay.pop(p,None)
  assert overlay==after,'Update overlay does not reproduce FULL'
 with zipfile.ZipFile(out/'GameIndex_Remastered_FULL.zip') as z:
  assert z.testzip() is None
  assert all(z.read(p)==b for p,b in after.items())
 report={'baseCommit':base,'targetCommit':head,'fullFiles':len(after),'updateFiles':len(changed),'deletedFiles':len(deleted),'overlayVerified':True,'archives':{p.name:{'bytes':p.stat().st_size,'sha256':digest(p.read_bytes())} for p in sorted(out.glob('GameIndex_Remastered_*.zip'))}}
 (out/'PACKAGE_VERIFICATION.json').write_text(json.dumps(report,indent=2)+'\n')
 print(json.dumps(report,indent=2))
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--base',default=DEFAULT_BASE);parser.add_argument('--output',default=str(ROOT.parent/'outputs'/'rebirth'));args=parser.parse_args();build(args.base,Path(args.output).resolve())
