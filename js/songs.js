(function(MT){
  // MIDI helper constants
  const C3=48,D3=50,Eb3=51,E3=52,F3=53,Fs3=54,G3=55,Gs3=56,Ab3=56,A3=57,Bb3=58,B3=59;
  const C4=60,Cs4=61,D4=62,Ds4=63,Eb4=63,E4=64,F4=65,Fs4=66,G4=67,Gs4=68,Ab4=68,A4=69,Bb4=70,B4=71;
  const C5=72,Cs5=73,D5=74,Ds5=75,Eb5=75,E5=76,F5=77,Fs5=78,G5=79,Gs5=80,A5=81,Bb5=82,B5=83;

  // 10 Classic Public-Domain Melodies: [midi (0 = rest), durationInQuarterBeats]
  const songs = [
    {
      title: "歡樂頌 Ode to Joy",
      composer: "Beethoven",
      bpm: 118,
      meter: 4,
      timbre: "piano",
      chords: [[C3,E3,G3],[G3,B3,D4],[C3,E3,G3],[G3,B3,D4],[C3,E3,G3],[G3,B3,D4],[F3,A3,C4],[G3,B3,D4]],
      melody: [
        [E4,1],[E4,1],[F4,1],[G4,1],[G4,1],[F4,1],[E4,1],[D4,1],
        [C4,1],[C4,1],[D4,1],[E4,1],[E4,1.5],[D4,0.5],[D4,2],
        [E4,1],[E4,1],[F4,1],[G4,1],[G4,1],[F4,1],[E4,1],[D4,1],
        [C4,1],[C4,1],[D4,1],[E4,1],[D4,1.5],[C4,0.5],[C4,2],
        [D4,1],[D4,1],[E4,1],[C4,1],[D4,1],[E4,0.5],[F4,0.5],[E4,1],[C4,1],
        [D4,1],[E4,0.5],[F4,0.5],[E4,1],[D4,1],[C4,1],[D4,1],[G3,2],
        [E4,1],[E4,1],[F4,1],[G4,1],[G4,1],[F4,1],[E4,1],[D4,1],
        [C4,1],[C4,1],[D4,1],[E4,1],[D4,1.5],[C4,0.5],[C4,2]
      ]
    },
    {
      title: "小星星 Twinkle Star",
      composer: "Mozart / Traditional",
      bpm: 108,
      meter: 4,
      timbre: "celesta",
      chords: [[C3,E3,G3],[F3,A3,C4],[C3,E3,G3],[G3,B3,D4],[C3,E3,G3],[G3,B3,D4],[C3,E3,G3],[G3,B3,D4]],
      melody: [
        [C4,1],[C4,1],[G4,1],[G4,1],[A4,1],[A4,1],[G4,2],
        [F4,1],[F4,1],[E4,1],[E4,1],[D4,1],[D4,1],[C4,2],
        [G4,1],[G4,1],[F4,1],[F4,1],[E4,1],[E4,1],[D4,2],
        [G4,1],[G4,1],[F4,1],[F4,1],[E4,1],[E4,1],[D4,2],
        [C4,1],[C4,1],[G4,1],[G4,1],[A4,1],[A4,1],[G4,2],
        [F4,1],[F4,1],[E4,1],[E4,1],[D4,1],[D4,1],[C4,2]
      ]
    },
    {
      title: "給愛麗絲 Für Elise",
      composer: "Beethoven",
      bpm: 120,
      meter: 3,
      timbre: "piano",
      chords: [[A3,C4,E4],[E3,Gs3,B3],[A3,C4,E4],[C3,E3,G3],[G3,B3,D4],[A3,C4,E4],[E3,Gs3,B3],[A3,C4,E4]],
      melody: [
        [E5,0.5],[Ds5,0.5],[E5,0.5],[Ds5,0.5],[E5,0.5],[B4,0.5],[D5,0.5],[C5,0.5],[A4,1],[0,0.5],
        [C4,0.5],[E4,0.5],[A4,0.5],[B4,1],[0,0.5],[E4,0.5],[Gs4,0.5],[B4,0.5],[C5,1],[0,0.5],
        [E4,0.5],[E5,0.5],[Ds5,0.5],[E5,0.5],[Ds5,0.5],[E5,0.5],[B4,0.5],[D5,0.5],[C5,0.5],[A4,1],[0,0.5],
        [C4,0.5],[E4,0.5],[A4,0.5],[B4,1],[0,0.5],[E4,0.5],[C5,0.5],[B4,0.5],[A4,1.5],
        [B4,0.5],[C5,0.5],[D5,0.5],[E5,1.5],[G4,0.5],[F5,0.5],[E5,0.5],[D5,1.5],
        [F4,0.5],[E5,0.5],[D5,0.5],[C5,1.5],[E4,0.5],[D5,0.5],[C5,0.5],[B4,1.5],
        [E5,0.5],[Ds5,0.5],[E5,0.5],[Ds5,0.5],[E5,0.5],[B4,0.5],[D5,0.5],[C5,0.5],[A4,1],[0,0.5],
        [C4,0.5],[E4,0.5],[A4,0.5],[B4,1],[0,0.5],[E4,0.5],[C5,0.5],[B4,0.5],[A4,2]
      ]
    },
    {
      title: "卡農 Canon in D",
      composer: "Pachelbel",
      bpm: 88,
      meter: 4,
      timbre: "harp",
      chords: [[D3,Fs3,A3],[A3,Cs4,E4],[B3,D4,Fs4],[Fs3,A3,Cs4],[G3,B3,D4],[D3,Fs3,A3],[G3,B3,D4],[A3,Cs4,E4]],
      melody: [
        [Fs5,2],[E5,2],[D5,2],[Cs5,2],[B4,2],[A4,2],[B4,2],[Cs5,2],
        [D5,1],[Fs5,1],[A5,1],[G5,1],[Fs5,1],[D5,1],[Fs5,1],[E5,1],
        [D5,1],[B4,1],[D5,1],[A5,1],[G5,1],[B5,1],[A5,1],[G5,1],
        [Fs5,0.5],[D5,0.5],[E5,0.5],[Fs5,0.5],[E5,0.5],[Cs5,0.5],[D5,0.5],[E5,0.5],
        [D5,0.5],[B4,0.5],[Cs5,0.5],[D5,0.5],[A4,0.5],[Fs4,0.5],[G4,0.5],[A4,0.5],
        [G4,0.5],[B4,0.5],[A4,0.5],[G4,0.5],[Fs4,0.5],[D4,0.5],[E4,0.5],[Fs4,0.5],
        [G4,0.5],[B4,0.5],[D5,0.5],[B4,0.5],[A4,1],[Cs5,1],[D5,2]
      ]
    },
    {
      title: "土耳其進行曲 Turkish March",
      composer: "Mozart",
      bpm: 132,
      meter: 4,
      timbre: "synth",
      chords: [[A3,C4,E4],[E3,Gs3,B3],[A3,C4,E4],[E3,Gs3,B3],[C3,E3,G3],[G3,B3,D4],[C3,E3,G3],[E3,Gs3,B3]],
      melody: [
        [B4,0.5],[A4,0.5],[Gs4,0.5],[A4,0.5],[C5,1],[0,1],
        [D5,0.5],[C5,0.5],[B4,0.5],[C5,0.5],[E5,1],[0,1],
        [F5,0.5],[E5,0.5],[Ds5,0.5],[E5,0.5],[B5,0.5],[A5,0.5],[Gs5,0.5],[A5,0.5],
        [B5,0.5],[A5,0.5],[Gs5,0.5],[A5,0.5],[C5,1],[A4,1],
        [E5,1],[F5,1],[G5,1],[G5,1],[A5,0.5],[G5,0.5],[F5,0.5],[E5,0.5],[D5,2],
        [E5,1],[F5,1],[G5,1],[G5,1],[A5,0.5],[G5,0.5],[F5,0.5],[E5,0.5],[D5,2],
        [C5,1],[D5,1],[E5,1],[E5,1],[F5,0.5],[E5,0.5],[D5,0.5],[C5,0.5],[B4,2],
        [C5,1],[D5,1],[E5,1],[C5,1],[B4,1],[A4,1],[A4,2]
      ]
    },
    {
      title: "命運交響曲 Symphony No. 5",
      composer: "Beethoven",
      bpm: 108,
      meter: 4,
      timbre: "strings",
      chords: [[C3,Eb3,G3],[G3,B3,D4],[C3,Eb3,G3],[F3,Ab4-12,C4],[G3,B3,D4],[C3,Eb3,G3]],
      melody: [
        [0,0.5],[G4,0.5],[G4,0.5],[G4,0.5],[Eb4,2],
        [0,0.5],[F4,0.5],[F4,0.5],[F4,0.5],[D4,2],
        [0,0.5],[G4,0.5],[G4,0.5],[G4,0.5],[Eb4,0.5],[Ab4,0.5],[Ab4,0.5],[Ab4,0.5],[G4,0.5],[Eb5,0.5],[Eb5,0.5],[Eb5,0.5],[C5,2],
        [0,0.5],[G4,0.5],[G4,0.5],[G4,0.5],[D4,0.5],[Ab4,0.5],[Ab4,0.5],[Ab4,0.5],[G4,0.5],[F5,0.5],[F5,0.5],[F5,0.5],[D5,2],
        [0,0.5],[G5,0.5],[G5,0.5],[F5,0.5],[Eb5,1],[C5,1],[D5,1],[B4,1],[C5,2]
      ]
    },
    {
      title: "天鵝湖 Swan Lake",
      composer: "Tchaikovsky",
      bpm: 102,
      meter: 4,
      timbre: "strings",
      chords: [[A3,C4,E4],[D3,F3,A3],[E3,Gs3,B3],[A3,C4,E4],[F3,A3,C4],[D3,F3,A3],[E3,Gs3,B3],[A3,C4,E4]],
      melody: [
        [E5,2],[A4,0.5],[B4,0.5],[C5,0.5],[D5,0.5],
        [E5,1.5],[C5,0.5],[E5,1.5],[C5,0.5],
        [E5,1.5],[A4,0.5],[C5,0.5],[A4,0.5],[F4,0.5],[D4,0.5],[A4,2],
        [0,1],[B4,0.5],[C5,0.5],[D5,1],[E5,1],
        [E5,2],[A4,0.5],[B4,0.5],[C5,0.5],[D5,0.5],
        [E5,1.5],[C5,0.5],[E5,1.5],[C5,0.5],
        [E5,1.5],[A4,0.5],[C5,0.5],[B4,0.5],[A4,2]
      ]
    },
    {
      title: "小夜曲 Eine kleine Nachtmusik",
      composer: "Mozart",
      bpm: 136,
      meter: 4,
      timbre: "strings",
      chords: [[G3,B3,D4],[D3,Fs3,A3],[G3,B3,D4],[D3,Fs3,A3],[G3,B3,D4],[C3,E3,G3],[D3,Fs3,A3],[G3,B3,D4]],
      melody: [
        [G4,1.5],[D4,0.5],[G4,1.5],[D4,0.5],[G4,0.5],[D4,0.5],[G4,0.5],[B4,0.5],[D5,2],
        [C5,1.5],[A4,0.5],[C5,1.5],[A4,0.5],[C5,0.5],[A4,0.5],[Fs4,0.5],[A4,0.5],[D4,2],
        [G4,1],[G4,1],[B4,0.5],[A4,0.5],[G4,1],[Fs4,1],[Fs4,1],[A4,0.5],[G4,0.5],[Fs4,1],
        [G4,1],[B4,1],[D5,1],[B4,1],[G4,2],[0,2]
      ]
    },
    {
      title: "綠袖子 Greensleeves",
      composer: "English Folk",
      bpm: 96,
      meter: 3,
      timbre: "harp",
      chords: [[A3,C4,E4],[G3,B3,D4],[A3,C4,E4],[E3,Gs3,B3],[A3,C4,E4],[G3,B3,D4],[E3,Gs3,B3],[A3,C4,E4]],
      melody: [
        [A4,1],[C5,2],[D5,1],[E5,1.5],[F5,0.5],[E5,1],
        [D5,2],[B4,1],[G4,1.5],[A4,0.5],[B4,1],
        [C5,2],[A4,1],[A4,1.5],[Gs4,0.5],[A4,1],
        [B4,2],[Gs4,1],[E4,3],
        [G5,2],[G5,1.5],[Fs5,0.5],[E5,1],
        [D5,2],[B4,1],[G4,1.5],[A4,0.5],[B4,1],
        [C5,1.5],[B4,0.5],[A4,1],[Gs4,1.5],[Fs4,0.5],[Gs4,1],[A4,3]
      ]
    },
    {
      title: "藍色多瑙河 The Blue Danube",
      composer: "Johann Strauss II",
      bpm: 144,
      meter: 3,
      timbre: "piano",
      chords: [[D3,Fs3,A3],[D3,Fs3,A3],[A3,Cs4,E4],[A3,Cs4,E4],[A3,Cs4,E4],[A3,Cs4,E4],[D3,Fs3,A3],[D3,Fs3,A3]],
      melody: [
        [D4,1],[Fs4,1],[A4,1],[A4,1],[A5,1],[0,1],[A5,1],[Fs5,1],[0,1],[Fs5,1],
        [D4,1],[Fs4,1],[A4,1],[A4,1],[A5,1],[0,1],[A5,1],[G5,1],[0,1],[G5,1],
        [Cs4,1],[E4,1],[B4,1],[B4,1],[B5,1],[0,1],[B5,1],[G5,1],[0,1],[G5,1],
        [Cs4,1],[E4,1],[B4,1],[B4,1],[B5,1],[0,1],[B5,1],[Fs5,1],[0,1],[Fs5,1],
        [D4,1],[Fs4,1],[A4,1],[D5,1],[Fs5,1],[0,1],[Fs5,1],[D5,1],[0,1],[D5,1],
        [A4,1],[D5,1],[Fs5,1],[E5,1],[Cs5,1],[A4,1],[D5,3]
      ]
    }
,
    {
      title: "康康舞曲 Can-Can",
      composer: "Offenbach",
      bpm: 152,
      meter: 4,
      timbre: "synth",
      chords: [[D3,Fs3,A3],[G3,B3,D4],[A3,Cs4,E4],[D3,Fs3,A3],[D3,Fs3,A3],[G3,B3,D4],[A3,Cs4,E4],[D3,Fs3,A3]],
      melody: [
        [D4,2],[D4,2],[E4,1],[G4,1],[Fs4,1],[E4,1],
        [A4,2],[A4,2],[A4,1],[B4,1],[Fs4,1],[G4,1],
        [E4,2],[E4,2],[E4,1],[G4,1],[Fs4,1],[E4,1],
        [D4,1],[A4,1],[G4,1],[Fs4,1],[E4,1],[D4,1],[Cs4,1],[A3,1],
        [D4,2],[D4,2],[E4,1],[G4,1],[Fs4,1],[E4,1],
        [A4,2],[A4,2],[A4,1],[B4,1],[Fs4,1],[G4,1],
        [E4,1],[Fs4,1],[G4,1],[E4,1],[A4,1],[Fs4,1],[G4,1],[E4,1],
        [D4,2],[A4,2],[D5,2],[0,2]
      ]
    },
    {
      title: "四季・春 Spring",
      composer: "Vivaldi",
      bpm: 114,
      meter: 4,
      timbre: "strings",
      chords: [[E3,Gs3,B3],[E3,Gs3,B3],[B3,Ds4,Fs4],[E3,Gs3,B3],[E3,Gs3,B3],[A3,Cs4,E4],[B3,Ds4,Fs4],[E3,Gs3,B3]],
      melody: [
        [E4,1],[Gs4,1],[Gs4,1],[Gs4,1],[Fs4,0.5],[E4,0.5],[B4,3],
        [B4,0.5],[A4,0.5],[Gs4,1],[Gs4,1],[Gs4,1],[Fs4,0.5],[E4,0.5],[B4,3],
        [B4,0.5],[A4,0.5],[Gs4,1],[A4,0.5],[B4,0.5],[A4,1],[Gs4,1],[Fs4,2],
        [E4,1],[Gs4,1],[Gs4,1],[Gs4,1],[Fs4,0.5],[E4,0.5],[B4,3],
        [B4,0.5],[A4,0.5],[Gs4,1],[A4,0.5],[B4,0.5],[A4,1],[Gs4,1],[Fs4,1],[B4,1],
        [Gs4,1],[Fs4,1],[E4,2]
      ]
    },
    {
      title: "匈牙利舞曲第5號 Hungarian Dance",
      composer: "Brahms",
      bpm: 128,
      meter: 4,
      timbre: "strings",
      chords: [[G3,Bb3,D4],[D3,Fs3,A3],[G3,Bb3,D4],[D3,Fs3,A3],[C3,Eb3,G3],[G3,Bb3,D4],[D3,Fs3,A3],[G3,Bb3,D4]],
      melody: [
        [D4,1.5],[G4,0.5],[Bb4,1.5],[G4,0.5],
        [Fs4,1],[G4,0.5],[A4,0.5],[G4,2],
        [Eb4,1],[F4,0.5],[G4,0.5],[F4,1],[Eb4,1],[D4,2],
        [D4,1.5],[G4,0.5],[Bb4,1.5],[G4,0.5],
        [Fs4,1],[G4,0.5],[A4,0.5],[G4,2],
        [C5,1],[Bb4,0.5],[A4,0.5],[G4,1],[Fs4,1],[G4,2]
      ]
    },
    {
      title: "搖籃曲 Lullaby",
      composer: "Brahms",
      bpm: 84,
      meter: 3,
      timbre: "celesta",
      chords: [[Eb3,G3,Bb3],[Eb3,G3,Bb3],[Bb3,D4,F4],[Bb3,D4,F4],[Ab3,C4,Eb4],[Eb3,G3,Bb3],[Bb3,D4,F4],[Eb3,G3,Bb3]],
      melody: [
        [0,2],[G4,0.5],[G4,0.5],[Bb4,2],[G4,0.5],[G4,0.5],[Bb4,2],
        [G4,0.5],[Bb4,0.5],[Eb5,1],[D5,1.5],[C5,0.5],[C5,1],[Bb4,1],
        [F4,0.5],[G4,0.5],[Ab4,1],[F4,1],[F4,0.5],[G4,0.5],[Ab4,2],
        [F4,0.5],[Ab4,0.5],[D5,0.5],[C5,0.5],[Bb4,1],[D5,1],[Eb5,2],
        [Eb4,0.5],[Eb4,0.5],[Eb5,2],[C5,0.5],[Ab4,0.5],[Bb4,2],
        [G4,0.5],[Eb4,0.5],[Ab4,1],[Bb4,1],[C5,1],[Bb4,2],
        [Eb4,0.5],[Eb4,0.5],[Eb5,2],[C5,0.5],[Ab4,0.5],[Bb4,2],
        [G4,0.5],[Eb4,0.5],[Ab4,1],[G4,1],[F4,1],[Eb4,2]
      ]
    },
    {
      title: "新世界交響曲 New World",
      composer: "Dvořák",
      bpm: 88,
      meter: 4,
      timbre: "harp",
      chords: [[C3,E3,G3],[F3,A3,C4],[C3,E3,G3],[G3,B3,D4],[A3,C4,E4],[F3,A3,C4],[G3,B3,D4],[C3,E3,G3]],
      melody: [
        [E4,1.5],[G4,0.5],[G4,2],[E4,1.5],[D4,0.5],[C4,2],
        [D4,1],[E4,1],[G4,1.5],[E4,0.5],[D4,4],
        [E4,1.5],[G4,0.5],[G4,2],[E4,1.5],[D4,0.5],[C4,2],
        [D4,1],[E4,1],[D4,1.5],[C4,0.5],[C4,4],
        [A4,1.5],[C5,0.5],[C5,2],[B4,1.5],[G4,0.5],[A4,2],
        [A4,1.5],[C5,0.5],[B4,1.5],[G4,0.5],[A4,4]
      ]
    },
    {
      title: "奇異恩典 Amazing Grace",
      composer: "Traditional",
      bpm: 86,
      meter: 3,
      timbre: "harp",
      chords: [[G3,B3,D4],[G3,B3,D4],[C3,E3,G3],[G3,B3,D4],[G3,B3,D4],[D3,Fs3,A3],[G3,B3,D4],[G3,B3,D4]],
      melody: [
        [0,2],[D4,1],[G4,2],[B4,0.5],[G4,0.5],[B4,2],[A4,1],[G4,2],[E4,1],[D4,2],
        [D4,1],[G4,2],[B4,0.5],[G4,0.5],[B4,2],[A4,1],[D5,3],[0,2],
        [B4,1],[D5,1.5],[B4,0.5],[G4,1],[D4,2],[E4,0.5],[G4,0.5],[G4,2],[E4,1],[D4,2],
        [D4,1],[G4,2],[B4,0.5],[G4,0.5],[B4,2],[A4,1],[G4,3]
      ]
    }
  ];

  MT.songs = songs;

  function buildPitchMappedNotes(song, difficulty) {
    const spb = 60 / song.bpm; // seconds per beat
    const raw = [];
    let cursor = 0;

    // Loop the melody twice so each track lasts ~40-65s
    const loops = 2;
    for (let rep = 0; rep < loops; rep++) {
      for (const [midi, beats] of song.melody) {
        if (midi > 0) {
          raw.push({ time: cursor * spb, midi, dur: Math.max(0.22, beats * spb * 0.92), beats });
        }
        cursor += beats;
      }
    }

    // Filter for EASY mode (keep main beats / avoid overly dense < 0.34s consecutive runs)
    const filtered = [];
    let lastTime = -1;
    for (let i = 0; i < raw.length; i++) {
      const n = raw[i];
      if (difficulty === "easy" && lastTime >= 0 && (n.time - lastTime) < 0.34) {
        continue;
      }
      filtered.push(n);
      lastTime = n.time;
    }

    // Map pitch contour smoothly to lanes 0..3
    const midis = filtered.map(n => n.midi);
    const minM = Math.min(...midis);
    const maxM = Math.max(...midis);
    const span = Math.max(1, maxM - minM);

    let lastLane = -1;
    let lastMidi = -1;
    const events = [];
    filtered.forEach((n, idx) => {
      const norm = (n.midi - minM) / span;
      let lane = Math.min(3, Math.max(0, Math.floor(norm * 3.99)));
      if (idx > 0 && n.midi !== lastMidi && lane === lastLane) {
        lane = n.midi > lastMidi ? Math.min(3, lane + 1) : Math.max(0, lane - 1);
      } else if (idx > 0 && n.midi === lastMidi && (n.time - filtered[idx - 1].time) < 0.28) {
        lane = (lastLane + 1) % 4;
      }
      lastLane = lane;
      lastMidi = n.midi;

      // Convert sustained notes (>= 1.5 beats and >= 0.65s) into Hold Notes
      const nextGap = idx + 1 < filtered.length ? (filtered[idx + 1].time - n.time) : n.dur;
      const isHold = n.beats >= 1.5 && n.dur >= 0.65 && nextGap >= 0.65;
      const holdDur = isHold ? Math.min(n.dur * 0.82, nextGap - 0.14) : 0;

      const mainEv = {
        time: 2 + n.time,
        lane,
        note: n.midi,
        dur: n.dur,
        holdDur: holdDur >= 0.42 ? holdDur : 0,
        holdActive: false,
        holdDone: false,
        isDual: false,
        judged: false
      };
      events.push(mainEv);

      // Add harmonious Dual/Chord Notes on selected strong accents in NORMAL mode
      if (difficulty === "normal" && !mainEv.holdDur && idx > 0 && idx % 12 === 0 && nextGap >= 0.36) {
        const dualLane = (lane + 2) % 4;
        const barIdx = Math.floor((n.time / spb) / (song.meter || 4));
        const chord = song.chords[barIdx % song.chords.length];
        mainEv.isDual = true;
        events.push({
          time: mainEv.time,
          lane: dualLane,
          note: chord[0] + 12,
          dur: n.dur * 0.9,
          holdDur: 0,
          holdActive: false,
          holdDone: false,
          isDual: true,
          judged: false
        });
      }
    });

    // Generate authentic backing accompaniment events (bass, chords, drums)
    const backing = [];
    const totalBeats = Math.ceil(cursor);
    const meter = song.meter || 4;
    for (let b = 0; b < totalBeats; b++) {
      const bar = Math.floor(b / meter);
      const beatInBar = b % meter;
      const chord = song.chords[bar % song.chords.length];
      const t = 2 + b * spb;

      if (meter === 3) {
        // 3/4 Waltz feel: Oom-pah-pah
        if (beatInBar === 0) {
          backing.push({ time: t, type: "kick", volume: 0.28 });
          backing.push({ time: t, type: "bass", midi: chord[0] - 12, dur: spb * 0.9, volume: 0.14 });
        } else {
          backing.push({ time: t, type: "hat", volume: 0.04 });
          chord.forEach(m => backing.push({ time: t, type: "chord", midi: m, dur: spb * 0.65, volume: 0.045 }));
        }
      } else {
        // 4/4 Groove: Kick on 1 & 3, Snare on 2 & 4, Warm arpeggio/chords
        if (beatInBar === 0 || beatInBar === 2) {
          backing.push({ time: t, type: "kick", volume: 0.30 });
          backing.push({ time: t, type: "bass", midi: chord[0] - 12, dur: spb * 0.85, volume: 0.13 });
        } else {
          backing.push({ time: t, type: "snare", volume: 0.085 });
        }
        backing.push({ time: t, type: "hat", volume: beatInBar % 2 === 0 ? 0.045 : 0.03 });
        backing.push({ time: t + spb * 0.5, type: "hat", volume: 0.025 });

        if (beatInBar === 0) {
          chord.forEach(m => backing.push({ time: t, type: "chord", midi: m, dur: spb * 1.8, volume: 0.045 }));
        } else {
          const arpNote = chord[beatInBar % chord.length];
          backing.push({ time: t, type: "arp", midi: arpNote + 12, dur: spb * 0.55, volume: 0.035 });
        }
      }
    }

    return {
      events,
      backing,
      bpm: song.bpm,
      timbre: song.timbre || "piano",
      duration: 2 + cursor * spb,
      title: song.title,
      composer: song.composer,
      custom: false,
      songIndex: songs.indexOf(song)
    };
  }

  MT.createBuiltInChart = function(songIndex, difficulty="easy") {
    const song = songs[songIndex] || songs[0];
    return buildPitchMappedNotes(song, difficulty);
  };

  MT.createCustomChart = function(onsets, bpm, duration, difficulty="easy") {
    const events = [];
    const minGap = difficulty === "easy" ? 0.36 : 0.19;
    let lastTime = -1;
    let lastLane = -1;

    onsets.forEach((onset, i) => {
      const t = typeof onset === "number" ? onset : onset.time;
      const brightness = typeof onset === "number" ? 0.5 : (onset.brightness ?? 0.5);
      if (lastTime >= 0 && t - lastTime < minGap) return;
      if (difficulty === "easy" && onset.strength !== undefined && onset.strength < 0.35 && i % 2 === 1) return;

      // Map spectral brightness + rhythmic alternation cleanly across 4 lanes
      let lane = Math.min(3, Math.max(0, Math.floor(brightness * 3.99)));
      if (lane === lastLane) {
        lane = (lane + (i % 2 === 0 ? 1 : 3)) % 4;
      }
      lastLane = lane;
      lastTime = t;
      events.push({ time: 2 + t, lane, note: 60 + lane * 4, dur: 0.35, judged: false });
    });

    return { events, backing: [], bpm, timbre: "perc", duration: 2 + duration, title: "自訂歌曲", custom: true, songIndex: "custom" };
  };

  MT.formatTime = function(seconds) {
    const s = Math.max(0, Math.floor(seconds || 0));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
})(window.MelodyTiles = window.MelodyTiles || {});
