/* =========================================================
   THAYLA — áudio procedural (WebAudio, sem arquivos)
   ========================================================= */

var Sfx = (function () {
  var ac = null, master = null, rainGain = null, rainFilter = null;
  var droneGain = null, ready = false, muted = false;
  var noiseBuf = null;
  var masterLevel = 0.75;

  function resumeAudio() {
    if (!ac || ac.state !== 'suspended') return;
    try {
      var resuming = ac.resume();
      if (resuming && typeof resuming.catch === 'function') {
        resuming.catch(function (error) { console.warn('Não foi possível iniciar o áudio:', error); });
      }
    } catch (error) {
      console.warn('Não foi possível iniciar o áudio:', error);
    }
  }

  function init() {
    if (ready) {
      resumeAudio();
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { ac = null; return; }

    master = ac.createGain();
    master.gain.value = masterLevel;
    master.connect(ac.destination);

    var len = Math.floor(ac.sampleRate * 2);
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    /* chuva / chiado ambiente */
    var src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    rainFilter = ac.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1400;
    rainFilter.Q.value = 0.5;

    rainGain = ac.createGain();
    rainGain.gain.value = 0.0;

    src.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    src.start();

    /* drone grave */
    droneGain = ac.createGain();
    droneGain.gain.value = 0.035;
    droneGain.connect(master);

    var o1 = ac.createOscillator(); o1.type = 'sine'; o1.frequency.value = 48;
    var o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = 72.5;
    var o3 = ac.createOscillator(); o3.type = 'triangle'; o3.frequency.value = 36;
    var g3 = ac.createGain(); g3.gain.value = 0.3;
    o1.connect(droneGain); o2.connect(droneGain); o3.connect(g3); g3.connect(droneGain);
    o1.start(); o2.start(); o3.start();

    ready = true;
    resumeAudio();
  }

  function now() { return ac ? ac.currentTime : 0; }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ready || muted) return;
    var o = ac.createOscillator();
    var g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, now());
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now() + dur);
    g.gain.setValueAtTime(0.0001, now());
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now() + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now() + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(now() + dur + 0.02);
  }

  function noise(dur, freq, q, vol, type) {
    if (!ready || muted) return;
    var s = ac.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    var f = ac.createBiquadFilter();
    f.type = type || 'lowpass';
    f.frequency.value = freq;
    f.Q.value = q || 1;
    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now());
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now() + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now() + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(); s.stop(now() + dur + 0.02);
  }

  function voice(freq, dur, vol, slideTo) {
    if (!ready || muted) return;
    var o = ac.createOscillator();
    var env = ac.createGain();
    var formants = [
      { freq: 620, gain: 0.75 },
      { freq: 1180, gain: 0.45 },
      { freq: 2350, gain: 0.2 }
    ];
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, now());
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now() + dur);
    env.gain.setValueAtTime(0.0001, now());
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now() + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now() + dur);
    for (var i = 0; i < formants.length; i++) {
      var filter = ac.createBiquadFilter();
      var branch = ac.createGain();
      filter.type = 'bandpass';
      filter.frequency.value = formants[i].freq;
      filter.Q.value = 2.2;
      branch.gain.value = formants[i].gain;
      o.connect(filter); filter.connect(branch); branch.connect(env);
    }
    env.connect(master);
    o.start(); o.stop(now() + dur + 0.02);
  }

  function pain() {
    noise(0.32, 800, 1, 0.2, 'bandpass');
    voice(rand(185, 220), 0.42, 0.2, rand(78, 96));
    voice(rand(285, 340), 0.24, 0.07, rand(145, 180));
    tone(rand(82, 105), 0.38, 'triangle', 0.15, rand(42, 58));
  }

  return {
    init: init,
    setMuted: function (m) { muted = m; if (master) master.gain.value = m ? 0 : masterLevel; },
    isMuted: function () { return muted; },
    setVolume: function (volume) {
      masterLevel = Math.max(0, Math.min(1, volume));
      if (master && !muted) master.gain.value = masterLevel;
      return masterLevel;
    },
    getVolume: function () { return masterLevel; },
    toggleMute: function () { this.setMuted(!muted); return muted; },

    setRain: function (amount) {
      if (!ready) return;
      rainGain.gain.linearRampToValueAtTime(amount * 0.05, now() + 0.8);
    },

    shoot: function () {
      noise(0.035, 6200, 1.2, 0.42, 'highpass');
      noise(0.16, 1450, 0.7, 0.32, 'bandpass');
      noise(0.23, 420, 0.8, 0.13, 'lowpass');
      tone(rand(155, 190), 0.12, 'square', 0.18, 48);
      tone(68, 0.19, 'sine', 0.18, 34);
      setTimeout(function () { noise(0.035, 2600, 1, 0.055, 'highpass'); }, 75);
    },
    shotgun: function () {
      noise(0.06, 4700, 1.1, 0.5, 'highpass');
      noise(0.38, 820, 0.55, 0.53, 'lowpass');
      noise(0.24, 240, 0.7, 0.2, 'lowpass');
      tone(92, 0.32, 'sawtooth', 0.26, 28);
      tone(43, 0.46, 'sine', 0.24, 24);
    },
    rifle: function () {
      noise(0.045, 6800, 1.2, 0.46, 'highpass');
      noise(0.26, 1900, 0.7, 0.3, 'bandpass');
      noise(0.34, 520, 0.7, 0.16, 'lowpass');
      tone(138, 0.16, 'square', 0.2, 42);
      tone(56, 0.3, 'sine', 0.2, 28);
    },
    bazooka: function () {
      noise(0.08, 3600, 1.1, 0.42, 'highpass');
      noise(0.55, 620, 0.5, 0.5, 'lowpass');
      noise(0.4, 160, 0.7, 0.24, 'lowpass');
      tone(74, 0.48, 'sawtooth', 0.24, 22);
      tone(39, 0.7, 'sine', 0.22, 18);
    },
    dry: function () { noise(0.03, 3000, 1, 0.12, 'highpass'); },
    knife: function () { noise(0.11, 4200, 1.2, 0.16, 'highpass'); },
    hit: function () {
      noise(0.07, 1100, 0.9, 0.32, 'bandpass');
      tone(160, 0.07, 'square', 0.09, 72);
    },
    footstep: function () {
      noise(0.05, 850, 0.8, 0.12, 'lowpass');
      noise(0.03, 2300, 1.1, 0.075, 'highpass');
      tone(rand(62, 82), 0.07, 'sine', 0.085, 45);
    },
    mountStep: function () {
      noise(0.09, 320, 0.8, 0.16, 'lowpass');
      tone(rand(46, 62), 0.1, 'triangle', 0.1, 30);
    },
    mount: function () {
      noise(0.4, 470, 0.7, 0.15);
      tone(118, 0.36, 'sawtooth', 0.08, 68);
      tone(70, 0.5, 'sine', 0.1, 42);
    },
    pounce: function () {
      noise(0.14, 1500, 1.3, 0.15, 'bandpass');
      tone(150, 0.2, 'sawtooth', 0.07, 58);
    },
    zombieStep: function () {
      noise(0.11, 460, 0.8, 0.19, 'lowpass');
      noise(0.055, 1250, 1.1, 0.1, 'bandpass');
      tone(rand(52, 68), 0.12, 'triangle', 0.12, 34);
    },
    zombieGroan: function () {
      var dur = rand(0.45, 0.8);
      noise(dur, rand(380, 720), 1, 0.2, 'bandpass');
      tone(rand(68, 92), dur, 'sawtooth', 0.13, rand(40, 58));
      voice(rand(72, 94), dur, 0.15, rand(46, 60));
    },
    zombieAttack: function () {
      noise(0.24, 1450, 1.2, 0.2, 'bandpass');
      tone(rand(110, 150), 0.3, 'sawtooth', 0.16, rand(48, 68));
      voice(rand(125, 165), 0.3, 0.13, rand(58, 76));
    },
    dogBark: function () {
      tone(rand(210, 270), 0.09, 'square', 0.1, 130);
      tone(rand(130, 170), 0.16, 'sawtooth', 0.08, 70);
      noise(0.13, 900, 1.3, 0.09, 'bandpass');
    },
    dogGrowl: function () {
      tone(rand(66, 88), 0.32, 'sawtooth', 0.07, 44);
      noise(0.3, 430, 1.1, 0.06, 'lowpass');
    },
    dogHowl: function () {
      tone(rand(290, 350), 0.5, 'sawtooth', 0.07, 170);
      tone(rand(190, 240), 0.62, 'triangle', 0.06, 120);
      noise(0.48, 720, 0.9, 0.06, 'bandpass');
    },
    dogBite: function () {
      noise(0.11, 1500, 1.4, 0.16, 'bandpass');
      tone(rand(115, 150), 0.16, 'sawtooth', 0.09, 58);
    },
    crateHit: function () {
      noise(0.07, rand(700, 1100), 0.8, 0.12, 'bandpass');
      tone(rand(95, 125), 0.08, 'triangle', 0.1, 45);
    },
    crateBreak: function () {
      noise(0.2, 480, 0.7, 0.2, 'lowpass');
      noise(0.11, 2100, 0.9, 0.13, 'highpass');
      tone(120, 0.16, 'sawtooth', 0.12, 38);
    },
    enemyHurt: function () {
      noise(0.07, 750, 0.9, 0.26);
      tone(rand(95, 130), 0.08, 'square', 0.06, 60);
    },
    splat: function () { noise(0.16, 420, 0.7, 0.26); tone(90, 0.14, 'sine', 0.1, 40); },
    boom: function () {
      noise(0.5, 190, 0.6, 0.34);
      tone(58, 0.55, 'sine', 0.3, 26);
      tone(120, 0.3, 'triangle', 0.14, 48);
    },
    hurt: function () {
      tone(260, 0.18, 'sawtooth', 0.28, 95);
      tone(120, 0.28, 'triangle', 0.2, 60);
      pain();
    },
    mutate: function () {
      noise(1.05, 260, 0.8, 0.28);
      tone(54, 1.25, 'sawtooth', 0.22, 25);
      tone(81, 0.95, 'square', 0.08, 36);
      setTimeout(function () { noise(0.12, 1500, 1.2, 0.15, 'bandpass'); }, 180);
      setTimeout(function () {
        noise(0.18, 520, 1.2, 0.18, 'bandpass');
        tone(155, 0.32, 'sawtooth', 0.1, 52);
      }, 430);
      voice(105, 0.95, 0.13, 38);
      setTimeout(function () { noise(0.2, 820, 0.9, 0.13, 'lowpass'); }, 700);
    },
    revert: function () {
      tone(90, 0.8, 'sine', 0.12, 240);
      noise(0.5, 500, 0.8, 0.1);
    },
    pickup: function () { tone(620, 0.07, 'square', 0.09); tone(880, 0.09, 'square', 0.07); },
    key: function () { tone(523, 0.08, 'triangle', 0.1); tone(784, 0.12, 'triangle', 0.09); },
    door: function () { noise(0.3, 320, 0.8, 0.2); tone(70, 0.3, 'sine', 0.1, 45); },
    locked: function () { tone(140, 0.08, 'square', 0.1); tone(110, 0.12, 'square', 0.1); },
    ui: function () { tone(700, 0.04, 'square', 0.05); },
    type: function () { noise(0.015, 2400, 1, 0.05, 'highpass'); },
    growl: function () {
      tone(rand(58, 84), rand(0.35, 0.8), 'sawtooth', 0.07, rand(40, 55));
      noise(0.4, rand(300, 700), 0.8, 0.05);
    },
    heal: function () { tone(440, 0.1, 'sine', 0.1); tone(554, 0.1, 'sine', 0.1); tone(659, 0.2, 'sine', 0.1); },
    acid: function () { noise(0.18, 900, 1.4, 0.16, 'bandpass'); },
    spitCharge: function () {
      tone(rand(170, 230), 0.34, 'sawtooth', 0.045, 84);
      noise(0.26, 760, 1.2, 0.07, 'bandpass');
    },
    spit: function () {
      noise(0.16, 1250, 1.6, 0.2, 'bandpass');
      tone(230, 0.12, 'square', 0.06, 92);
    },
    web: function () {
      noise(0.2, 1900, 2.2, 0.13, 'highpass');
      tone(260, 0.14, 'triangle', 0.05, 130);
    },
    roar: function () { tone(110, 1.1, 'sawtooth', 0.2, 38); noise(0.8, 500, 0.6, 0.2); },
    chimeraRoar: function () {
      tone(74, 1.5, 'sawtooth', 0.22, 32);
      tone(112, 1.1, 'square', 0.1, 44);
      noise(1.1, 380, 0.7, 0.24);
      voice(64, 1.2, 0.18, 38);
    },
    alarm: function () { tone(880, 0.25, 'square', 0.07, 660); },
    inject: function () { tone(180, 0.5, 'sine', 0.12, 420); noise(0.3, 1500, 1, 0.08); },
    save: function () { tone(392, 0.12, 'triangle', 0.09); tone(523, 0.12, 'triangle', 0.09); tone(784, 0.4, 'triangle', 0.09); },
    ending: function (kind) {
      if (kind === 'cure') {
        setTimeout(function () { tone(130, 0.8, 'sine', 0.12, 210); }, 120);
        setTimeout(function () { noise(0.4, 1800, 1, 0.1, 'highpass'); }, 260);
        setTimeout(function () { tone(392, 0.5, 'triangle', 0.08); }, 700);
      } else if (kind === 'shoot') {
        setTimeout(function () {
          noise(0.28, 1100, 0.6, 0.4, 'lowpass');
          noise(0.05, 4200, 1.1, 0.28, 'highpass');
          tone(70, 0.5, 'sine', 0.2, 30);
        }, 260);
      } else {
        setTimeout(function () { noise(0.9, 620, 0.7, 0.14); }, 180);
        setTimeout(function () { noise(0.7, 240, 0.8, 0.12, 'lowpass'); }, 900);
      }
      var seq = kind === 'shoot' ? [196, 174.6, 146.8, 110]
        : kind === 'leave' ? [174.6, 155.6, 130.8]
        : [261.6, 329.6, 392, 523.2];
      seq.forEach(function (f, i) {
        setTimeout(function () { tone(f, 2.2, 'sine', 0.06); }, 500 + i * 320);
      });
    }
  };
})();
