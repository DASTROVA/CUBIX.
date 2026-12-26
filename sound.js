// Barcha ovozlar WebAudio bilan yasaladi (fayl kerak emas, oflayn ishlaydi).
let ac,out,noiseBuf,musicT=8;
export const vol={sfx:.7,music:.4};
export function unlock(){
  if(!ac){
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    ac=new A();out=ac.destination;noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  if(ac.state==='suspended')ac.resume();
}
function env(node,v,dur,at){const g=ac.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),at+.01);g.gain.exponentialRampToValueAtTime(.0001,at+dur);node.connect(g);g.connect(out);}
function tone(f0,f1,dur,type,v,delay=0){
  const o=ac.createOscillator(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  env(o,v,dur,t);o.start(t);o.stop(t+dur+.05);
}
function noise(freq,dur,v,delay=0){
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),t=ac.currentTime+delay;s.buffer=noiseBuf;f.type='lowpass';f.frequency.value=freq;s.connect(f);
  env(f,v,dur,t);s.start(t,Math.random()*.5,dur+.05);
}
const FX={
  step:v=>noise(500+Math.random()*300,.09,.12*v),
  dig:v=>noise(1200,.08,.25*v),
  break:v=>{noise(900,.22,.5*v);tone(160,60,.15,'square',.08*v);},
  place:v=>{tone(220,110,.1,'square',.15*v);noise(700,.08,.2*v);},
  hit:v=>{tone(180,80,.12,'sawtooth',.2*v);noise(2000,.06,.15*v);},
  hurt:v=>tone(320,110,.25,'sawtooth',.3*v),
  pickup:v=>tone(520,1100,.09,'sine',.25*v),
  eat:v=>{for(let i=0;i<3;i++)noise(1500,.07,.3*v,i*.11);},
  door:v=>{tone(120,90,.18,'square',.15*v);noise(500,.1,.2*v,.1);},
  bow:v=>{tone(700,180,.18,'triangle',.3*v);noise(3000,.1,.1*v);},
  splash:v=>noise(1800,.4,.3*v),
  craft:v=>{tone(440,440,.08,'triangle',.25*v);tone(660,660,.12,'triangle',.25*v,.09);},
  trade:v=>{tone(880,880,.08,'sine',.25*v);tone(1320,1320,.2,'sine',.25*v,.08);},
  mob:v=>tone(200+Math.random()*150,90+Math.random()*60,.35,'triangle',.18*v),
  monster:v=>{tone(90,55,.5,'sawtooth',.16*v);noise(400,.4,.15*v);}
};
export function play(name,k=1){if(ac&&ac.state==='running'&&vol.sfx*k>.01)FX[name](vol.sfx*k);}
// sokin fon musiqasi: pentatonik ohang
const NOTES=[220,247,294,330,370,440,494,587];
export function music(dt,night){
  if(!ac||ac.state!=='running'||!vol.music)return;
  musicT-=dt;if(musicT>0)return;musicT=14+Math.random()*18;
  let i=2+Math.random()*4|0,at=0;
  for(let n=0;n<7;n++){i=Math.max(0,Math.min(NOTES.length-1,i+(Math.random()*5|0)-2));const f=NOTES[i]*(night?.5:1);
    tone(f,f,1.4,'triangle',.09*vol.music,at);tone(f*2,f*2,.5,'sine',.025*vol.music,at);at+=Math.random()<.3?.9:.45;}
}
