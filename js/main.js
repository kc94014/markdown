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
    ui.currentSongTitle.textContent=song.title;ui.songMeta.textContent=`ORIGINAL TRACK · ${song.bpm} BPM`;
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

function analyseAudio(buffer){
  const channelCount=buffer.numberOfChannels;
  const left=buffer.getChannelData(0),right=channelCount>1?buffer.getChannelData(1):left;
  const sampleRate=buffer.sampleRate,windowSize=Math.max(256,Math.floor(sampleRate*.02));
  const energy=[];
  for(let start=0;start<left.length;start+=windowSize){
    let sum=0,count=0;
    for(let i=start;i<Math.min(start+windowSize,left.length);i+=4){
      const v=(left[i]+right[i])*.5;sum+=v*v;count++;
    }
    energy.push(Math.sqrt(sum/Math.max(1,count)));
  }
  const novelty=energy.map((v,i)=>Math.max(0,v-(energy[i-1]||0)));
  const times=[];let last=-1;
  for(let i=2;i<novelty.length-2;i++){
    const from=Math.max(0,i-18),slice=novelty.slice(from,i);
    const avg=slice.reduce((a,b)=>a+b,0)/Math.max(1,slice.length);
    const localMax=novelty[i]>=novelty[i-1]&&novelty[i]>=novelty[i+1];
    if(novelty[i]>Math.max(.0025,avg*1.8)&&localMax&&i*windowSize/sampleRate-last>.20){
      last=i*windowSize/sampleRate;times.push(last);
    }
  }
  if(times.length<4)throw new Error("找不到足夠明顯的節奏，請換一首音樂。");
  const intervals=[];
  for(let i=1;i<times.length;i++){const d=times[i]-times[i-1];if(d>.25&&d<1.2)intervals.push(d);}
  let bpm=120;
  if(intervals.length){
    intervals.sort((a,b)=>a-b);const median=intervals[Math.floor(intervals.length/2)];
    bpm=Math.round(60/median);
    while(bpm>180)bpm=Math.round(bpm/2);
    while(bpm<65)bpm*=2;
  }
  return {times,bpm,duration:buffer.duration};
}
ui.audioFile.addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  if(file.size>60*1024*1024){ui.importInfo.textContent="檔案太大，請選擇 60 MB 以下的音樂。";event.target.value="";return;}
  ui.startButton.disabled=true;ui.importInfo.textContent="正在讀取與分析音樂…";
  try{
    const buffer=await audio.decode(file);
    if(buffer.duration>600)throw new Error("歌曲長度請控制在 10 分鐘內。");
    const info=analyseAudio(buffer);game.setCustom(buffer,info);customFileName=file.name;
    const existing=ui.songSelect.querySelector('option[value="custom"]');
    if(!existing){const option=document.createElement("option");option.value="custom";option.textContent="自訂歌曲";ui.songSelect.append(option);}
    ui.songSelect.value="custom";updateSongDisplay();
    ui.importInfo.textContent=`已匯入 ${file.name} · 找到 ${info.times.length} 個節奏點 · 約 ${info.bpm} BPM`;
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
