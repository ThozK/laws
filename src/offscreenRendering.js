// Keep article DOM available to references and find-in-page, but let the browser
// skip layout/paint of offscreen descendants. Exact fallback heights preserve
// the aligned rows and scrollbar before an article is rendered again.
export function resumeArticleLayout(panes){
 for(const pane of panes)for(const article of pane?.querySelectorAll('section[data-article]')||[]){
  if(!('contentVisibility' in article.style))continue;
  article.style.contentVisibility='visible';
  article.style.containIntrinsicBlockSize='';
 }
}
export function deferOffscreenArticles(panes){
 const measurements=[];
 for(const pane of panes){
  if(!pane?.clientHeight||!('contentVisibility' in pane.style))continue;
  for(const article of pane.querySelectorAll('section[data-article]')){
   const style=article.ownerDocument?.defaultView?.getComputedStyle(article);
   const edges=['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'].reduce((sum,key)=>sum+(parseFloat(style?.[key])||0),0);
   // contain-intrinsic-block-size represents the content box, not its padding/border.
   const height=article.getBoundingClientRect().height-edges;
   if(Number.isFinite(height)&&height>0)measurements.push([article,height]);
  }
 }
 // Batch geometry reads above; avoid alternating layout reads and style writes.
 for(const [article,height] of measurements){
  article.style.containIntrinsicBlockSize=`${height}px`;
  article.style.contentVisibility='auto';
 }
 return measurements.length;
}
