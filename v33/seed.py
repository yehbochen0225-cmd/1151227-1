import sys,os,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'venue'))
os.environ['DATABASE_PATH']='/tmp/venue-online-seed.sqlite'
from app.main import app
from fastapi.testclient import TestClient
with TestClient(app) as c:
 def get(p): 
  r=c.get('/api/v1'+p,headers=h);r.raise_for_status();return r.json()
 def login(a):
  global h
  t=c.post('/api/v1/auth/demo',json={'account':a}).json()['token'];h={'Authorization':'Bearer '+t}
 login('admin')
 data={'profiles':{},'branches':{},'live':get('/live/sessions'),'tiers':get('/membership-tiers'),'policies':get('/deposit-policies')}
 for b in range(1,4):
  data['branches'][b]={p:get('/'+p+'?branch_id='+str(b)) for p in ['staff','assets','rooms','bookings','tips','payments','support','maintenance','risk','audit-logs','expenses','shifts','refunds','reports','settlements','rankings']}
 for a in ['member','member2','staff','repair','admin','reviewer','host1','host2','host3']:
  login(a);data['profiles'][a]=get('/auth/me')
  if a.startswith('member'):data['profiles'][a]['member']=get('/members/me')
 Path('dist/static/seed.js').write_text('window.VENUE_SEED='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';')
