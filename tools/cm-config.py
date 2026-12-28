"""Polishes the Strapi editor UI: list labels show the section title instead of a random field."""
import json, urllib.request
B='http://127.0.0.1:1337'; PW=open('/home/claude/fx/cms/seed/.admin-password').read().strip()
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def req(m,p,d=None,t=None):
    r=urllib.request.Request(B+p,method=m,data=json.dumps(d).encode() if d is not None else None,headers={'Content-Type':'application/json',**({'Authorization':'Bearer '+t} if t else {})})
    return json.load(op.open(r))
t=req('POST','/admin/login',{'email':'admin@foxcode.test','password':PW})['data']['token']
main={'sections.hero':'title','sections.about':'title','sections.portfolio':'title','sections.expertise':'title','sections.key-services':'title',
 'sections.solutions':'title','sections.process':'title','sections.feature-split':'title','sections.industries':'title','sections.clients':'title',
 'sections.faq':'title','sections.contact':'title','elements.project':'title','elements.expertise-item':'title','elements.card':'title',
 'elements.process-phase':'title','elements.industry':'title','elements.client-card':'name','elements.faq-item':'question','elements.stat':'label',
 'elements.metric':'label','elements.service-card':'text','shared.link':'label'}
n=0
for uid,f in main.items():
    cfg=req('GET',f'/content-manager/components/{uid}/configuration',t=t)['data']['component']
    body={'settings':{**cfg['settings'],'mainField':f},'metadatas':cfg['metadatas'],'layouts':cfg['layouts']}
    req('PUT',f'/content-manager/components/{uid}/configuration',body,t); n+=1
print('configured',n,'components')
