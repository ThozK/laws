import {normalizeLawTitles} from './lawTitle.js';
export function selectedRevision(id,value){return id&&typeof value==='string'&&value.startsWith(id+'_')&&/^[A-Za-z0-9]+_\d{8}_[A-Za-z0-9]+$/.test(value)?value:'';}
export function revisionsFromURL(href,ids){try{const values=new URL(href).searchParams.get('revisions')?.split(',')||[];return ids.map((id,i)=>selectedRevision(id,values[i]));}catch{return ['','',''];}}
export function withRevisions(href,ids,choices){const url=new URL(href),values=ids.map((id,i)=>selectedRevision(id,choices[i]));if(values.some(Boolean))url.searchParams.set('revisions',values.join(','));else url.searchParams.delete('revisions');return url.href;}
export function matchesRevision(law,id,choice){return !!id&&law?.id===id&&(law.requestedRevision||'')===selectedRevision(id,choice);}
export function revisionStatus(info){return info?.current_revision_status==='UnEnforced'?'未施行':info?.current_revision_status==='CurrentEnforced'?'現行':'過去';}
export function revisionDateLabel(info){const date=info?.amendment_enforcement_date;if(info?.current_revision_status==='UnEnforced'&&/政令で定める日/.test(info.amendment_enforcement_comment||''))return '施行日未定';return date?`${date} ${info.current_revision_status==='UnEnforced'?'施行予定':'施行'}`:'施行日未定';}
export async function fetchLawRevisions(id,signal,fetcher=fetch){
 const r=await fetcher(`https://laws.e-gov.go.jp/api/2/law_revisions/${encodeURIComponent(id)}?response_format=json`,{signal});
 if(!r.ok)throw Error(`版の一覧を取得できませんでした（${r.status}）。`);
 const data=normalizeLawTitles(await r.json());
 return (data.revisions||[]).filter(v=>selectedRevision(id,v.law_revision_id));
}
// Newest dates first within future/current/past; unknown future dates stay first.
export function sortLawRevisions(rows){
 const rank={'未施行':0,'現行':1,'過去':2};
 const date=row=>revisionDateLabel(row)==='施行日未定'?(revisionStatus(row)==='未施行'?'9999-12-31':''):row.amendment_enforcement_date||'';
 return [...rows].sort((a,b)=>rank[revisionStatus(a)]-rank[revisionStatus(b)]||date(b).localeCompare(date(a))||String(b.law_revision_id).localeCompare(String(a.law_revision_id)));
}
