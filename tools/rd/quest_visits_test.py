"""Fictional fixtures only. Keep the real smooth export out of Git."""
from quest_visits import compare,date
def doc(t,place,sess,key,hz=72):
    return dict(id=key,data=dict(at='2026-12-14T'+t+':00Z',place=place,session=sess,device='Quest QA',
        hz=hz,seconds=23,fps=dict(p50=71,p10=69),latePct=dict(mean=1.4,p90=3),worstMs=41.7))
D=date(2026,12,14)
rows=[doc('11:15','riad','a','1'),doc('11:18','newyork','a','2',90),
      doc('14:33','riad','b','3'),doc('14:34','riad','b','3'),doc('14:35','newyork','b','4')]
a=compare({'documents':list(reversed(rows))},D)
assert len(a['results'])==2
both=a['results'][-1]['visits']
assert len(both)==2 and both[0]['savedUtc'].endswith('14:34:00+00:00')
assert both[0]['previousSession']['medianFps']==71 and 'previousSession' not in both[1]
assert len(compare([rows[0],rows[-1]],D)['results'])==2
assert all(x['match']=='unpaired' for x in compare([rows[0],rows[-1]],D)['results'])
assert not compare([],D)['results']
assert not compare(rows,date(2026,12,13))['results']
assert len(compare([x['data'] for x in (rows[3],rows[4])],D)['results'])==1
assert len(compare([rows[3],doc('14:34','exeter','b','5'),rows[4]],D)['results'])==2
print('Visit reader passed for paired, unpaired, other place, repeats, different Hz, missing records and date filters.')

from json import dumps
aurora=doc('16:22','aurora','session-not-for-output','ship')
aurora['data'].update(ver='v79',cpuMs={'p50':6,'p90':11},gpuMs=None,scale={'p50':.86,'min':.74},
    hitches={'n':8,'worst':[{'s':2,'ms':112,'prog':1,'what':'arriving','session':'private-field'}]*7})
single=compare(rows+[aurora],D,'aurora')
assert len(single['results'])==1
v=single['results'][0]['visits'][0]
assert v['version']=='v79' and v['cpuMs']['p90']==11 and v['gpuMs'] is None and v['scale']['min']==.74
assert v['over100ms']==8 and len(v['worstEvents'])==6 and v['worstEvents'][0]['what']=='arriving'
assert not any(k in dumps(single) for k in ('private-field','session-not-for-output','Quest QA'))
assert both[0]['version'] is None and both[0]['over100ms'] is None
new=doc('16:55','riad','latest','last')
new['data'].update(ver='v79',gpuMs={'p50':10.7,'p90':12.8},hitches={'n':0,'worst':[]})
v=compare(rows+[new],D)['results'][-1]['visits'][0]
assert v['previousSession']['version'] is None and v['gpuMs']['p90']==12.8 and v['over100ms']==0
print('v79 optional timing fields, event filtering, older visits and single-place output passed.')
