/* Stardew Valley SFX Manager with Web Audio API 8-bit Fallback */
(function () {
  'use strict';

  var MUTE_KEY = 'sv_ledger_muted';
  var muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}

  var BASE = 'public/stardew/sfx/';
  var MAP = {
    coin: 'coin.wav',
    sell: 'sell.wav',
    dwop: 'dwop.wav',
    dwoop: 'dwoop.wav',
    pick: 'pickUpItem.wav',
    cancel: 'cancel.wav',
    shwip: 'shwip.wav',
    select: 'smallSelect.wav',
    bigSelect: 'bigSelect.wav',
    openBox: 'openBox.wav',
    complete: 'questcomplete.wav',
    reward: 'reward.wav',
    junimo: 'junimoMeep1.wav',
    swap: 'toolSwap.wav'
  };

  var audioCache = {};
  var failedSet = {};
  var actx = null;

  function getCtx() {
    if (!actx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        try { actx = new Ctx(); } catch (e) {}
      }
    }
    if (actx && actx.state === 'suspended') {
      try { actx.resume(); } catch (e) {}
    }
    return actx;
  }

  /* 8-bit Web Audio API fallback synthesizer */
  function synthFallback(kind) {
    var ctx = getCtx();
    if (!ctx) return;
    var now = ctx.currentTime;

    function tone(freq, dur, type, startOffset, vol, freqEnd) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + startOffset + dur);
      }
      gain.gain.setValueAtTime(vol || 0.12, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.01);
    }

    if (kind === 'coin' || kind === 'sell') {
      /* Crisp two-note golden coin chime (B5 -> E6) */
      tone(987.77, 0.075, 'square', 0, 0.11);
      tone(1318.51, 0.22, 'square', 0.07, 0.12);
      tone(2637.02, 0.12, 'triangle', 0.07, 0.06);
    } else if (kind === 'dwop' || kind === 'select' || kind === 'bigSelect' || kind === 'swap') {
      /* Warm wooden marimba/dwop tap */
      tone(320, 0.055, 'triangle', 0, 0.16, 460);
      tone(520, 0.04, 'sine', 0.025, 0.08);
    } else if (kind === 'pick' || kind === 'openBox') {
      /* Quick upward item pickup pop */
      tone(440, 0.05, 'triangle', 0, 0.12, 740);
      tone(880, 0.07, 'square', 0.045, 0.07);
    } else if (kind === 'cancel' || kind === 'shwip' || kind === 'dwoop') {
      /* Gentle downward page-flip / cancel */
      tone(420, 0.08, 'triangle', 0, 0.12, 210);
      tone(260, 0.09, 'sine', 0.05, 0.08, 160);
    } else if (kind === 'complete' || kind === 'reward') {
      /* Bright 4-note Stardew quest fanfare */
      tone(523.25, 0.09, 'square', 0, 0.1);
      tone(659.25, 0.09, 'square', 0.09, 0.1);
      tone(783.99, 0.09, 'square', 0.18, 0.1);
      tone(1046.5, 0.28, 'square', 0.27, 0.11);
    } else if (kind === 'junimo') {
      /* Adorable Junimo chirp */
      tone(880, 0.06, 'sine', 0, 0.12, 1320);
      tone(1174, 0.09, 'sine', 0.07, 0.11, 1568);
    } else {
      tone(480, 0.05, 'triangle', 0, 0.1);
    }
  }

  function play(kind, volume) {
    if (muted) return;
    var file = MAP[kind] || MAP.dwop;
    if (failedSet[kind]) {
      synthFallback(kind);
      return;
    }
    try {
      var src = BASE + file;
      var baseAudio = audioCache[kind];
      if (!baseAudio) {
        baseAudio = new Audio(src);
        baseAudio.preload = 'auto';
        baseAudio.onerror = function () {
          failedSet[kind] = true;
        };
        audioCache[kind] = baseAudio;
      }
      var inst = baseAudio.cloneNode();
      inst.volume = typeof volume === 'number' ? volume : (kind === 'coin' || kind === 'sell' ? 0.55 : 0.45);
      inst.onerror = function () {
        failedSet[kind] = true;
        synthFallback(kind);
      };
      var p = inst.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          synthFallback(kind);
        });
      }
    } catch (e) {
      failedSet[kind] = true;
      synthFallback(kind);
    }
  }

  function isMuted() { return muted; }

  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
    return muted;
  }

  function toggleMute() {
    var next = setMuted(!muted);
    if (!next) play('dwop', 0.4);
    return next;
  }

  /* Pre-warm common SFX quietly */
  function preload() {
    ['coin', 'dwop', 'pick', 'cancel', 'junimo'].forEach(function (k) {
      if (!audioCache[k]) {
        var a = new Audio(BASE + MAP[k]);
        a.preload = 'auto';
        a.onerror = function () { failedSet[k] = true; };
        audioCache[k] = a;
      }
    });
  }

  window.StardewSFX = {
    play: play,
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute,
    preload: preload
  };
})();
