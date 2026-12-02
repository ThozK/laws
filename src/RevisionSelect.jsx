import React,{useEffect,useState} from 'react';
import {fetchLawRevisions,revisionDateLabel,revisionStatus,sortLawRevisions} from './lawRevisions.js';
export default function RevisionSelect({id,law,label,choice,disabled,active,onChoose}){
 const [rows,setRows]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 // Fetch only the small metadata list for visible columns. Never preload bodies.
 useEffect(()=>{
  if(!id||!active||disabled||rows!==null)return;
  const controller=new AbortController();setError('');
  fetchLawRevisions(id,controller.signal).then(values=>{if(!controller.signal.aborted)setRows(values);}).catch(e=>{if(!controller.signal.aborted)setError(e.message);});
  return()=>controller.abort();
 },[id,active,disabled,retry,rows]);
 const value=choice||law?.revision||'';
 const available=[...(rows||[])];
 if(law?.revision&&!available.some(row=>row.law_revision_id===law.revision))available.push({...law.revisionInfo,law_revision_id:law.revision});
 const sorted=sortLawRevisions(available);
 return <div className="law-version-control"><select className="law-version" aria-label={`${label}の施行日・版`} title="この列の過去・未施行の版を選ぶ。他の列の版は変わりません。" value={value} disabled={disabled||!id} onChange={e=>onChoose(e.target.value)}>
 {!value&&<option value="" disabled>施行日・版を選ぶ</option>}
 {rows===null&&!error&&<option disabled>版の一覧を読み込み中…</option>}
 {['未施行','現行','過去'].map(status=>{const values=sorted.filter(row=>revisionStatus(row)===status),display=status==='現行'?'現在':status;return values.length>0&&<optgroup key={status} label={display}>{values.map(row=><option key={row.law_revision_id} value={row.law_revision_id}>{revisionDateLabel(row)}（{display}）{row.amendment_enforcement_comment?` ${row.amendment_enforcement_comment}`:''}{row.amendment_law_num?` ／${row.amendment_law_num}`:''}</option>)}</optgroup>;})}
 </select>{error&&<span className="revision-error" role="alert">{error} <button onClick={()=>setRetry(v=>v+1)}>再試行</button></span>}</div>;
}
