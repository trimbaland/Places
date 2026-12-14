"""Read Places smooth records offline. The report excludes session IDs.
python3 tools/rd/quest_visits.py --day 2026-12-14 < smooth.json
Input is a JSON list of smooth documents or {id,data} wrappers.
"""
import argparse,json,sys
from datetime import date,datetime,timezone

def read_docs(rows):
    if isinstance(rows,dict):
        rows=rows.get('documents',rows.get('docs',rows))
        if isinstance(rows,dict):
            rows=[{'id':k,'data':v} for k,v in rows.items()]
    if not isinstance(rows,list):
        raise ValueError('Expected a list of smooth documents')
    # Running and final saves with the same document ID describe one visit.
    data={}
    for i,row in enumerate(rows):
        if not isinstance(row,dict):continue
        d=row.get('data',row)
        if not isinstance(d,dict) or not d.get('session') or not d.get('place'):continue
        if not isinstance(d.get('fps'),dict) or not isinstance(d.get('latePct'),dict):continue
        try:
            t=datetime.fromisoformat(d['at'].replace('Z','+00:00'))
            if t.tzinfo is None:continue
            t=t.astimezone(timezone.utc)
        except (TypeError,KeyError,ValueError,AttributeError):
            continue
        k=(d['session'],d['place'],row.get('id') or row.get('path') or str(i))
        if k not in data or t>data[k][0]:data[k]=(t,d)
    return sorted(data.values(),key=lambda r:r[0])

def compare(rows,day):
    docs=read_docs(rows)
    def values(d):
        return {'medianFps':d['fps'].get('p50'),'lowFpsP10':d['fps'].get('p10'),
            'lateMeanPct':d['latePct'].get('mean'),'lateP90Pct':d['latePct'].get('p90'),
            'worstMs':d.get('worstMs'),'edge':d.get('edge'),'calls':d.get('calls'),'triangles':d.get('tris')}
    def summary(t,d):
        out={'place':d['place'],'savedUtc':t.isoformat(),'seconds':d.get('seconds'),
             'hz':d.get('hz'),'savedOn':d.get('why'),**values(d)}
        # Match only when the device/browser string and target refresh rate agree.
        prev=next(((ts,p) for ts,p in reversed(docs) if ts<t and p['session']!=d['session']
            and p['place']==d['place'] and d.get('hz') and d.get('device')
            and p.get('hz')==d.get('hz') and p.get('device')==d.get('device')),None)
        if prev:
            ts,p=prev
            out['previousSession']={'savedUtc':ts.isoformat(),'seconds':p.get('seconds'),**values(p)}
        return out
    reports=[]
    by_session={}
    for t,d in docs:
        by_session.setdefault(d['session'],[]).append((t,d))
    for group in by_session.values():
        seen=set()
        for i,(t,d) in enumerate(group):
            if d['place']!='newyork' or t.date()!=day or not i:continue
            pt,pd=group[i-1]
            if pd['place']!='riad' or pt>=t:continue
            reports.append({'match':'adjacent saved visits in one session','visits':[summary(pt,pd),summary(t,d)]})
            seen.update((i-1,i))
        for i,(t,d) in enumerate(group):
            if i not in seen and t.date()==day and d['place'] in ('riad','newyork'):
                reports.append({'match':'unpaired','visits':[summary(t,d)]})
    return {'dayUTC':day.isoformat(),'results':sorted(reports,key=lambda x:x['visits'][0]['savedUtc']),
            'note':'Save times differ from arrival times. Missing or short visits may break the sequence. No battery, thermals, tracking latency or build ID recorded.'}

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--day',type=date.fromisoformat,required=True)
    args=cli.parse_args()
    json.dump(compare(json.load(sys.stdin),args.day),sys.stdout,indent=2,allow_nan=False)
    print()
