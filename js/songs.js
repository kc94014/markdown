(function(MT){
  const songs = [
    { title:"Midnight City", bpm:128, chords:[[48,52,55,59],[45,48,52,57],[53,57,60,64],[55,59,62,67]], melody:[0,2,1,3,2,1,0,1] },
    { title:"Ocean Dreams", bpm:85, chords:[[50,53,57,60],[46,50,53,57],[53,57,60,64],[48,52,55,58]], melody:[0,1,2,1,3,2,1,0] },
    { title:"Neon Rush", bpm:145, chords:[[45,48,52,55],[41,45,48,52],[48,52,55,60],[43,47,50,55]], melody:[2,2,3,1,0,2,1,3] },
    { title:"After Hours", bpm:95, chords:[[48,51,55,58],[53,56,60,63],[46,50,53,57],[55,58,62,65]], melody:[3,1,2,0,1,3,2,1] },
    { title:"Starlight", bpm:110, chords:[[50,54,57,61],[47,50,54,57],[43,47,50,54],[45,49,52,57]], melody:[0,1,3,2,1,2,3,0] }
  ];
  const lanePattern = [0,1,2,3,1,2,0,3,2,0,3,1,0,2,1,3];
  MT.songs = songs;
  MT.createBuiltInChart = function(songIndex, difficulty="easy") {
    const song = songs[songIndex] || songs[0];
    const step = 30 / song.bpm;
    const events = [];
    for (let i=0;i<256;i++) {
      if (difficulty==="easy" && i%2===1 && i%8!==7) continue;
      const bar=Math.floor(i/8), chord=song.chords[bar%4];
      events.push({time:2+i*step,lane:lanePattern[i%16],note:chord[song.melody[(i+Math.floor(bar/4))%8]]+12,judged:false});
    }
    return {events,bpm:song.bpm,duration:2+256*step,title:song.title,custom:false,songIndex};
  };
  MT.createCustomChart = function(times,bpm,duration,difficulty="easy") {
    const events=[];
    let lastLane=-1;
    times.forEach((t,i)=>{
      if(difficulty==="easy" && i>0 && t-times[i-1]<0.32 && i%2!==0) return;
      let lane=(i*7+Math.floor(t*2))%4;
      if(lane===lastLane) lane=(lane+1)%4;
      lastLane=lane;
      events.push({time:2+t,lane,note:60+((i*3)%12),judged:false});
    });
    return {events,bpm,duration:2+duration,title:"自訂歌曲",custom:true,songIndex:"custom"};
  };
  MT.formatTime = function(seconds) {
    const s=Math.max(0,Math.floor(seconds||0));
    return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  };
})(window.MelodyTiles = window.MelodyTiles || {});
