import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deferOffscreenArticles,resumeArticleLayout} from '../src/offscreenRendering.js';
test('画面外描画の省略は実測した高さを保持し、全測定後にまとめて適用する',()=>{
 const events=[];
 const articles=[120.5,800,0].map(height=>({getBoundingClientRect(){events.push('read');return {height};},style:new Proxy({},{set(o,k,v){events.push('write');o[k]=v;return true;}})}));
 const pane={clientHeight:500,style:{contentVisibility:''},querySelectorAll(){return articles;}};
 assert.equal(deferOffscreenArticles([pane]),2);
 assert.deepEqual(events.slice(0,3),['read','read','read']);
 assert.equal(articles[0].style.containIntrinsicBlockSize,'120.5px');
 assert.equal(articles[1].style.contentVisibility,'auto');
 resumeArticleLayout([pane]);
 assert.equal(articles[1].style.contentVisibility,'visible');assert.equal(articles[1].style.containIntrinsicBlockSize,'');
});
test('非表示列や未対応ブラウザには描画省略を適用しない',()=>{
 const querySelectorAll=()=>{throw Error('must not measure hidden/unsupported pane');};
 assert.equal(deferOffscreenArticles([null,{clientHeight:0,style:{contentVisibility:''},querySelectorAll},{clientHeight:400,style:{},querySelectorAll}]),0);
});

test('三段表の条文の余白・境界線を仮の本文高さに二重加算しない',()=>{
 const article={style:{contentVisibility:''},ownerDocument:{defaultView:{getComputedStyle(){return {paddingTop:'12px',paddingBottom:'0px',borderTopWidth:'1px',borderBottomWidth:'0px'};}}},getBoundingClientRect(){return {height:240};}};
 const pane={clientHeight:500,style:{contentVisibility:''},querySelectorAll(){return [article];}};
 deferOffscreenArticles([pane]);assert.equal(article.style.containIntrinsicBlockSize,'227px');
});
