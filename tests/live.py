"""Run against a disposable local database with the server running. No external keys needed."""
import requests, uuid, subprocess,io,zipfile
url='http://127.0.0.1:3030/api/'
def client():
 s=requests.Session()
 s.headers.update({'X-CareerNova':'1'})
 return s
user=client()
def register(s):
 d=dict(email=uuid.uuid4().hex+'@example.invalid',password=uuid.uuid4().hex)
 r=s.post(url+'auth/register',json=d)
 assert r.ok,r.text
 return d,r.json()['key']
assert user.get(url+'state').status_code==401
d,key=register(user)
print('registered')
for ext in ['pdf','docx']:
 t='Senior engineer\nJava SQL React developer'
 r=user.post(url+'export/'+ext,json={'text':t})
 assert r.ok,r.text[:90]
 if ext=='pdf':
  assert b'Java SQL React developer' in subprocess.check_output(['pdftotext','-','-'],input=r.content)
 else: assert b'Java SQL React developer' in zipfile.ZipFile(io.BytesIO(r.content)).read('word/document.xml')
 res=user.post(url+'extract',files={'file':('resume.'+ext,r.content)})
 assert res.ok and 'Java SQL React developer' in res.json()['text'],res.text
 print(ext,'roundtrip OK')
assert not user.post(url+'extract',files={'file':('bad.pdf',b'hello')}).ok
state={'research':[{'name':'testing'}],'person':{'name':'Test'},'sheets':[{'rows':[]}],'interviews':[{'report':{'score':70}}],'tasks':[{'done':True}]}
payload={'state':state,'revision':0}
assert user.put(url+'state',json=payload).ok
assert user.put(url+'state',json=payload).status_code==409
alt=client()
register(alt)
assert 'testing' not in alt.get(url+'state').text
assert alt.delete(url+'state').ok
assert user.post(url+'auth/logout',json={}).ok
assert not user.get(url+'state').ok
assert user.post(url+'auth/login',json=d).ok
assert user.get(url+'state').json()['state']['interviews']==state['interviews']
reset={**d,'password':uuid.uuid4().hex,'recovery':key}
assert alt.post(url+'auth/reset',json=reset).ok
assert not user.get(url+'state').ok
assert not user.post(url+'auth/reset',json=reset).ok
assert alt.delete(url+'state').ok
print('ownership + concurrency + login + reset + revocation + deletion passed')
