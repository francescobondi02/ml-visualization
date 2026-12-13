'use strict';
// A shared lesson frame keeps the overview and focused foundations coherent.
// All numeric examples below are a small illustrative vocabulary, not GPT-2 parameters.
(() => {
const CONFIGS={
 tour:{title:'The transformer, at a glance',steps:[
  {id:'purpose',name:'The job',beats:[
   {lens:'WHY',scene:'purpose',phase:0,at:[0,6],say:'Language models need a way to <b>predict what comes next from context</b>. A GPT-style transformer turns the text so far into a probability distribution for the <b>next token</b>.'},
   {lens:'WHAT',scene:'purpose',phase:1,at:[0,6],say:'One pass predicts <b>one next token</b>. It does not plan a whole sentence at once. This overview follows the complete path; the next lessons explain <b>one part at a time</b>.'}]},
  {id:'tokens',name:'Build the input',beats:[
   {lens:'WHERE · WHAT',scene:'input',phase:0,at:[0],say:'At the <b>model entrance</b>, a tokenizer splits text into pieces and looks up their <b>token IDs</b>. A token can be a word, part of a word, punctuation, or other text. Here, each displayed word is one toy token.'},
   {lens:'HOW',scene:'input',phase:1,at:[1,2],say:'Each ID retrieves a <b>learned embedding vector</b>. In this GPT-style model, add a <b>learned position vector</b> to tell the model where the token sits. Now every position has a vector ready for the first block.'}]},
  {id:'blocks',name:'Build context',beats:[
   {lens:'WHERE · WHY',scene:'context',phase:0,at:[3],say:'Inside every block, <b>causal self-attention</b> lets a token gather information from <b>itself and earlier tokens</b>. “sat” can read “The” and “cat”; it cannot read the future “on” or “the”.'},
   {lens:'WHAT · HOW',scene:'context',phase:1,at:[4],say:'The <b>feed-forward network</b> then transforms each token independently, using the same learned weights at every position. <b>Residual additions</b> preserve the running state. Repeated blocks refine these contextual vectors. LayerNorm also belongs inside the blocks.'}]},
  {id:'probabilities',name:'Predict & repeat',beats:[
   {lens:'WHERE · HOW',scene:'prediction',phase:0,at:[5],say:'After the last block and final normalization, use the vector at the <b>last input position, “the”</b>. It has access to the whole visible prefix. A learned output projection scores <b>every vocabulary token</b>; softmax turns those scores into probabilities.'},
   {lens:'WHAT',scene:'prediction',phase:1,at:[6],say:'Choose a token from that distribution. Here we <b>choose the highest probability: “mat”</b>. Append “mat” and repeat to predict the token after it. These are illustrative probabilities; a real model may choose a different continuation.'}]},
  {id:'takeaways',name:'Takeaways',beats:[{lens:'',scene:'takeaways',at:[],say:''}]}
 ],recap:{title:'One path. One prediction at a time.',intro:'You now have the map. Next, understand each part in its own lesson.',ideas:[
 ['INPUT','Text becomes vectors.','Tokens have <strong>IDs</strong>. IDs retrieve learned <strong>embedding vectors</strong>.','Position information tells the model <mark>which token comes where</mark>.'],
 ['CONTEXT','Blocks refine each token.','Attention gathers <strong>visible context</strong>. The FFN transforms <strong>each token</strong>.','Residuals carry the running state through the stack.'],
 ['OUTPUT','Predict, append, repeat.','The final position produces <strong>scores for the entire vocabulary</strong>.','Choose one token, append it, and make the next prediction.']
 ],questions:[
 ['Context','Why use the last input position to predict the next token?',[
 [false,'Its token ID is the largest.','Token IDs are vocabulary labels, not measures of importance.'],
 [true,'Its contextual vector can use the entire visible prefix.','Correct. In causal attention, the final input position can read every position up to itself.'],
 [false,'All earlier token vectors are discarded before attention.','Earlier tokens supply information through attention; they are not discarded.']]],
 ['Flow','Does an attention block directly choose the next token?',[
 [true,'No. Blocks refine vectors; the final vocabulary projection and token selection come later.','Correct. Context building and vocabulary prediction are different stages.'],
 [false,'Yes. Each attention head chooses a word.','Heads produce vectors, not discrete word choices.'],
 [false,'Yes. The FFN only checks its spelling.','The FFN transforms token states. It does not check spelling.']]],
 ['Generation','After choosing “mat”, what happens next?',[
 [false,'The same probability distribution is reused for every remaining token.','The prefix changes, so the model must make a new prediction.'],
 [false,'The model already has a complete sentence hidden in one output.','A pass gives next-token scores, not a fixed complete sentence.'],
 [true,'Append “mat” and run the model to predict what follows it.','Correct. Generation repeats next-token prediction on the growing prefix.']]]
 ],footer:'Next: tokens and embeddings. Follow text all the way into its learned vectors.'}},
 tokens:{title:'Tokens and embeddings',steps:[
  {id:'where',name:'Where & why',beats:[
   {lens:'WHERE',scene:'entrance',phase:0,at:[0,1],say:'This lesson covers the <b>entrance to the transformer</b>: text becomes token IDs, then embedding vectors. Position information and attention come <b>after this handoff</b>.'},
   {lens:'WHY',scene:'entrance',phase:1,hold:true,at:[0,1],say:'The transformer works with <b>vectors of numbers</b>, not raw characters. Tokenization defines the text pieces. The embedding table gives each piece a <b>trainable numerical representation</b>.'}]},
  {id:'tokenize',name:'Split the text',beats:[
   {lens:'WHAT',scene:'split',phase:0,at:[0],say:'A <b>tokenizer</b> splits text using a fixed vocabulary and tokenization rules. In this toy example, <b>“The cat sat on the” becomes five tokens</b>. Spaces are part of real tokenization; we omit space markers here for readability.'},
   {lens:'HOW',scene:'split',phase:1,at:[0],say:'A token is <b>not always a whole word</b>. Our toy vocabulary also writes “purred” as <b>“purr” + “ed”</b>. Different tokenizers can split the same text differently. These displayed splits are illustrative, not exact GPT-2 tokenization.'}]},
  {id:'ids',name:'Assign IDs',beats:[
   {lens:'WHAT',scene:'ids',phase:0,at:[0],say:'Every vocabulary entry has a fixed <b>token ID</b>. “sat” has ID <b>73 in our toy vocabulary</b>. The ID is an address for lookup, <b>not a meaning score or a vector value</b>.'},
   {lens:'HOW',scene:'ids',phase:1,at:[0,1],say:'Look up IDs <b>independently for every text piece</b>, keeping their order. Repeated occurrences of the <b>same token entry</b> retrieve the same ID and initial embedding. Context will change token states <b>later, inside the transformer</b>.'}]},
  {id:'lookup',name:'Look up vectors',beats:[
   {lens:'WHERE · WHAT',scene:'lookup',phase:0,at:[1],say:'The <b>embedding table is a learned parameter matrix</b>. There is one row per vocabulary token. Token ID 73 selects the row for <b>“sat”</b>; the four shown numbers are that token’s <b>four toy embedding components</b>.'},
   {lens:'HOW',scene:'lookup',phase:1,at:[1],say:'Retrieve the <b>entire “sat” row</b>: [0.40, −0.20, 0.80, −0.50]. Lookup does not multiply the vector by 73. Training adjusts these components; individual components do <b>not have simple human labels</b> like “animal” or “action”.'}]},
  {id:'handoff',name:'Ready for position',beats:[
   {lens:'WHAT',scene:'sequence',phase:0,at:[1],say:'Repeat the lookup for <b>all five tokens</b>. Each token now has a vector of the <b>same width</b>. “sat” keeps the same four components you just saw. These are <b>initial embeddings, not contextual vectors yet</b>.'},
   {lens:'WHERE NEXT',scene:'sequence',phase:1,at:[2],say:'These embedding vectors are handed to the <b>position stage</b>. In the GPT-style model we follow, learned position vectors are added before the first block. This lesson ends <b>before that addition</b>; the position lesson will explain it separately.'}]},
  {id:'takeaways',name:'Takeaways',beats:[{lens:'',scene:'takeaways',at:[],say:''}]}
 ],recap:{title:'Pieces. Addresses. Learned vectors.',intro:'Three different things. Keep their roles separate.',ideas:[
 ['TOKEN','A piece of text.','A token can be a word, a <strong>word fragment</strong>, or punctuation.','Splits depend on the <strong>tokenizer and its vocabulary</strong>.'],
 ['ID','An address, not a feature.','The token ID identifies a <strong>vocabulary entry</strong>.','Its magnitude does <mark>not measure meaning</mark>. It selects an embedding row.'],
 ['EMBEDDING','A learned starting vector.','The embedding row is a <strong>trainable model parameter</strong>.','The same token starts with the same embedding. <strong>Position and context come next.</strong>']
 ],questions:[
 ['Identity','The same “cat” token entry occurs at two positions. What is shared at embedding lookup?',[
 [false,'Only the spelling; both IDs and embeddings must change.','A fixed tokenizer assigns the same ID to the same token entry.'],
 [true,'The same token ID and initial embedding, before position and context.','Correct. Position additions and contextual processing can distinguish the occurrences later.'],
 [false,'Its final contextual vector must also stay identical.','Initial embeddings match. Different positions and visible context can produce different later states.']]],
 ['Parameters','Two tokens have neighboring IDs. What can you infer about their embeddings?',[
 [true,'Nothing about their similarity from the IDs alone.','Correct. IDs address vocabulary rows. Learned embedding values determine vector relationships.'],
 [false,'Their embeddings must have similar values.','Neighboring row addresses do not require neighboring vector values.'],
 [false,'One embedding is a scaled copy of the other.','Lookup retrieves independent learned rows; ID magnitude does not scale the vector.']]],
 ['Learning','With a fixed tokenizer, what usually changes during model training?',[
 [false,'Each token’s ID is reassigned after every example.','The tokenizer and its vocabulary IDs can stay fixed while model parameters learn.'],
 [false,'The tokenizer writes a human meaning label into each vector component.','Components are learned numbers, not a hand-written list of semantic labels.'],
 [true,'The learned values in the embedding table, along with other model parameters.','Correct. Training updates parameters; embedding rows are part of those parameters.']]]
 ],footer:'Next in the chapter: position information. Self-attention is already available if you want to continue exploring.'}}
};
const id=document.body.dataset.lesson,lesson=CONFIGS[id],STEPS=lesson.steps,C=INK.C;
const $=id=>document.getElementById(id),app=$('app'),cv=$('stage'),ctx=cv.getContext('2d');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,b)=>INK.ease(clamp((t-a)/(b-a))),lerp=(a,b,t)=>a+(b-a)*t;
const WORDS=['The','cat','sat','on','the'],IDS=[11,42,73,19,8];
const EMB=[[.1,-.3,.6,.2],[.8,.1,-.3,.6],[.4,-.2,.8,-.5],[-.3,.4,.2,.8],[.1,-.1,.9,-.6]];
let step=0,beat=0,p=0,playing=false,last=0,L,S=1,DPR=1,W=770,H=440,OX=0,OY=0,texts=[];
const RM=matchMedia('(prefers-reduced-motion: reduce)'),current=()=>STEPS[step].beats[beat];
const still=()=>RM.matches||current().hold||current().scene==='takeaways';
const prog=()=>setProg(STEPS[step].beats.length,beat,RM.matches?1:p,b=>start(step,b));
const label=(s,x,y,c=C.mute,px=14,a=1,align='center',kind='label')=>INK.text(ctx,String(s),x,y,px,c,{weight:600,alpha:a,align,kind,fit:[0,0,W,H]});
ctx.rec=(s,[x,y,w,h],px,kind)=>{const r=cv.getBoundingClientRect();texts.push({s,x:r.left+OX+x*S,y:r.top+OY+y*S,w:w*S,h:h*S,px:px*S,kind});};
// Matte surfaces keep contrast steady. Motion belongs to the information, not the borders.
function panel(x,y,w,h,c=C.q,a=1){ctx.save();ctx.globalAlpha=a;INK.rr(ctx,x,y,w,h,7);ctx.fillStyle=INK.rgba(c,.045);ctx.fill();ctx.strokeStyle=INK.rgba(c,.5);ctx.lineWidth=1.2;ctx.stroke();ctx.restore();}
function wire(x,y,xx,yy,c=C.q,a=1){INK.wire(ctx,x,y,xx,yy,{color:c,alpha:a});}
function beam(x,y,xx,yy,t,c=C.q){wire(x,y,xx,yy,c,.2);const u=seg(t,0,.85);ctx.save();ctx.lineWidth=2;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(lerp(x,xx,u),lerp(y,yy,u));ctx.stroke();ctx.restore();}
function chip(s,x,y,c=C.fg,a=1,width=72){panel(x-width/2,y-20,width,40,c,a);label(s,x,y,c,16,a);}
function heading(title,note){label(title,W/2,102,C.fg,19);if(note)label(note,W/2,129,C.mute,14);}
function vector(v,x,y,c=C.q,a=1,cw=43){v.forEach((n,j)=>{panel(x+(j-2)*cw,y-19,cw-4,38,c,a);label(n.toFixed(2).replace('-','−'),x+(j-1.5)*cw-2,y,c,14,a);});INK.vectorFrame(ctx,x-2*cw,y-19,4*cw-4,38,{color:c,alpha:a});}
// A small, consistent line-icon vocabulary. Icons always accompany a text label.
function icon(name,x,y,c=C.mute,size=16){
 ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(size/20,size/20);ctx.strokeStyle=c;ctx.lineWidth=1.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
 if(name==='text'){ctx.moveTo(3,4);ctx.lineTo(17,4);ctx.moveTo(3,9);ctx.lineTo(15,9);ctx.moveTo(3,14);ctx.lineTo(11,14);}
 else if(name==='table'){ctx.rect(2,3,16,14);ctx.moveTo(2,8);ctx.lineTo(18,8);ctx.moveTo(2,12);ctx.lineTo(18,12);ctx.moveTo(7,3);ctx.lineTo(7,17);}
 else if(name==='blocks'){ctx.rect(3,7,12,11);ctx.moveTo(6,7);ctx.lineTo(6,3);ctx.lineTo(18,3);ctx.lineTo(18,14);ctx.moveTo(3,12);ctx.lineTo(15,12);}
 else if(name==='predict'){ctx.moveTo(3,17);ctx.lineTo(3,5);ctx.moveTo(8,17);ctx.lineTo(8,9);ctx.moveTo(13,17);ctx.lineTo(13,12);ctx.moveTo(15,3);ctx.lineTo(19,3);ctx.lineTo(19,7);ctx.moveTo(19,3);ctx.lineTo(13,9);}
 else if(name==='lock'){ctx.rect(4,9,12,9);ctx.moveTo(6,9);ctx.lineTo(6,6);ctx.bezierCurveTo(6,0,14,0,14,6);ctx.lineTo(14,9);}
 ctx.stroke();ctx.restore();
}
// Four equal cells stand for vector components, not four text tokens or magnitudes.
// The name stays outside the brackets. Attention adds a frame; it does not add dimensions.
function miniVector(name,x,y,c=C.q,a=1,context=0){
 INK.tokenVector(ctx,name,x,y,{color:c,alpha:a,context,fit:[0,0,W,H]});
}
function curvePoint(sx,sy,cx,cy,ex,ey,u){return [(1-u)*(1-u)*sx+2*(1-u)*u*cx+u*u*ex,(1-u)*(1-u)*sy+2*(1-u)*u*cy+u*u*ey];}
function curve(sx,sy,cx,cy,ex,ey,u,c=C.q){ctx.save();ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<=36;i++){const [x,y]=curvePoint(sx,sy,cx,cy,ex,ey,u*i/36);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();}
function rail(at){
 if(current().scene==='purpose')at=[0,1,2,3,4,5,6];
 label('MODEL ARCHITECTURE',24,10,C.mute,11,1,'left');
 label('Green underline = the part being explained',W-24,10,C.mute,11,1,'right');
 const x=24,iw=W*.4,bx=x+iw+30,bw=W*.27,px=bx+bw+30,pw=W-px-24;
 // Every part uses exactly the same active treatment, independent of its parent group.
 const parts=(names,indices,left,width)=>names.forEach((name,i)=>{
  const cw=width/names.length,cx=left+(i+.5)*cw,on=at.includes(indices[i]);
  label(name,cx,59,on?C.q:C.mute,13);
  if(on){ctx.strokeStyle=C.q;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(cx-cw/2+9,69);ctx.lineTo(cx+cw/2-9,69);ctx.stroke();}
 });
 panel(x,25,iw,48,C.mute,.65);icon('text',x+17,39,C.mute,14);label('Input preparation',x+34,39,C.mute,12,1,'left');
 parts(['Tokens','Embeddings','Position'],[0,1,2],x,iw);
 wire(x+iw+3,49,bx-3,49,C.mute,.5);
 panel(bx,25,bw,48,C.mute,.65);icon('blocks',bx+17,39,C.mute,14);label('Repeated blocks',bx+34,39,C.mute,12,1,'left');
 parts(['Attention','FFN'],[3,4],bx,bw);
 wire(bx+bw+3,49,px-3,49,C.mute,.5);
 panel(px,25,pw,48,C.mute,.65);icon('predict',px+16,39,C.mute,14);label('Prediction',px+31,39,C.mute,12,1,'left');
 parts(['Scores','Next token'],[5,6],px,pw);
}
function words(y,ids=false,phase=1){const gap=Math.min(118,(W-90)/5);WORDS.forEach((s,i)=>{const x=W/2+(i-2)*gap,a=seg(phase,i*.07,.38+i*.07);chip(ids?IDS[i]:s,x,y,i===2?C.q:C.fg,a,76);});}
function embeddingTable(alpha=1){
 const tx=W*.08,ty=H*.4,cw=39,rowH=47,tableW=270,selectedY=ty+2*rowH;
 panel(tx-12,ty-28,tableW+24,rowH*3+38,C.mute,.7*alpha);
 label('ID / token',tx+40,ty-13,C.mute,12,alpha);label('embedding components',tx+184,ty-13,C.mute,12,alpha);
 [0,1,2].forEach(i=>{const y=ty+rowH*i+17,on=i===2;if(on)panel(tx-6,y-22,tableW+12,44,C.q,alpha);label(IDS[i]+' · '+WORDS[i],tx+39,y,on?C.q:C.fg,14,alpha);EMB[i].forEach((v,j)=>{panel(tx+95+j*cw,y-13,36,26,on?C.q:C.mute,alpha);label(v.toFixed(2).replace('-','−'),tx+113+j*cw,y,on?C.q:C.mute,13,alpha);});INK.vectorFrame(ctx,tx+95,y-13,3*cw+36,26,{color:on?C.q:C.mute,alpha});});
 return {tx,ty,cw,rowH,tableW,selectedY};
}
function lookupPointer(g,progress,alpha=1){
 const x=lerp(W*.77,g.tx+g.tableW+73,progress),y=lerp(H*.47,g.selectedY+17,progress);
 chip('ID 73',x,y,C.q,alpha,88);wire(x-47,y,g.tx+g.tableW+15,g.selectedY+17,C.q,progress*alpha);
}
const DRAW={
 purpose(b,t){
  heading(b.phase?'One prediction. Then another.':'What should come next?','Labeled cards are token vectors moving through the same block stack');
  const top=H*.4,gap=32,xs=[W*.32,W*.49,W*.66],sy=top+4*gap,u=b.phase?1:seg(t,.05,.77);
  xs.forEach((x,i)=>{panel(x-39,top-17,78,gap*4+34,C.q,.75);label('Block '+(i+1),x,top-31,C.mute,13);});
  WORDS.forEach((word,i)=>{const y=top+i*gap;label(word,W*.09,y,C.fg,15);wire(W*.14,y,W*.73,y,C.q,.17);miniVector(word,lerp(W*.19,W*.71,u),y,C.q,1);});
  const a=b.phase?1:seg(t,.75,.92);wire(W*.75,sy,W*.84,sy,C.out,a);
  if(b.phase){
   const v=seg(t,.04,.9),x=lerp(W*.89,W*.09,v),y=lerp(sy,sy+42,v);
   chip('mat',x,y,C.out,1,lerp(78,72,v));
   label('Append the chosen token. The next pass will include “mat”.',W/2,H-24,C.fg,14);
  }else{chip('mat',W*.89,sy,C.out,a,78);label('next token',W*.89,sy+32,C.mute,13,a);label('Every block refines the states. The last position predicts what follows.',W/2,H-24,C.fg,14);}

 },
 input(b,t){
  heading(b.phase?'A vector at every input position':'Text becomes an ordered sequence','The same toy prefix throughout this overview');
  const gap=Math.min(118,(W-90)/5),xs=WORDS.map((_,i)=>W/2+(i-2)*gap),top=H*.42;
  WORDS.forEach((word,i)=>chip(word,xs[i],top,i===2?C.q:C.fg,1,76));
  if(!b.phase){
   WORDS.forEach((word,i)=>{const u=seg(t,.05+i*.1,.45+i*.1),y=lerp(top+24,H*.73,u);wire(xs[i],top+23,xs[i],H*.73-23,C.q,.25);if(u>0)chip('ID '+IDS[i],xs[i],y,C.q,1,80);});
   label('IDs identify vocabulary entries. They are not vector components.',W/2,H-24,C.fg,14);
  }else{
   WORDS.forEach((word,i)=>{const a=seg(t,i*.04,.45+i*.04),v=seg(t,.48+i*.03,.78+i*.03),y=lerp(H*.73,H*.65,a);
    wire(xs[i],top+23,xs[i],y-25,C.q,.3);panel(xs[i]-lerp(40,55,a),y-lerp(20,27,a),lerp(80,110,a),lerp(40,54,a),C.q);
    label('ID '+IDS[i],xs[i],y,C.q,16,1-seg(a,0,.35));label('embedding',xs[i],y-12,C.q,13,seg(a,.4,.8));label('+ position vector',xs[i],y+12,C.slot,12,v);
    if(v>0)miniVector(word,xs[i],lerp(y+27,H*.85,v),C.q,v);
   });
   label('Embedding + learned position vector · then into the first block',W/2,H-16,C.fg,14);
  }
 },
 context(b,t){
  if(!b.phase){
   heading('Attention gathers visible context','Names identify tokens. Bracketed cells represent their vectors.');
   const gap=Math.min(118,(W-90)/5),yy=H*.43,xs=WORDS.map((_,i)=>W/2+(i-2)*gap),outY=H*.78;
   [0,1,2].forEach(i=>{const u=seg(t,.05+i*.13,.54+i*.13),sx=xs[i],ex=W/2,cy=yy+40;
    curve(sx,yy+14,sx,cy,ex,outY-32,u,C.q);
    if(u>0&&u<.98){const [x,y]=curvePoint(sx,yy+14,sx,cy,ex,outY-32,u);miniVector(WORDS[i],x,y,C.q,1);}
   });
   xs.forEach((x,i)=>{
    miniVector(WORDS[i],x,yy,i>2?C.mask:C.q,i>2?.45:1);
    if(i>2){icon('lock',x,yy+31,C.mask,14);label('masked',x,yy+50,C.mask,12);}
    else label(i===2?'current state':'earlier state',x,yy-34,C.mute,12);
   });
   const updated=seg(t,.55,.91);miniVector('sat',W/2,outY,C.q,.55+.45*updated,updated);
   label('Four schematic components per vector · the frame marks context added by attention',W/2,H-17,C.fg,14);
  }else{
   heading('Each token passes through the same FFN','All inputs now carry context · illustrative neurons · LayerNorm omitted');
   const top=Math.max(H*.43,188),gap=Math.min(44,(H-top-65)/4),inputX=W*.16,nx=[W*.38,W*.49,W*.6],addX=W*.7,outputX=W*.91;
   const morph=seg(t,0,.18),move=seg(t,.18,.38),network=seg(t,.38,.5),compute=clamp((t-.45)/.55),context=seg(t,.18,.33);
   const oldTop=H*.43,oldGap=Math.min(118,(W-90)/5),oldXs=WORDS.map((_,i)=>W/2+(i-2)*oldGap),oldOut=H*.78;
   [0,1,2].forEach(i=>curve(oldXs[i],oldTop+14,oldXs[i],oldTop+40,W/2,oldOut-32,1,INK.rgba(C.q,1-morph)));
   miniVector('sat',oldXs[2],oldTop,C.q,1-morph);
   oldXs.forEach((x,i)=>{
    if(i>2){ctx.save();ctx.globalAlpha=1-morph;icon('lock',x,oldTop+31,C.mask,14);ctx.restore();label('masked',x,oldTop+50,C.mask,12,1-morph);}
    else label(i===2?'current state':'earlier state',x,oldTop-34,C.mute,12,1-morph);
   });
   panel(W*.32,top-20,W*.34,gap*4+40,C.q,.65*network);
   label('Contextual vectors',inputX-14,top-46,C.mute,13,network);label('Same FFN weights',W*.49,top-46,C.q,13,network);label('Add back',addX,top-46,C.mute,12,network);label('Updated states',outputX-12,top-46,C.mute,12,network);
   WORDS.forEach((word,i)=>{
    const y=top+i*gap,u=seg(compute,i*.07,.55+i*.07),r=seg(compute,.4+i*.07,.7+i*.07);
    const sx=i===2?W/2:oldXs[i],sy=i===2?oldOut:oldTop,ix=lerp(sx,inputX,move),iy=lerp(sy,y,morph);
    miniVector(word,ix,iy,i>2&&morph<.5?C.mask:C.q,i>2?lerp(.45,1,morph):1,i===2?1:context);
    wire(inputX+62,y,nx[0]-10,y,C.q,.3*network);
    // The same framed contextual vector travels along its residual route as well.
    ctx.save();ctx.strokeStyle=INK.rgba(C.mute,.5*network);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(inputX+64,y);ctx.lineTo(W*.28,y);ctx.lineTo(W*.28,y-15);ctx.lineTo(addX,y-15);ctx.lineTo(addX,y);ctx.stroke();ctx.restore();
    const counts=[2,3,2];
    for(let layer=0;layer<2;layer++)for(let a=0;a<counts[layer];a++)for(let b=0;b<counts[layer+1];b++){
     const sy=y+(a-(counts[layer]-1)/2)*8,ey=y+(b-(counts[layer+1]-1)/2)*8;
     ctx.strokeStyle=INK.rgba(C.q,network*(.12+.5*seg(u,layer*.2,.5+layer*.2)));ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(nx[layer],sy);ctx.lineTo(nx[layer+1],ey);ctx.stroke();
    }
    counts.forEach((count,layer)=>{for(let j=0;j<count;j++){ctx.beginPath();ctx.arc(nx[layer],y+(j-(count-1)/2)*8,2.5,0,Math.PI*2);ctx.fillStyle=INK.rgba(C.q,network*(.25+.75*seg(u,layer*.2,.4+layer*.2)));ctx.fill();}});
    wire(nx[2]+8,y,addX-12,y,C.q,network*(.25+.75*r));panel(addX-11,y-11,22,22,C.fg,network);label('+',addX,y,C.fg,16,network);
    wire(addX+14,y,outputX-110,y,C.q,r);miniVector(word,outputX,y,C.q,r,1);
   });
   label('The context frame stays attached. The FFN transforms each vector; its original is added back.',W/2,H-18,C.fg,14);
  }
 },
 prediction(b,t){
  heading(b.phase?'Choose “mat”. Extend the prefix.':'The final position predicts the next token','Illustrative probabilities · a real model scores its entire vocabulary');
  const x=W*.13,y=H*.57,mx=W*.39;
  miniVector('the',x+12,y,C.q,1,1);label('last input position',x,y+36,C.mute,13);
  wire(x+80,y,mx-67,y,C.q,.4);panel(mx-64,y-37,128,74,C.out);icon('predict',mx,y-18,C.out,17);label('Score + softmax',mx,y+13,C.out,14);
  const u=b.phase?1:seg(t,.03,.38);if(u>0&&u<.98)miniVector('the',lerp(x+35,mx,u),y,C.q,1,1);
  const candidates=[['mat',.62],['floor',.18],['rug',.12],['other tokens',.08]],rx=W*.7,top=H*.4;
  wire(mx+67,y,rx-90,y,C.out,.4);
  candidates.forEach(([word,v],i)=>{const yy=top+i*34,a=b.phase?1:seg(t,.3+i*.08,.54+i*.08);label(word,rx-12,yy,C.fg,14,1,'right');panel(rx,yy-10,W*.17,20,C.mute,.3);
   ctx.save();ctx.beginPath();ctx.rect(rx,yy-11,W*.17*a,22);ctx.clip();ctx.fillStyle=INK.rgba(C.out,i===0?.8:.3);INK.rr(ctx,rx,yy-10,W*.17*v,20,4);ctx.fill();ctx.restore();label(Math.round(v*100)+'%',W*.93,yy,C.out,14,a);
  });
  if(b.phase){const v=seg(t,.04,.9);ctx.font=INK.font(17,600);const width=ctx.measureText('The cat sat on the').width,start=(W-width-90)/2,end=start+width+51,x=lerp(rx-40,end,v),y=lerp(top,H*.91,v);
   label('The cat sat on the',start,H*.91,C.fg,17,seg(t,.02,.15),'left');if(v>0)chip('mat',x,y,C.out,1,78);
  }else label('One probability for every vocabulary entry. Then select a token.',W/2,H-22,C.fg,14);
 },
 entrance(b,t){
  heading(b.phase?'The model needs a learned numerical starting point':'At the entrance to the transformer','Toy example: “sat” · ID 73 · four learned embedding components');
  if(b.phase)t=1;
  const xs=[W*.14,W*.44,W*.79],y=H*.58;
  chip('sat',xs[0],y,C.fg,1,90);label('Text piece',xs[0],y+52,C.mute,14);
  icon('text',W*.28-31,y-34,C.mute,16);label('tokenize',W*.28+7,y-34,C.mute,12);wire(xs[0]+49,y,xs[1]-48,y,C.q,.4);chip('73',xs[1],y,C.q,seg(t,.18,.4),86);label('Token ID',xs[1],y+52,C.mute,14);
  icon('table',W*.6-30,y-34,C.mute,16);label('lookup',W*.6+9,y-34,C.mute,12);wire(xs[1]+49,y,xs[2]-92,y,C.q,.4);vector(EMB[2],xs[2],y,C.q,seg(t,.6,.88),44);label('Embedding vector',xs[2],y+52,C.mute,14);
  const first=seg(t,.02,.28),second=seg(t,.35,.65);
  if(first>0&&first<.98)chip('sat',lerp(xs[0]+20,xs[1],first),y,C.fg,1,64);
  if(second>0&&second<.98)chip('73',lerp(xs[1]+25,xs[2]-100,second),y,C.q,1,64);
  label(b.phase?'IDs are labels. Embeddings are the trainable vectors the model can work with.':'Tokenizer first · embedding lookup second · transformer blocks later',W/2,H-25,C.fg,14);
 },
 split(b,t){
  heading(b.phase?'Words can split into smaller pieces':'Keep the text pieces in order',b.phase?'A new example keeps the same “The” and “cat” tokens':'Illustrative tokenizer · space markers omitted');
  const cy=H*.47,y=H*.79,gap=Math.min(118,(W-80)/5);
  if(b.phase){
   const change=seg(t,0,.3),drop=seg(t,.3,.9),oldInput='The cat sat on the',input='The cat purred',pieces=['The','cat','purr','ed'];
   ctx.font=INK.font(24,600);const oldWidth=ctx.measureText(oldInput).width,width=ctx.measureText(input).width,frameWidth=lerp(oldWidth,width,change)+48;
   panel(W/2-frameWidth/2,cy-28,frameWidth,56,C.fg,.3);
   label(oldInput,W/2,cy,C.fg,24,.35*(1-change));label(input,W/2,cy,C.fg,24,change*(1-.65*drop));
   [0,1].forEach(i=>chip(WORDS[i],lerp(W/2+(i-2)*gap,W/2+(i-1.5)*gap,change),y,C.q,1,86));
   [2,3,4].forEach(i=>chip(WORDS[i],W/2+(i-2)*gap,y,C.q,1-change,86));
   let cursor=input.indexOf('purr');
   ['purr','ed'].forEach((word,j)=>{const index=input.indexOf(word,cursor);cursor=index+word.length;ctx.font=INK.font(24,600);const ww=ctx.measureText(word).width,start=W/2-width/2+ctx.measureText(input.slice(0,index)).width+ww/2,end=W/2+(j+.5)*gap,x=lerp(start,end,drop),yy=lerp(cy,y,drop),w=lerp(ww+10,86,drop);
    if(drop>0){panel(x-w/2,yy-20,w,40,C.q,drop);label(word,x,yy,C.q,lerp(24,16,drop),drop);}
   });
  }else{
   const input='The cat sat on the',u=seg(t,.08,.82);ctx.font=INK.font(24,600);const whole=ctx.measureText(input).width;
   panel(W/2-whole/2-24,cy-28,whole+48,56,C.fg,1-u*.7);label(input,W/2,cy,C.fg,24,1-u*.65);
   let cursor=0;
   WORDS.forEach((word,i)=>{const index=input.indexOf(word,cursor);cursor=index+word.length;ctx.font=INK.font(24,600);const width=ctx.measureText(word).width,start=W/2-whole/2+ctx.measureText(input.slice(0,index)).width+width/2,end=W/2+(i-2)*gap,x=lerp(start,end,u),yy=lerp(cy,y,u),w=lerp(width+10,86,u);
    panel(x-w/2,yy-20,w,40,C.q,u);label(word,x,yy,C.q,lerp(24,16,u),u);
   });
  }
  label(b.phase?'One word, “purred”, becomes two tokens: “purr” and “ed”.':'Five displayed words → five toy tokens. Real splits depend on the tokenizer.',W/2,H-17,C.fg,14);
 },
 ids(b,t){
  heading(b.phase?'The same vocabulary entry has the same ID':'An ID is an address, not a meaning score','Fixed toy vocabulary · these IDs are not GPT-2 token IDs');
  const vocabulary=[['cat',42],['sat',73],['mat',64]],cy=H*.55;
  vocabulary.forEach(([word,n],i)=>{const y=H*.4+i*52,a=b.phase?1:seg(t,.04+i*.12,.5+i*.12);chip(word,W*.22,y,word==='sat'?C.q:C.fg,1,100);wire(W*.3,y,W*.46,y,C.q,.3);if(a>0)chip('ID '+n,lerp(W*.32,W*.48+55,a),y,C.q,1,100);});
  panel(W*.72,cy-53,W*.22,106,C.mute);
  const old=b.phase?1-seg(t,0,.18):1;
  label('73 is not',W*.83,cy-25,C.fg,17,old);label('a magnitude',W*.83,cy+4,C.q,17,old);label('or a feature',W*.83,cy+31,C.mute,13,old);
  if(b.phase){
   [0,1].forEach(i=>{const u=seg(t,.18+i*.38,.5+i*.38),x=lerp(W*.48+55,W*.83,u),y=lerp(H*.4,cy-25+i*50,u);
    if(u>0){panel(x-42,y-20,84,40,C.q);label('cat · ID 42',x,y,C.q,13);}
   });label('same entry',W*.83,cy+72,C.mute,12,seg(t,.85,1));
  }
  label(b.phase?'Same initial embedding. Different positions and context can change later states.':'Use the ID to choose a row. Do not multiply the embedding by the ID.',W/2,H-27,C.fg,14);
 },
 lookup(b,t){
  heading(b.phase?'Retrieve the entire selected row':'One learned row for every vocabulary token','“sat” · ID 73 · four toy embedding components');
  const g=embeddingTable(),v=b.phase?1:seg(t,.05,.8);
  lookupPointer(g,v);
  if(b.phase){
   const y=H*.59,outX=W*.77,move=seg(t,.12,.82);
   wire(g.tx+g.tableW+15,g.selectedY+17,outX-100,y,C.q,.28);label('“sat” embedding',outX,y-49,C.q,16);
   EMB[2].forEach((n,j)=>{const sx=g.tx+113+j*g.cw,sy=g.selectedY+17,dx=outX+(j-1.5)*45-2,x=lerp(sx,dx,move),yy=lerp(sy,y,move)-Math.sin(move*Math.PI)*24;
    if(move>0){panel(x-20.5,yy-19,41,38,C.q);label(n.toFixed(2).replace('-','−'),x,yy,C.q,14);}
   });
   if(move>0){const xx=lerp(g.tx+113,outX-69.5,move),yy=lerp(g.selectedY+17,y,move)-Math.sin(move*Math.PI)*24;INK.vectorFrame(ctx,xx-20.5,yy-19,lerp(3*g.cw+41,176,move),38,{color:C.q});}
   label('same four learned values',outX,y+46,C.mute,14,seg(t,.15,.8));
  }else{
   icon('table',W*.77-112,H*.76,C.mute,18);label('ID 73 selects row “sat”',W*.77,H*.76,C.fg,14);
  }
  label('Rows are learned during training. Four components are shown for readability.',W/2,H-20,C.fg,14);
 },
 sequence(b,t){
  heading(b.phase?'Handoff: embeddings enter the position stage':'One initial embedding at every token position','The “sat” vector is unchanged from the lookup');
  const x=W*.24,top=Math.max(H*.44,192),rowH=Math.min(41,(H-top-65)/4),satY=top+2*rowH,move=b.phase?1:seg(t,.05,.6),handoff=b.phase?seg(t,.04,.9):0;
  const center=lerp(x+38,W*.77,handoff),labelX=center-121;
  // The completed lookup remains on screen, then its table recedes as the actual sat row moves.
  if(!b.phase){const fade=1-seg(t,0,.5);const g=embeddingTable(fade);lookupPointer(g,1,fade);label('same four learned values',W*.77,H*.59+46,C.mute,14,fade);}
  const frameAlpha=b.phase?.5+.4*handoff:.5*seg(t,.7,1);
  panel(W*.53,top-20,W*.44,rowH*4+42,C.mute,frameAlpha);
  label('Position stage · input',W*.75,top-43,b.phase?C.q:C.mute,15,frameAlpha);
  WORDS.forEach((word,i)=>{
   const yy=top+i*rowH,a=b.phase?1:i===2?1:seg(t,.35+i*.035,.65+i*.035);
   if(i===2&&!b.phase){
    const vx=lerp(W*.77,x+38,move),vy=lerp(H*.59,satY,move);vector(EMB[i],vx,vy,C.q,1,45);
    label(move<.35?'“sat” embedding':'sat',lerp(W*.77,x-83,move),lerp(H*.59-49,satY,move),C.q,lerp(16,15,move));
   }else{
    label(word,labelX,yy,i===2?C.q:C.fg,15,a);vector(EMB[i],center,yy,i===2?C.q:C.mute,a,45);
   }
  });
  label(b.phase?'The same five embeddings arrive unchanged. Position addition comes next.':'These are token embeddings. No attention or contextual mixing has happened yet.',W/2,H-20,C.fg,14);
 },takeaways(){}
};
function buildRecap(){
 const r=lesson.recap;
 let html=`<div class="twrap"><header class="thead"><span class="eyebrow">Step ${STEPS.length} / ${STEPS.length} · Takeaways</span><h2>${r.title}</h2><p>${r.intro}</p></header><div class="recap" aria-label="Three ideas to remember">`;
 r.ideas.forEach(([tag,title,first,second],i)=>html+=`<article class="idea"><small>0${i+1} · ${tag}</small><h3>${title}</h3><p><span class="recap-line">${first}</span><span class="recap-line">${second}</span></p></article>`);
 html+='</div><section class="quizbox" aria-labelledby="quiz-title"><div class="quizintro"><h3 id="quiz-title">Make it stick.</h3><p><strong>Three questions.</strong> Check the ideas before moving on.</p><span id="quizstatus" class="quizstatus" aria-live="polite">0 of 3 solved</span></div><div class="quizbody"><div class="levels" role="group" aria-label="Quiz topics">';
 r.questions.forEach(([name],i)=>html+=`<button data-level="${i}" aria-pressed="${i===0}">${name}</button>`);html+='</div>';
 r.questions.forEach(([,question,options],i)=>{html+=`<div class="qz" data-question="${i}" role="group" aria-labelledby="question-${i}" ${i?'hidden':''}><span id="question-${i}">${question}</span>`;options.forEach(([correct,answer,why],j)=>html+=`<button type="button" data-answer="${j}" ${correct?'data-ok':''} aria-pressed="false">${answer}</button>`);html+='<span class="fb" aria-live="polite"></span></div>';});
 html+=`</div></section><footer class="nextbox"><p><strong>Keep following the learning path.</strong>${r.footer}</p><nav class="nav" id="tnav" aria-label="Lesson navigation"></nav></footer></div>`;
 $('take').innerHTML=html;
 const solved=new Set();
 document.querySelectorAll('[data-level]').forEach(button=>button.onclick=()=>{document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',b===button));document.querySelectorAll('[data-question]').forEach(q=>q.hidden=q.dataset.question!==button.dataset.level);});
 document.querySelectorAll('[data-question]').forEach(q=>{const i=+q.dataset.question;q.querySelectorAll('[data-answer]').forEach(button=>button.onclick=()=>{const [ok,,why]=r.questions[i][2][+button.dataset.answer];q.querySelectorAll('button').forEach(b=>{b.className='';b.setAttribute('aria-pressed',b===button);});button.className=ok?'right':'wrong';const fb=q.querySelector('.fb');fb.textContent=why;fb.className='fb '+button.className;if(ok)solved.add(i);$('quizstatus').textContent=`${solved.size} of 3 solved`;});});
 const {prev,next}=topicNeighbors(id);
 [prev&&[prev,'Previous: '],next&&[next,'Next lesson: ']].filter(Boolean).forEach(([topic,prefix])=>{const a=document.createElement('a');a.href=topicUrl(topic);a.textContent=prefix+topic.title;if(topic===next)a.className='recap-next';$('tnav').append(a);});
}
function layout(){
 prog();L=deskZones(innerWidth,innerHeight,STEPS.flatMap(s=>s.beats.map(b=>b.say)),false);
 const [,y,w,h]=L.stage;S=clamp(Math.min(w/770,h/440),.8,1.7);W=Math.min(w/S,850);H=Math.min(h/S,460);OX=(w-W*S)/2;OY=(h-H*S)/2;
 L.take=[0,y,innerWidth,L.bar[1]-8-y];
 for(const name of ['top','chips','stage','cap','bar','take']){const [x,y,w,h]=L[name];Object.assign($(name).style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});}
 DPR=devicePixelRatio||1;cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);render();
}
function render(){
 if(!L)return;texts=[];prog();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=C.bg;ctx.fillRect(0,0,cv.width,cv.height);if(current().scene==='takeaways')return;
 ctx.setTransform(S*DPR,0,0,S*DPR,OX*DPR,OY*DPR);
 rail(current().at);DRAW[current().scene](current(),RM.matches?1:p);
}
function caption(){
 const bt=current(),take=bt.scene==='takeaways';$('stepname').textContent=`Step ${step+1}/${STEPS.length} · ${STEPS[step].name}`;$('question-lens').textContent=bt.lens;$('say').innerHTML=bt.say;cv.setAttribute('aria-label','Model architecture: input preparation, repeated transformer blocks, prediction. '+STEPS[step].name+'. '+$('say').textContent);
 $('back').disabled=step===0&&beat===0;$('next').disabled=take;$('take').hidden=!take;$('cap').hidden=take;cv.style.visibility=take?'hidden':'';
 setMid($('play'),still()?'static':playing?'playing':p>=1?'done':'paused');
}
function go(s,b=0,phase=1){
 step=clamp(s,0,STEPS.length-1);beat=clamp(b,0,STEPS[step].beats.length-1);p=still()?1:phase;playing=false;
 chips.forEach((button,i)=>i===step?button.setAttribute('aria-current','step'):button.removeAttribute('aria-current'));
 history.replaceState(null,'','#step-'+STEPS[step].id);caption();render();if(current().scene==='takeaways')$('take').focus({preventScroll:true});
}
function start(s,b=0){go(s,b,0);playing=!still();last=performance.now();caption();}
function move(d){
 if(d>0&&p<1){p=1;playing=false;caption();render();return;}
 let s=step,b=beat+d;if(b<0){if(!s)return;s--;b=STEPS[s].beats.length-1;}else if(b>=STEPS[s].beats.length){if(s===STEPS.length-1)return;s++;b=0;}
 if(d>0)start(s,b);else go(s,b,1);
}
function toggle(){if(still())return;if(p>=1)p=0;playing=!playing;last=performance.now();caption();}
function tick(now){if(playing){p=clamp(p+(now-last)/5600);if(p===1){playing=false;caption();}render();}last=now;requestAnimationFrame(tick);}
buildRecap();
const chips=STEPS.map((s,i)=>{const li=document.createElement('li'),button=document.createElement('button');button.innerHTML=`<small>${i+1}</small>${s.name}`;button.setAttribute('aria-label',`Step ${i+1}: ${s.name}`);button.onclick=()=>start(i);li.append(button);$('chips').append(li);return button;});
$('back').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('play').onclick=toggle;
addEventListener('keydown',e=>{if(e.target.closest('button,a,input'))return;if(e.key==='ArrowRight')move(1);else if(e.key==='ArrowLeft')move(-1);else if(e.key===' '){e.preventDefault();toggle();}});
// Old tour anchors retain their broad location. Detailed lessons replace the old focus mode.
const aliases=id==='tour'?{intro:'purpose',vectors:'tokens',attention:'blocks',ffn:'blocks',probs:'probabilities',pick:'probabilities',0:'purpose',1:'tokens',2:'tokens',3:'blocks',4:'blocks',5:'blocks',6:'probabilities',7:'probabilities'}:{};
function fromHash(){const hash=location.hash.replace(/^#(?:step-|focus-)?/,'');return Math.max(0,STEPS.findIndex(s=>s.id===(aliases[hash]||hash)));}
const hashBeat=()=>id==='tour'&&/^(?:#(?:step-|focus-))?(?:vectors|ffn|pick|2|5|7)$/.test(location.hash)?1:0;
addEventListener('hashchange',()=>start(fromHash(),hashBeat()));addEventListener('resize',layout);
RM.addEventListener('change',()=>{if(RM.matches){playing=false;p=1;}caption();render();});
window.proto={steps:STEPS.map(s=>({id:s.id,beats:s.beats.length})),get step(){return step;},get beat(){return beat;},get p(){return p;},get playing(){return playing;},get texts(){return texts;},get stage(){const r=cv.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height};},nums:{WORDS,IDS,EMB},seek(s,b,q=1){go(s,b,q);return texts;}};
layout();start(fromHash(),hashBeat());last=performance.now();requestAnimationFrame(tick);
})();
