import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectedRevision,revisionsFromURL,withRevisions,matchesRevision,revisionDateLabel,revisionStatus,fetchLawRevisions,sortLawRevisions} from '../src/lawRevisions.js';
const id='506AC0000000069',future=id+'_20261225_000000000000000';
test('版の指定は同じ法令の履歴IDに限定し、別の法令への切替後は使わない',()=>{
 assert.equal(selectedRevision(id,future),future);assert.equal(selectedRevision('415AC0000000057',future),'');assert.equal(selectedRevision(id,id+'_bad'),'');
 assert.ok(matchesRevision({id,revision:future,requestedRevision:future},id,future));assert.ok(!matchesRevision({id,revision:future},id,future));assert.ok(matchesRevision({id},id,''));
});
test('URLには選んだ版を保存し、標準の版に戻すと指定を除去する',()=>{
 const ids=[id,null,null],url=withRevisions('https://example.test/?laws='+id+',,&other=1',ids,[future,'','']);
 assert.deepEqual(revisionsFromURL(url,ids),[future,'','']);assert.equal(new URL(url).searchParams.get('other'),'1');assert.ok(!new URL(withRevisions(url,ids,['','',''])).searchParams.has('revisions'));
});
test('未施行と過去を区別し、施行日が未定なら履歴IDの日付を確定日と扱わない',()=>{
 const info={current_revision_status:'UnEnforced',amendment_enforcement_date:null,law_revision_id:id+'_20270331_507AC0000000039',amendment_enforcement_comment:'政令で定める日'};
 assert.equal(revisionDateLabel(info),'施行日未定');assert.equal(revisionStatus(info),'未施行');assert.equal(revisionDateLabel({...info,amendment_enforcement_date:'2027-03-31'}),'施行日未定');assert.equal(revisionDateLabel({...info,amendment_enforcement_comment:null,amendment_enforcement_date:'2026-12-25'}),'2026-12-25 施行予定');assert.equal(revisionStatus({current_revision_status:'PreviousEnforced'}),'過去');
});
test('履歴取得は一覧APIだけを1回呼び、本文の先読みをしない',async()=>{
 const calls=[],controller=new AbortController(),fetcher=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>({revisions:[{law_revision_id:future},{law_revision_id:'other_20261225_000000000000000'}]})};};
 const rows=await fetchLawRevisions(id,controller.signal,fetcher);assert.equal(rows.length,1);assert.equal(calls.length,1);assert.ok(calls[0].url.includes('/law_revisions/'));assert.equal(calls[0].options.signal,controller.signal);
});

test('未施行・現在・過去の順、区分内は日付降順、施行日未定は未施行の先頭',()=>{
 const row=(key,status,date,comment)=>({law_revision_id:key,current_revision_status:status,amendment_enforcement_date:date,amendment_enforcement_comment:comment});
 const rows=[row('past1','PreviousEnforced','2024-01-01'),row('unknown','UnEnforced','2028-01-01','政令で定める日'),row('current','CurrentEnforced','2026-10-01'),row('future1','UnEnforced','2026-12-25'),row('past2','PreviousEnforced','2025-01-01'),row('future2','UnEnforced','2027-04-01')];
 assert.deepEqual(sortLawRevisions(rows).map(r=>r.law_revision_id),['unknown','future2','future1','current','past2','past1']);assert.equal(rows[0].law_revision_id,'past1');
});
