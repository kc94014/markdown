(function(MT){
const { AudioEngine, Renderer, RhythmGame, songs, getBest, getOffset, saveOffset } = MT;
const $=id=>document.getElementById(id);
const ui={
  setupScreen:$("setupScreen"),gameScreen:$("gameScreen"),backSetupButton:$("backSetupButton"),
  songGrid:$("songGrid"),previewTitle:$("previewTitle"),previewMeta:$("previewMeta"),previewSongBtn:$("previewSongBtn"),
  canvas:$("gameCanvas"),statusText:$("statusText"),currentSongTitle:$("currentSongTitle"),songMeta:$("songMeta"),
  scoreValue:$("scoreValue"),comboValue:$("comboValue"),accValue:$("accValue"),lifeValue:$("lifeValue"),
  songProgress:$("songProgress"),elapsedTime:$("elapsedTime"),durationTime:$("durationTime"),
  stageMessage:$("stageMessage"),countdown:$("countdown"),
  audioFile:$("audioFile"),importInfo:$("importInfo"),startButton:$("startButton"),
  pauseButton:$("pauseButton"),restartButton:$("restartButton"),bestScore:$("bestScore"),
  musicToggle:$("musicToggle"),vibrateToggle:$("vibrateToggle"),backVolume:$("backVolume"),keyVolume:$("keyVolume"),
  offsetSlider:$("offsetSlider"),offsetValue:$("offsetValue"),calibrateButton:$("calibrateButton"),
  calibrateModal:$("calibrateModal"),calDots:$("calDots"),calStatus:$("calStatus"),
  calStartBtn:$("calStartBtn"),calTapBtn:$("calTapBtn"),calCloseBtn:$("calCloseBtn"),
  resultPanel:$("resultPanel"),resultKicker:document.querySelector(".result-kicker"),resultTitle:$("resultTitle"),
  resultGrade:$("resultGrade"),resultScore:$("resultScore"),resultPerfect:$("resultPerfect"),
  resultGreat:$("resultGreat"),resultGood:$("resultGood"),resultMiss:$("resultMiss"),resultCombo:$("resultCombo"),
  resultAccuracy:$("resultAccuracy"),playAgainButton:$("playAgainButton"),backToMenuButton:$("backToMenuButton")
};
const difficultyButtons=document.querySelectorAll("[data-difficulty]");
const laneKeyEls=document.querySelectorAll(".lane-labels span");
const audio=new AudioEngine(),renderer=new Renderer(ui.canvas);
let selectedDifficulty="easy",customFileName="";

const timbreLabel={piano:"鋼琴",celesta:"鋼片琴",harp:"豎琴",strings:"弦樂",synth:"合成器"};
const timbreIcon={piano:"🎹",celesta:"✨",harp:"🪷",strings:"🎻",synth:"🎛️"};

function setSetupDisabled(disabled){
  ui.audioFile.disabled=disabled;
  ui.startButton.disabled=disabled;
  difficultyButtons.forEach(b=>b.disabled=disabled);
}

const game=new RhythmGame({audio,renderer,ui,onState:state=>{
  ui.statusText.textContent=state==="playing"?"演奏中":state==="paused"?"已暫停":state==="finished"?"演奏完成":"準備就緒";
  setSetupDisabled(state==="playing"||state==="paused");
},onFinish:showResults});

renderer.onResize=()=>{if(game.state==="idle")renderer.draw();};

function updateOffsetUI(ms){
  const v=Math.round(Number(ms)||0);
  ui.offsetSlider.value=String(v);
  ui.offsetValue.textContent=`${v>0?"+":""}${v} ms`;
  game.setOffset(v);
}
updateOffsetUI(getOffset());

ui.offsetSlider.addEventListener("input",()=>{
  const v=Number(ui.offsetSlider.value);
  updateOffsetUI(v);
  saveOffset(v);
});

function renderSongGrid(){
  ui.songGrid.innerHTML="";
  songs.forEach((song,idx)=>{
    const best=getBest(`${idx}-${selectedDifficulty}`);
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="song-card-btn"+(game.songIndex===idx?" active":"");
    btn.setAttribute("role","option");
    btn.setAttribute("aria-selected",String(game.songIndex===idx));
    btn.innerHTML=`
      <span class="song-card-left">
        <span class="song-card-icon">${timbreIcon[song.timbre]||"🎹"}</span>
        <span class="song-card-main">
          <span class="song-card-title">${idx+1}. ${song.title}</span>
          <span class="song-card-sub">${song.composer} · ${timbreLabel[song.timbre]||"鋼琴"} · ${song.meter}/4</span>
        </span>
      </span>
      <span class="song-card-right">
        <span class="song-card-badge">${song.bpm} BPM</span>
        <span class="song-card-best">${best>0?`BEST ${best.toLocaleString()}`:"NEW"}</span>
      </span>`;
    btn.addEventListener("click",()=>{
      if(game.state==="playing"||game.state==="paused")return;
      game.setSong(idx);
      updateSongDisplay();
      renderSongGrid();
    });
    ui.songGrid.append(btn);
  });

  if(game.customBuffer){
    const best=getBest(`custom-${selectedDifficulty}`);
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="song-card-btn"+(game.songIndex==="custom"?" active":"");
    btn.setAttribute("role","option");
    btn.setAttribute("aria-selected",String(game.songIndex==="custom"));
    btn.innerHTML=`
      <span class="song-card-left">
        <span class="song-card-icon">🎧</span>
        <span class="song-card-main">
          <span class="song-card-title">${customFileName||"自訂歌曲"}</span>
          <span class="song-card-sub">CUSTOM AUDIO · STFT 頻譜分析</span>
        </span>
      </span>
      <span class="song-card-right">
        <span class="song-card-badge">${game.customInfo?.bpm||"--"} BPM</span>
        <span class="song-card-best">${best>0?`BEST ${best.toLocaleString()}`:"NEW"}</span>
      </span>`;
    btn.addEventListener("click",()=>{
      if(game.state==="playing"||game.state==="paused")return;
      game.setSong("custom");
      updateSongDisplay();
      renderSongGrid();
    });
    ui.songGrid.append(btn);
  }
}

function updateSongDisplay(){
  if(game.songIndex==="custom"){
    const title=customFileName||"自訂歌曲";
    const meta=`CUSTOM TRACK · ${game.customInfo?.bpm||"--"} BPM`;
    ui.previewTitle.textContent=title;
    ui.previewMeta.textContent=meta;
    ui.currentSongTitle.textContent=title;
    ui.songMeta.textContent=meta;
    ui.previewSongBtn.disabled=true;
  }else{
    const song=songs[Number(game.songIndex)]||songs[0];
    const meta=`${(song.composer||"CLASSICAL").toUpperCase()} · ${song.bpm} BPM · ${song.meter}/4`;
    ui.previewTitle.textContent=song.title;
    ui.previewMeta.textContent=meta;
    ui.currentSongTitle.textContent=song.title;
    ui.songMeta.textContent=`${(song.composer||"CLASSICAL").toUpperCase()} · ${song.bpm} BPM`;
    ui.previewSongBtn.disabled=false;
  }
  game.updateBest();
}

ui.previewSongBtn.addEventListener("click",async()=>{
  if(game.songIndex==="custom")return;
  await audio.init();
  const song=songs[Number(game.songIndex)]||songs[0];
  const spb=60/song.bpm;
  let t=audio.currentTime+0.04;
  let count=0;
  for(const [midi,beats] of song.melody){
    if(midi>0){
      audio.playTone(midi,t,Math.max(0.24,beats*spb*0.9),0.20,"PERFECT",song.timbre);
      count++;
    }
    t+=beats*spb;
    if(count>=8)break;
  }
});

function showGameScreen(){
  ui.setupScreen.classList.add("hidden");
  ui.gameScreen.classList.remove("hidden");
  renderer.resize();
}

function showSetupScreen(){
  hideResults();
  game.reset();
  laneKeyEls.forEach(el=>el.classList.remove("pressed"));
  ui.gameScreen.classList.add("hidden");
  ui.setupScreen.classList.remove("hidden");
  updateSongDisplay();
  renderSongGrid();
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
  hideResults();
  ui.startButton.disabled=true;ui.startButton.textContent="載入中…";
  showGameScreen();
  try{await game.start();}
  catch(err){
    showSetupScreen();
    ui.importInfo.textContent=err.message||"無法啟動音訊，請再試一次。";
    ui.statusText.textContent="啟動失敗";
    setSetupDisabled(false);
  }
  finally{
    ui.startButton.innerHTML="<span>▶</span> 進入演奏";
    if(game.state!=="playing"&&game.state!=="paused")ui.startButton.disabled=false;
  }
}
async function restartGame(){
  hideResults();ui.restartButton.disabled=true;
  laneKeyEls.forEach(el=>el.classList.remove("pressed"));
  try{await game.restart();}
  catch(err){setStageMessage(err.message||"無法重新開始");ui.statusText.textContent="啟動失敗";setSetupDisabled(false);}
}

ui.startButton.addEventListener("click",e=>{e.currentTarget.blur();startGame();});
ui.pauseButton.addEventListener("click",e=>{e.currentTarget.blur();game.togglePause();});
ui.restartButton.addEventListener("click",e=>{e.currentTarget.blur();restartGame();});
ui.playAgainButton.addEventListener("click",e=>{e.currentTarget.blur();startGame();});
ui.backSetupButton.addEventListener("click",e=>{e.currentTarget.blur();showSetupScreen();});
ui.backToMenuButton.addEventListener("click",e=>{e.currentTarget.blur();showSetupScreen();});

difficultyButtons.forEach(button=>button.addEventListener("click",()=>{
  if(game.state==="playing"||game.state==="paused")return;
  selectedDifficulty=button.dataset.difficulty;game.setDifficulty(selectedDifficulty);
  difficultyButtons.forEach(b=>b.classList.toggle("active",b===button));
  renderSongGrid();
}));

// Calibration Wizard (8-beat 120 BPM metronome)
let calState={running:false,beats:[],taps:[],timer:null};
function stopCalibration(){
  calState.running=false;
  if(calState.timer){clearInterval(calState.timer);calState.timer=null;}
  ui.calStartBtn.classList.remove("hidden");
  ui.calTapBtn.classList.add("hidden");
}
function recordCalibrationTap(){
  if(!calState.running)return;
  const now=audio.currentTime;
  let bestErr=Infinity;
  for(const bt of calState.beats){
    const d=now-bt;
    if(Math.abs(d)<Math.abs(bestErr))bestErr=d;
  }
  if(Math.abs(bestErr)<=0.28){
    calState.taps.push(bestErr*1000);
    ui.calStatus.textContent=`已記錄 ${calState.taps.length} 次點擊（偏差 ${Math.round(bestErr*1000)} ms）`;
  }
}
ui.calibrateButton.addEventListener("click",()=>{
  stopCalibration();
  ui.calDots.querySelectorAll("span").forEach(s=>s.className="");
  ui.calStatus.textContent="準備就緒";
  ui.calibrateModal.classList.remove("hidden");
});
ui.calCloseBtn.addEventListener("click",()=>{
  stopCalibration();
  ui.calibrateModal.classList.add("hidden");
});
ui.calStartBtn.addEventListener("click",async()=>{
  await audio.init();
  stopCalibration();
  calState={running:true,beats:[],taps:[],timer:null};
  ui.calStartBtn.classList.add("hidden");
  ui.calTapBtn.classList.remove("hidden");
  ui.calStatus.textContent="請跟著節拍點擊…";
  const dots=ui.calDots.querySelectorAll("span");
  dots.forEach(s=>s.className="");

  const start=audio.currentTime+0.25;
  for(let i=0;i<8;i++){
    const bt=start+i*0.5;
    calState.beats.push(bt);
    audio.playMetronomeTick(bt,i%4===0);
  }
  let step=0;
  calState.timer=setInterval(()=>{
    if(!calState.running)return;
    const now=audio.currentTime;
    while(step<8 && now>=calState.beats[step]-0.02){
      if(step>0)dots[step-1].className="done";
      dots[step].className="active";
      step++;
    }
    if(now>=calState.beats[7]+0.45){
      dots[7].className="done";
      stopCalibration();
      if(calState.taps.length>=3){
        const avg=Math.round(calState.taps.reduce((a,b)=>a+b,0)/calState.taps.length);
        const clamped=Math.max(-150,Math.min(150,Math.round(avg/5)*5));
        updateOffsetUI(clamped);
        saveOffset(clamped);
        ui.calStatus.textContent=`校準完成！已套用 ${clamped>0?"+":""}${clamped} ms`;
      } else {
        ui.calStatus.textContent="有效點擊不足 3 次，請再試一次";
      }
    }
  },25);
});
ui.calTapBtn.addEventListener("pointerdown",e=>{e.preventDefault();recordCalibrationTap();});

// Pure-JS Radix-2 Cooley-Tukey FFT
function fft(re, im){
  const n=re.length;
  for(let i=1,j=0;i<n;i++){
    let bit=n>>1;
    for(;j&bit;bit>>=1)j^=bit;
    j^=bit;
    if(i<j){
      [re[i],re[j]]=[re[j],re[i]];
      [im[i],im[j]]=[im[j],im[i]];
    }
  }
  for(let len=2;len<=n;len<<=1){
    const ang=-2*Math.PI/len;
    const wRe=Math.cos(ang),wIm=Math.sin(ang);
    for(let i=0;i<n;i+=len){
      let curRe=1,curIm=0;
      for(let j=0;j<(len>>1);j++){
        const uRe=re[i+j],uIm=im[i+j];
        const vRe=re[i+j+(len>>1)]*curRe - im[i+j+(len>>1)]*curIm;
        const vIm=re[i+j+(len>>1)]*curIm + im[i+j+(len>>1)]*curRe;
        re[i+j]=uRe+vRe; im[i+j]=uIm+vIm;
        re[i+j+(len>>1)]=uRe-vRe; im[i+j+(len>>1)]=uIm-vIm;
        const nextRe=curRe*wRe - curIm*wIm;
        curIm=curRe*wIm + curIm*wRe;
        curRe=nextRe;
      }
    }
  }
}

// STFT Multi-Band Spectral Flux + Adaptive Threshold + Comb-Filter BPM + Grid Quantization
function analyseAudio(buffer){
  const channelCount=buffer.numberOfChannels;
  const left=buffer.getChannelData(0),right=channelCount>1?buffer.getChannelData(1):left;
  const sampleRate=buffer.sampleRate;
  const N=1024, hop=512;
  const hopSec=hop/sampleRate;
  const half=N>>1;

  const hann=new Float32Array(N);
  for(let i=0;i<N;i++) hann[i]=0.5*(1-Math.cos(2*Math.PI*i/(N-1)));

  const re=new Float32Array(N), im=new Float32Array(N);
  const prevMag=new Float32Array(half);
  const lowBinMax=Math.max(2,Math.floor(200*N/sampleRate));
  const highBinMax=Math.min(half-1,Math.floor(4500*N/sampleRate));

  const flux=[], brightness=[];
  for(let start=0;start+N<=left.length;start+=hop){
    for(let i=0;i<N;i++){
      re[i]=((left[start+i]+right[start+i])*0.5)*hann[i];
      im[i]=0;
    }
    fft(re, im);

    let lowFlux=0, highFlux=0, weightedFreq=0, totalMag=0;
    for(let b=1;b<=highBinMax;b++){
      const mag=Math.hypot(re[b],im[b]);
      const diff=Math.max(0, mag-prevMag[b]);
      prevMag[b]=mag;
      if(b<=lowBinMax) lowFlux+=diff;
      else highFlux+=diff;
      weightedFreq+=b*mag;
      totalMag+=mag;
    }
    const combined=lowFlux*0.55 + highFlux*0.45;
    flux.push(combined);
    const centroid=totalMag>1e-6 ? (weightedFreq/totalMag)/highBinMax : 0.5;
    brightness.push(Math.min(1,Math.max(0,centroid*2.2)));
  }

  const win=26;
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
    const thresh=Math.max(0.8, mean+std*1.45);
    const localMax=flux[i]>=flux[i-1]&&flux[i]>=flux[i+1];
    const t=i*hopSec;
    if(flux[i]>thresh&&localMax&&(t-lastPeak)>=0.15){
      lastPeak=t;
      rawOnsets.push({time:t,strength:Math.min(1,flux[i]/(thresh*1.8)),brightness:brightness[i]});
    }
  }
  if(rawOnsets.length<4)throw new Error("找不到足夠明顯的節奏，請換一首音樂。");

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

  const grid=spb/2;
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
MT.analyseAudioBuffer = analyseAudio;

ui.audioFile.addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  if(file.size>60*1024*1024){ui.importInfo.textContent="檔案太大，請選擇 60 MB 以下的音樂。";event.target.value="";return;}
  ui.startButton.disabled=true;ui.importInfo.textContent="正在執行 STFT 頻譜分析與節拍對齊…";
  try{
    const buffer=await audio.decode(file);
    if(buffer.duration>600)throw new Error("歌曲長度請控制在 10 分鐘內。");
    const info=analyseAudio(buffer);game.setCustom(buffer,info);customFileName=file.name;
    renderSongGrid();
    updateSongDisplay();
    ui.importInfo.textContent=`已匯入 ${file.name} · 偵測到 ${info.onsets.length} 個拍點 · 約 ${info.bpm} BPM`;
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

function setLaneKeyVisual(lane, pressed){
  if(laneKeyEls[lane]) laneKeyEls[lane].classList.toggle("pressed", pressed);
}
function pressLane(lane){setLaneKeyVisual(lane,true);game.input(lane);}
function releaseLane(lane){setLaneKeyVisual(lane,false);game.release(lane);}

const activePointers=new Map();
ui.canvas.addEventListener("pointerdown",event=>{
  if(game.state!=="playing")return;event.preventDefault();
  const rect=ui.canvas.getBoundingClientRect();
  const lane=renderer.laneFromX(event.clientX-rect.left);
  activePointers.set(event.pointerId, lane);
  pressLane(lane);
},{passive:false});

const handlePointerEnd=event=>{
  const lane=activePointers.get(event.pointerId);
  if(lane!==undefined){
    activePointers.delete(event.pointerId);
    releaseLane(lane);
  }
};
ui.canvas.addEventListener("pointerup",handlePointerEnd);
ui.canvas.addEventListener("pointercancel",handlePointerEnd);

const keys={d:0,f:1,j:2,k:3};
window.addEventListener("keydown",event=>{
  if(!ui.calibrateModal.classList.contains("hidden") && event.code==="Space"){
    event.preventDefault();
    recordCalibrationTap();
    return;
  }
  if(ui.gameScreen.classList.contains("hidden"))return;
  const lane=keys[event.key.toLowerCase()];
  if(lane!==undefined&&!event.repeat){event.preventDefault();pressLane(lane);}
  if(event.code==="Space"){event.preventDefault();game.togglePause();}
});
window.addEventListener("keyup",event=>{
  if(ui.gameScreen.classList.contains("hidden"))return;
  const lane=keys[event.key.toLowerCase()];
  if(lane!==undefined){event.preventDefault();releaseLane(lane);}
});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden&&game.state==="playing")game.pause();
});
window.addEventListener("orientationchange",()=>setTimeout(()=>renderer.resize(),150));

renderSongGrid();
updateSongDisplay();
ui.bestScore.textContent=getBest(game.bestKey).toLocaleString();
ui.durationTime.textContent="--:--";
})(window.MelodyTiles = window.MelodyTiles || {});
