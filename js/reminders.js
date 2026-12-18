// Felix Learning OS — Timed Push Reminder & Next-Item Notification Engine
// Works on macOS, Android Tablet (Chrome PWA), and iPhone (iOS 16.4+ Home Screen Standalone PWA)

window.HubReminders = (() => {
  const CFG_KEY = 'felix-learning-hub-reminder-cfg-v1';
  const FIRED_KEY = 'felix-learning-hub-reminder-fired-v1';

  let deferredInstallPrompt = null;
  let watchTimer = null;
  let onUpdateCb = null;
  let getScheduleCb = null;
  let getModuleCb = null;
  let isSlotDoneCb = null;

  function loadCfg() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      return {
        enabled: saved.enabled !== false,
        leadMinutes: Number(saved.leadMinutes ?? 5), // 0, 5, 10, 15 min before start
        notifyAtStart: saved.notifyAtStart !== false,
        notifyNextOnEnd: saved.notifyNextOnEnd !== false,
        soundEnabled: saved.soundEnabled !== false,
        ntfyTopic: saved.ntfyTopic || ''
      };
    } catch {
      return { enabled: true, leadMinutes: 5, notifyAtStart: true, notifyNextOnEnd: true, soundEnabled: true, ntfyTopic: '' };
    }
  }

  function saveCfg(cfg) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch {}
  }

  function loadFired() {
    try {
      const raw = localStorage.getItem(FIRED_KEY);
      const map = raw ? JSON.parse(raw) : {};
      // Prune entries older than 2 days
      const today = window.HubConnectors.todayTaipei(0);
      const yesterday = window.HubConnectors.todayTaipei(-1);
      const clean = {};
      for (const [k, v] of Object.entries(map)) {
        if (k.startsWith(today) || k.startsWith(yesterday)) clean[k] = v;
      }
      return clean;
    } catch {
      return {};
    }
  }

  function markFired(key) {
    const map = loadFired();
    map[key] = Date.now();
    try { localStorage.setItem(FIRED_KEY, JSON.stringify(map)); } catch {}
  }

  function hasFired(key) {
    return Boolean(loadFired()[key]);
  }

  function getDeviceEnv() {
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true;
    const notifSupported = typeof Notification !== 'undefined';
    const permission = notifSupported ? Notification.permission : 'unsupported';
    return { isIOS, isAndroid, isStandalone, notifSupported, permission, canPromptInstall: Boolean(deferredInstallPrompt) };
  }

  function parseHM(hm) {
    const [h, m] = String(hm || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  }

  function nowTaipeiParts() {
    const now = new Date();
    try {
      const fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Taipei',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false
      });
      const parts = Object.fromEntries(fmt.formatToParts(now).map(p => [p.type, p.value]));
      const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
      const wd = new Date(`${dateStr}T12:00:00+08:00`).getDay();
      const hour = Number(parts.hour) % 24;
      const minute = Number(parts.minute);
      const second = Number(parts.second);
      return { dateStr, wd, hour, minute, second, totalMin: hour * 60 + minute };
    } catch {
      const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
      const dateStr = window.HubConnectors.todayTaipei(0);
      return { dateStr, wd: now.getDay(), hour: h, minute: m, second: s, totalMin: h * 60 + m };
    }
  }

  // Returns { currentSlot, nextSlot, nextInMinutes, nextIsTomorrow }
  function computeTimelineStatus() {
    if (typeof getScheduleCb !== 'function') return { currentSlot: null, nextSlot: null, nextInMinutes: null, nextIsTomorrow: false };
    const schedule = getScheduleCb() || [];
    const { dateStr, wd, totalMin } = nowTaipeiParts();

    const todaySlots = schedule
      .filter(s => Array.isArray(s.days) && s.days.includes(wd))
      .map(s => ({ ...s, startMin: parseHM(s.start), endMin: parseHM(s.end) || (parseHM(s.start) + (Number(s.durationMin) || 30)) }))
      .sort((a, b) => a.startMin - b.startMin);

    let currentSlot = null;
    let nextSlot = null;
    let nextInMinutes = null;
    let nextIsTomorrow = false;

    for (const s of todaySlots) {
      const done = isSlotDoneCb ? isSlotDoneCb(dateStr, s.id) : false;
      if (!done && totalMin >= s.startMin && totalMin < s.endMin) {
        currentSlot = s;
      } else if (!done && s.startMin > totalMin && !nextSlot) {
        nextSlot = s;
        nextInMinutes = s.startMin - totalMin;
      }
    }

    // If no more slots today, look ahead up to 7 days
    if (!nextSlot) {
      for (let offset = 1; offset <= 7; offset++) {
        const nextWd = (wd + offset) % 7;
        const slots = schedule
          .filter(s => Array.isArray(s.days) && s.days.includes(nextWd))
          .map(s => ({ ...s, startMin: parseHM(s.start), endMin: parseHM(s.end) }))
          .sort((a, b) => a.startMin - b.startMin);
        if (slots.length > 0) {
          nextSlot = slots[0];
          nextInMinutes = (offset * 1440) - totalMin + nextSlot.startMin;
          nextIsTomorrow = offset === 1;
          nextSlot._dayOffset = offset;
          nextSlot._weekday = nextWd;
          break;
        }
      }
    }

    return { currentSlot, nextSlot, nextInMinutes, nextIsTomorrow, todaySlots, nowTotalMin: totalMin, dateStr };
  }

  function playChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [587.33, 880.0]; // D5 -> A5 gentle chime
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t0 = ctx.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.36);
      });
    } catch {}
  }

  async function sendPushNotification({ title, body, tag, slotId = '', requireInteraction = false }) {
    const cfg = loadCfg();
    if (cfg.soundEnabled) playChime();
    if (navigator.vibrate) {
      try { navigator.vibrate([180, 90, 180]); } catch {}
    }

    // 1. Optional ntfy.sh remote push (works even on locked phone via ntfy iOS/Android app)
    if (cfg.ntfyTopic && cfg.ntfyTopic.trim() && navigator.onLine) {
      try {
        fetch(`https://ntfy.sh/${encodeURIComponent(cfg.ntfyTopic.trim())}`, {
          method: 'POST',
          headers: { 'Title': title.replace(/[^\x20-\x7E]/g, '') || 'Felix Learning OS', 'Priority': 'high', 'Tags': 'alarm_clock' },
          body: `${title}\n${body}`
        }).catch(() => {});
      } catch {}
    }

    // 2. Service Worker Notification (Best for iOS Home Screen PWA & Android PWA)
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const options = {
        body,
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        tag: tag || `hub-reminder-${Date.now()}`,
        renotify: true,
        requireInteraction,
        vibrate: [200, 100, 200],
        data: { slotId, url: slotId ? `./index.html#focus=${encodeURIComponent(slotId)}` : './index.html' },
        actions: slotId ? [
          { action: 'start-focus', title: '▶ 立即開始專注' },
          { action: 'snooze-10', title: '⏰ 10 分鐘後再提醒' }
        ] : []
      };

      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          if (reg && typeof reg.showNotification === 'function') {
            await reg.showNotification(title, options);
            return { ok: true, channel: 'service-worker' };
          }
        }
      } catch {}

      try {
        const n = new Notification(title, { body, icon: './icons/icon-192.png', tag: options.tag });
        n.onclick = () => {
          window.focus();
          if (slotId && window.HubApp?.startFocusBySlotId) window.HubApp.startFocusBySlotId(slotId);
        };
        return { ok: true, channel: 'web-notification' };
      } catch {}
    }

    return { ok: false, channel: 'in-app-only' };
  }

  async function requestPermission() {
    const env = getDeviceEnv();
    if (!env.notifSupported) {
      return { ok: false, reason: env.isIOS && !env.isStandalone ? 'ios_need_homescreen' : 'unsupported' };
    }
    try {
      const res = await Notification.requestPermission();
      if (onUpdateCb) onUpdateCb();
      return { ok: res === 'granted', permission: res };
    } catch (err) {
      return { ok: false, reason: String(err) };
    }
  }

  async function checkAndFireReminders() {
    const cfg = loadCfg();
    const status = computeTimelineStatus();
    if (onUpdateCb) onUpdateCb(status);
    if (!cfg.enabled) return;

    const { todaySlots = [], nowTotalMin, dateStr } = status;
    for (let i = 0; i < todaySlots.length; i++) {
      const s = todaySlots[i];
      const done = isSlotDoneCb ? isSlotDoneCb(dateStr, s.id) : false;
      if (done) continue;

      const mod = getModuleCb ? getModuleCb(s.moduleId) : { shortName: '', icon: '⏰' };
      const modTag = mod.shortName ? `[${mod.shortName}] ` : '';

      // 1. Pre-start warning (e.g. 5 min before)
      if (cfg.leadMinutes > 0) {
        const diff = s.startMin - nowTotalMin;
        if (diff > 0 && diff <= cfg.leadMinutes) {
          const key = `${dateStr}:${s.id}:pre`;
          if (!hasFired(key)) {
            markFired(key);
            await sendPushNotification({
              title: `⏰ ${diff} 分鐘後開始下一個項目`,
              body: `${s.start}–${s.end} ${modTag}${s.title}${s.note ? `（${s.note}）` : ''}`,
              tag: key,
              slotId: s.id
            });
          }
        }
      }

      // 2. Exact start time notification (within 0..2 min window)
      if (cfg.notifyAtStart) {
        const sinceStart = nowTotalMin - s.startMin;
        if (sinceStart >= 0 && sinceStart <= 2) {
          const key = `${dateStr}:${s.id}:start`;
          if (!hasFired(key)) {
            markFired(key);
            await sendPushNotification({
              title: `▶ 時間到！開始下一個學習項目`,
              body: `${modTag}${s.title}（${s.start}–${s.end} · ${s.durationMin || 30} 分鐘）`,
              tag: key,
              slotId: s.id,
              requireInteraction: true
            });
          }
        }
      }

      // 3. End-of-block transition reminder -> prompt next item
      if (cfg.notifyNextOnEnd) {
        const sinceEnd = nowTotalMin - s.endMin;
        if (sinceEnd >= 0 && sinceEnd <= 2) {
          const key = `${dateStr}:${s.id}:end`;
          if (!hasFired(key)) {
            markFired(key);
            const nextItem = todaySlots.slice(i + 1).find(x => !(isSlotDoneCb && isSlotDoneCb(dateStr, x.id)));
            await sendPushNotification({
              title: `✅ 「${s.title}」時段結束`,
              body: nextItem
                ? `下一個項目：${nextItem.start} ${nextItem.title}（先休息喝水準備切換！）`
                : `今日排程已全部到達尾聲，記得打卡並同步進度！`,
              tag: key,
              slotId: nextItem ? nextItem.id : ''
            });
          }
        }
      }
    }
  }

  async function promptAndroidInstall() {
    if (!deferredInstallPrompt) return { ok: false, reason: 'unavailable' };
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (onUpdateCb) onUpdateCb();
    return { ok: choice?.outcome === 'accepted', outcome: choice?.outcome };
  }

  function init({ getSchedule, getModule, isSlotDone, onUpdate }) {
    getScheduleCb = getSchedule;
    getModuleCb = getModule;
    isSlotDoneCb = isSlotDone;
    onUpdateCb = onUpdate;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (onUpdateCb) onUpdateCb();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (onUpdateCb) onUpdateCb();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkAndFireReminders();
    });

    clearInterval(watchTimer);
    checkAndFireReminders();
    watchTimer = setInterval(checkAndFireReminders, 20000);
  }

  return {
    init,
    loadCfg,
    saveCfg,
    getDeviceEnv,
    computeTimelineStatus,
    requestPermission,
    sendPushNotification,
    promptAndroidInstall,
    checkAndFireReminders
  };
})();
