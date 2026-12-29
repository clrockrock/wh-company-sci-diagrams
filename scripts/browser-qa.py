"""Optional end-to-end acceptance. CHROME_PATH=/path/to/chrome python scripts/browser-qa.py [evidence-dir]"""
from pathlib import Path
import json,os,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
target=(root/'dist/交易架构图册.html').as_uri(); reports=[]
evidence=Path(sys.argv[1]).absolute() if len(sys.argv)>1 else root/'dist/evidence';evidence.mkdir(parents=True,exist_ok=True)
def read(n):return json.loads((root/'src/data'/(n+'.json')).read_text())
scenes=[(m+'/'+k+('/'+str(i+1) if i else ''),s) for m in ('orders','payments','messages') for k in ('er','sequence','lanes') for i,s in enumerate(read(m)[k])]
guides=read('integration');schema=read('schema')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,height in [(1440,900),(390,844),(320,700)]:
  for js in [True,False]:
   cx=b.new_context(java_script_enabled=js,offline=True,viewport={'width':width,'height':height})
   pg=cx.new_page();errors=[];online=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('request',lambda r:online.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
   pg.goto(target,wait_until='load');pg.evaluate("document.fonts.ready")
   pg.screenshot(path=str(evidence/f'{width}-{"interactive" if js else "noscript"}.png'))
   base=pg.locator('#reader' if js else '.paperDefault')
   assert base.is_visible()
   broken=pg.evaluate("() => [...document.querySelectorAll('.paperShell a[href^=\"#\"]')].filter(a=>!document.getElementById(a.getAttribute('href').slice(1))).map(a=>a.getAttribute('href'))")
   assert not broken,broken
   if not js:
    assert pg.locator('.paperRail a[href="#integration"]').is_visible() and pg.locator('.paperRail a[href="#review"]').is_visible()
   pg.locator('#release-trigger' if js else '.paperRail .versionTrigger').click()
   if js:
    assert pg.locator('#version-dialog').is_visible()
    assert pg.locator('#version-dismiss').evaluate('n=>n===document.activeElement')
    if width==1440: pg.screenshot(path=str(evidence/'history.png'))
    pg.keyboard.press('Escape');assert not pg.locator('#version-dialog').is_visible()
    pg.locator('#release-trigger').click();pg.locator('#version-dismiss').click()
   else:assert pg.locator('.paperPage:target h1').inner_text()=='版本日志'
   fields=0
   for key,s in scenes:
    pg.goto(target+'#'+key);where=pg.locator('#reader' if js else '.paperPage:target')
    figure=where.locator('#graph svg' if js else '.paperPlate:visible svg');
    assert figure.is_visible(),(key,width,js)
    assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(key,width,js,'overflow')
    cnt=where.locator('[data-column]').count();fields+=cnt
    assert cnt==sum(len(schema['tables'][t]['fields']) for t in schema['spreads'].get(key,[])),(key,cnt)
    # Compare user-facing content across both projections for every actual route.
    paper=pg.locator('[id="'+key+'"]')
    if js:
     for dynamic,static in [('#revBody','.paperRuleBody'),('#notes','.notes'),('#transcript','.paperText ol')]:
      left=pg.locator(dynamic).text_content().strip()
      right=paper.locator(static).text_content().strip()
      if dynamic=='#notes':right=right.removeprefix('读图要点')
      assert left==right,(key,dynamic,left[:80],right[:80])
     expected=pg.locator('#choiceBody').text_content().strip()
     got=paper.locator('.paperChoices ul').text_content().strip() if paper.locator('.paperChoices').count() else ''
     assert got==expected,(key,'choice parity')
     for dynamic,static in [('#related','.paperRelated'),('#localGuide','.paperInterfaces'),('#localRefs','.paperChecks')]:
      def urls(region,sel):return sorted(a.get_attribute('href') for a in region.locator(sel+' a[href]').all())
      assert urls(pg,dynamic)==urls(paper,static),(key,dynamic,'link parity')
     if width==1440:
      count=len(s.get('nodes',s['rows']))
      for observation in range(count):
       kind='node' if '/er' in key else 'step';hit=pg.locator('#graph [data-'+kind+'="'+str(observation)+'"]').first
       assert hit.count(),(key,kind,observation)
       hit.dispatch_event('click')
       assert pg.locator('#focusInfo').text_content()==paper.locator('[data-observation="'+str(observation)+'"]').text_content(),(key,'inspector parity',observation)
    else:
     # Check the independent source data, not just equality of two renderers.
     assert where.locator('.paperRules').is_visible() and where.locator('.paperRuleBody').is_visible()
     def check_strings(selector,strings):
      page_text=where.locator(selector).inner_text()
      for v in strings:
       if isinstance(v,str) and v: assert v in page_text,(key,selector,v)
     check_strings('.paperRuleBody',[v for r in s.get('review',[]) for v in r] if '/er' not in key else [v for name,fs,detail in s['nodes'] for v in [name,*fs,detail]])
     check_strings('.notes',[v for r in s.get('notes',[]) for v in r])
     if s.get('choices'):check_strings('.paperChoices',[v for r in s['choices'] for v in r])
     if '/er' in key and width<=850:
      where.locator('.paperComplete summary').click()
      assert where.locator('.paperComplete svg').is_visible()
      assert where.locator('.paperComplete svg [data-node]').count()==len(s['nodes'])
      assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(key,'complete diagram overflow')
      where.locator('.paperComplete summary').click()
     where.locator('.paperText summary').click()
     assert where.locator('.paperText ol').is_visible()
     where.locator('.paperObservations summary').click()
     assert where.locator('.paperObservation:visible').count()==len(s.get('nodes',s['rows']))
     check_strings('.paperObservations',[s['hints'][v] for v in s.get('hints',{})]+[s['bands'][v] for v in s.get('bands',{}) if v not in s.get('hints',{})])
     if key in ('orders/lanes','messages/sequence/4') and width==1440:
      where.locator('.paperRules').scroll_into_view_if_needed();pg.screenshot(path=str(evidence/('rules-'+key.replace('/','-')+'.png')))
    if js:
     pg.locator('#readText').click();assert pg.locator('#transcript').is_visible()
     pg.locator('#plotMode').click();assert figure.is_visible()
    if key=='orders/er' and js and width==1440:
     before=pg.locator('#graph').bounding_box()['width'];pg.locator('#plus').click();assert pg.locator('#graph').bounding_box()['width']>before;pg.locator('#reset').click()
     pg.locator('#graph [data-node="2"]').focus();pg.keyboard.press('Enter');assert pg.locator('#focusInfo .focusTitle').inner_text()=='商品明细'
     pg.locator('#phys-model .schema-card').first.scroll_into_view_if_needed();pg.screenshot(path=str(evidence/'physical.png'))
    if js and key=='payments/sequence' and width==1440:
     pg.locator('#graph [data-step="1"]').focus();pg.keyboard.press('Enter');assert pg.locator('#focusInfo .focusStep').inner_text()=='02'
   assert fields==190
   for g in guides:
    pg.goto(target+'#integration/'+g['id']);region=pg.locator('#guidePage' if js else '.paperPage:target')
    assert region.is_visible() and region.locator('h1').inner_text()==g['title'],(g['id'],width,js)
    assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(g['id'],width,js,'overflow')
   if not js:
    for key,s in scenes:
     if key.count('/')==1:
      pg.goto(target+'#'+key+'/1')
      assert pg.locator('[id="'+key+'"]').is_visible(),(key,'alias')
   pg.goto(target+'#review');assert pg.locator('#reviewPage' if js else '.paperPage:target').is_visible()
   pg.goto(target+'#integration')
   if not js:
    assert pg.locator('.paperPage:target .gBoundary').is_visible()
    assert pg.locator('.paperPage:target .taskCard').count()==37
    pg.locator('.paperPage:target .gJourneys summary').click()
    assert pg.locator('.paperPage:target .gJourneys nav').count()==4
   link=pg.locator(('#guidePage' if js else '.paperPage:target')+' a[href="#integration/enterprise-detail"]').last;link.click();assert pg.url.endswith('#integration/enterprise-detail')
   if js:
    pg.go_back();assert pg.url.endswith('#integration');pg.locator('#g-query').fill('发票');assert pg.locator('#guideResults a').count()>0
   assert not online and not errors,(online,errors)
   reports.append(dict(width=width,height=height,javascript=js,diagrams=len(scenes),guides=len(guides),columns=fields,online_requests=len(online),errors=errors));print(reports[-1],flush=True);cx.close()
 b.close()
(evidence/'browser-results.json').write_text(json.dumps(reports,indent=2))
