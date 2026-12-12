(function(MT){
const { AudioEngine, Renderer, RhythmGame, songs, getBest } = MT;
const $=id=>document.getElementById(id);
const ui={
  canvas:$("gameCanvas"),statusText:$("statusText"),currentSongTitle:$("currentSongTitle"),songMeta:$("songMeta"),
  scoreValue:$("scoreValue"),comboValue:$("comboValue"),lifeValue:$("lifeValue"),songProgress:$("songProgress"),
  elapsedTime:$("elapsedTime"),durationTime:$("durationTime"),stageMessage:$("stageMessage"),countdown:$("countdown"),
  songSelect:$("songSelect"),audioFile:$("audioFile"),importInfo:$("importInfo"),startButton:$("startButton"),
  pauseButton:$("pauseButton"),restartButton:$("restartButton"),bestScore:$("bestScore"),
  musicToggle:$("musicToggle"),vibrateToggle:$("vibrateToggle"),backVolume:$("backVolume"),keyVolume:$("keyVolume"),
  resultPanel:$("resultPanel"),resultKicker:document.querySelector(".result-kicker"),resultTitle:$("resultTitle"),
  resultGrade:$("resultGrade"),resultScore:$("resultScore"),resultPerfect:$("resultPerfect"),
  resultGreat:$("resultGreat"),resultGood:$("resultGood"),resultMiss:$("resultMiss"),resultCombo:$("resultCombo"),
  resultAccuracy:$("resultAccuracy"),playAgainButton:$("playAgainButton"),backToMenuButton:$("backToMenuButton")
};
const difficultyButtons=document.querySelectorAll("[data-difficulty]");
const audio=new AudioEngine(),renderer=new Renderer(ui.canvas);
let selectedDifficulty="easy",customFileName="";

function setSetupDisabled(disabled){
  ui.songSelect.disabled=disabled;
  ui.audioFile.disabled=disabled;
  ui.startButton.disabled=disabled;
  difficultyButtons.forEach(b=>b.disabled=disabled);
}

const game=new RhythmGame({audio,renderer,ui,onState:state=>{
  ui.statusText.textContent=state==="playing"?"演奏中":state==="paused"?"已暫停":state==="finished"?"演奏完成":"準備就緒";
  setSetupDisabled(state==="playing"||state==="paused");
},onFinish:showResults});

renderer.onResize=()=>{if(game.state==="idle")renderer.draw();};

function updateSongDisplay(){
  if(game.songIndex==="custom"){
    ui.currentSongTitle.textContent=customFileName||"自訂歌曲";
    ui.songMeta.textContent=`CUSTOM TRACK · ${game.customInfo?.bpm||"--"} BPM`;
  }else{
    const song=songs[Number(game.songIndex)]||songs[0];
    ui.currentSongTitle.textContent=song.title;
    ui.songMeta.textContent=`${(song.composer||"CLASSICAL").toUpperCase()} · ${song.bpm} BPM`;
  }
  game.updateBest();
}
function setStageMessage(text){ui.stageMessage.textContent=text;ui.stageMessage.classList.remove("hidden");}
function showResults(result){
  if(ui.resultKicker)ui.resultKicker.textContent=result.failed?"TRACK FAILED":"TRACK COMPLETE";
  if(ui.resultTitle)ui.resultTitle.textContent=result.failed?"挑戰失敗":"演奏完成";
  ui.resultGrade.textContent=result.grade;ui.resultScore.textContent=result.score.toLocaleString();
  ui.resultPerfect.textContent=result.counts.PERFECT;ui.resultGreat.textContent=result.counts.GREAT;
  ui.resultGood.textContent=result.counts.GOOD;ui.resultMiss.textContent=result.counts.MISS;
  ui.resultCombo.textContent=result.maxCombo;ui.resultAccuracy.textContent=`${result.accuracy.toFixed(1)}%`;
  ui.resultPanel.classList.remove("hidden");ui.pauseButton.disabled=true;ui.restartButton.disabled=true;
  setStageMessage(result.failed?"挑戰失敗 · 再試一次吧":"演奏完成 · 查看本次成績");
}
function hideResults(){ui.resultPanel.classList.add("hidden");}
async function startGame(){
  hideResults();ui.startButton.disabled=true;ui.startButton.textContent="載入中…";
  try{await game.start();}
  catch(err){setStageMessage(err.message||"無法啟動音訊");ui.statusText.textContent="啟動失敗";setSetupDisabled(false);}
  finally{ui.startButton.innerHTML="<span>▶</span> 開始演奏";if(game.state!=="playing"&&game.state!=="paused")ui.startButton.disabled=false;}
}
async function restartGame(){
  hideResults();ui.restartButton.disabled=true;
  try{await game.restart();}
  catch(err){setStageMessage(err.message||"無法重新開始");ui.statusText.textContent="啟動失敗";setSetupDisabled(false);}
}
ui.startButton.addEventListener("click",e=>{e.currentTarget.blur();startGame();});
ui.pauseButton.addEventListener("click",e=>{e.currentTarget.blur();game.togglePause();});
ui.restartButton.addEventListener("click",e=>{e.currentTarget.blur();restartGame();});
ui.playAgainButton.addEventListener("click",e=>{e.currentTarget.blur();startGame();});
ui.backToMenuButton.addEventListener("click",()=>{hideResults();game.reset();setStageMessage("選擇歌曲，準備開始");});

ui.songSelect.addEventListener("change",()=>{
  if(game.state==="playing"||game.state==="paused")return;
  game.setSong(Number(ui.songSelect.value));updateSongDisplay();
  ui.importInfo.textContent="也可以使用裝置中的音樂，自動分析節奏。";
  setStageMessage("選擇歌曲，準備開始");
});
difficultyButtons.forEach(button=>button.addEventListener("click",()=>{
  if(game.state==="playing"||game.state==="paused")return;
  selectedDifficulty=button.dataset.difficulty;game.setDifficulty(selectedDifficulty);
  difficultyButtons.forEach(b=>b.classList.toggle("active",b===button));
}));

// Dual-band spectral flux + adaptive threshold + beat-grid quantization
function analyseAudio(buffer){
  const channelCount=buffer.numberOfChannels;
  const left=buffer.getChannelData(0),right=channelCount>1?buffer.getChannelData(1):left;
  const sampleRate=buffer.sampleRate;
  const hop=Math.max(256,Math.floor(sampleRate*0.012)); // ~12ms frame resolution
  const hopSec=hop/sampleRate;

  // 1-pole lowpass (~180 Hz) to separate bass/kick from mid/high transients
  const lpAlpha=1-Math.exp(-2*Math.PI*180/sampleRate);
  let lp=0;
  const bassE=[],highE=[];
  for(let start=0;start<left.length;start+=hop){
    let bSum=0,hSum=0,count=0;
    const end=Math.min(start+hop,left.length);
    for(let i=start;i<end;i+=2){
      const v=(left[i]+right[i])*0.5;
      lp=lp+lpAlpha*(v-lp);
      const hi=v-lp;
      bSum+=lp*lp;
      hSum+=hi*hi;
      count++;
    }
    bassE.push(Math.sqrt(bSum/Math.max(1,count)));
    highE.push(Math.sqrt(hSum/Math.max(1,count)));
  }

  // Positive onset flux
  const flux=[],brightness=[];
  for(let i=0;i<bassE.length;i++){
    const bf=Math.max(0,bassE[i]-(bassE[i-1]||0));
    const hf=Math.max(0,highE[i]-(highE[i-1]||0));
    const total=bf*0.58+hf*0.42;
    flux.push(total);
    brightness.push((bf+hf)>1e-6 ? hf/(bf+hf) : 0.5);
  }

  // Adaptive threshold (local mean + 1.45 * std) & peak picking
  const win=26; // ~312ms each side
  const rawOnsets=[];
  let lastPeak=-1;
  for(let i=2;i<flux.length-2;i++){
    const from=Math.max(0,i-win),to=Math.min(flux.length,i+win+1);
    let sum=0;
    for(let k=from;k<to;k++)sum+=flux[k];
    const mean=sum/(to-from);
    let varSum=0;
    for(let k=from;k<to;k++){const d=flux[k]-mean;varSum+=d*d;}
    const std=Math.sqrt(varSum/(to-from));
    const thresh=Math.max(0.0022,mean+std*1.45);
    const localMax=flux[i]>=flux[i-1]&&flux[i]>=flux[i+1];
    const t=i*hopSec;
    if(flux[i]>thresh&&localMax&&(t-lastPeak)>=0.15){
      lastPeak=t;
      rawOnsets.push({time:t,strength:Math.min(1,flux[i]/(thresh*1.8)),brightness:brightness[i]});
    }
  }
  if(rawOnsets.length<4)throw new Error("找不到足夠明顯的節奏，請換一首音樂。");

  // Comb-filter BPM estimation (72..172 BPM)
  let bestBpm=120,bestScore=-1,bestOffset=0;
  const maxFrames=Math.min(flux.length,Math.floor(45/hopSec));
  for(let bpm=72;bpm<=172;bpm+=1){
    const spb=60/bpm;
    const stepFrames=spb/hopSec;
    let score=0;
    const lag1=Math.round(stepFrames),lag2=Math.round(stepFrames*2);
    for(let i=0;i<maxFrames-lag2;i++){
      score+=flux[i]*(flux[i+lag1]+0.65*flux[i+lag2]);
    }
    if(score>bestScore){bestScore=score;bestBpm=bpm;}
  }

  // Find best beat phase offset
  const spb=60/bestBpm;
  let bestPhaseScore=-1;
  for(let p=0;p<20;p++){
    const off=(p/20)*spb;
    let pScore=0;
    for(const o of rawOnsets){
      const dist=Math.abs(((o.time-off)%spb+spb)%spb);
      const err=Math.min(dist,spb-dist);
      if(err<0.07)pScore+=o.strength*(1-err/0.07);
    }
    if(pScore>bestPhaseScore){bestPhaseScore=pScore;bestOffset=off;}
  }

  // Quantize/snap onsets to 1/4-beat grid when close, keeping strong hits clean
  const grid=spb/2; // eighth-note grid
  const quantized=[];
  const seenSlots=new Set();
  for(const o of rawOnsets){
    const slot=Math.round((o.time-bestOffset)/grid);
    const snappedTime=bestOffset+slot*grid;
    if(snappedTime<0.05||snappedTime>buffer.duration-0.1)continue;
    const err=Math.abs(o.time-snappedTime);
    const finalTime=err<=0.065 ? snappedTime : o.time;
    const key=Math.round(finalTime*20);
    if(seenSlots.has(key))continue;
    seenSlots.add(key);
    quantized.push({time:finalTime,strength:o.strength,brightness:o.brightness});
  }
  quantized.sort((a,b)=>a.time-b.time);

  return {
    onsets:quantized,
    times:quantized.map(o=>o.time),
    bpm:bestBpm,
    duration:buffer.duration
  };
}

ui.audioFile.addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  if(file.size>60*1024*1024){ui.importInfo.textContent="檔案太大，請選擇 60 MB 以下的音樂。";event.target.value="";return;}
  ui.startButton.disabled=true;ui.importInfo.textContent="正在分析頻段與節拍網格…";
  try{
    const buffer=await audio.decode(file);
    if(buffer.duration>600)throw new Error("歌曲長度請控制在 10 分鐘內。");
    const info=analyseAudio(buffer);game.setCustom(buffer,info);customFileName=file.name;
    const existing=ui.songSelect.querySelector('option[value="custom"]');
    if(!existing){const option=document.createElement("option");option.value="custom";option.textContent="自訂歌曲";ui.songSelect.append(option);}
    ui.songSelect.value="custom";updateSongDisplay();
    ui.importInfo.textContent=`已匯入 ${file.name} · 偵測到 ${info.onsets.length} 個拍點 · 約 ${info.bpm} BPM`;
    setStageMessage("自訂歌曲已載入，按下開始演奏");
  }catch(error){ui.importInfo.textContent=`匯入失敗：${error.message||"格式不支援"}`;}
  finally{if(game.state!=="playing"&&game.state!=="paused")ui.startButton.disabled=false;event.target.value="";}
});
ui.musicToggle.addEventListener("click",()=>{
  game.musicEnabled=!game.musicEnabled;audio.setMuted(!game.musicEnabled);
  ui.musicToggle.classList.toggle("active",game.musicEnabled);ui.musicToggle.setAttribute("aria-pressed",String(game.musicEnabled));
});
ui.vibrateToggle.addEventListener("click",()=>{
  game.vibration=!game.vibration;ui.vibrateToggle.classList.toggle("active",game.vibration);
  ui.vibrateToggle.setAttribute("aria-pressed",String(game.vibration));
});
ui.backVolume.addEventListener("input",()=>audio.setMusicVolume(ui.backVolume.value));
ui.keyVolume.addEventListener("input",()=>audio.setFxVolume(ui.keyVolume.value));

function pressLane(lane){game.input(lane);}
ui.canvas.addEventListener("pointerdown",event=>{
  if(game.state!=="playing")return;event.preventDefault();
  const rect=ui.canvas.getBoundingClientRect();pressLane(renderer.laneFromX(event.clientX-rect.left));
},{passive:false});
const keys={d:0,f:1,j:2,k:3};
window.addEventListener("keydown",event=>{
  const lane=keys[event.key.toLowerCase()];
  if(lane!==undefined&&!event.repeat){event.preventDefault();pressLane(lane);}
  if(event.code==="Space"){event.preventDefault();game.togglePause();}
});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden&&game.state==="playing")game.pause();
});
window.addEventListener("orientationchange",()=>setTimeout(()=>renderer.resize(),150));

updateSongDisplay();
ui.bestScore.textContent=getBest(game.bestKey).toLocaleString();
ui.durationTime.textContent="--:--";
setStageMessage("選擇歌曲，準備開始");
renderer.draw();
})(window.MelodyTiles = window.MelodyTiles || {});
