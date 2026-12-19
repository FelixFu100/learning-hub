// Felix Learning OS v1.0 — Modular Reading, Scheduling & Cross-Platform Progress Hub
// Integrates: Engineering Lab (70 lessons), TOEIC Learning Center, Reading Studio,
// and an Extensible Module Architecture (Job Hunt, Fitness Tracker, & Custom Platforms).

window.HubApp = (() => {
  const STORAGE_KEY = 'felix-learning-hub-v1';
  const CAT = window.HUB_CATALOG;
  const CONN = window.HubConnectors;
  const REM = window.HubReminders;
  const SYNC = window.HubSync;

  const DAYS_ZH = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon -> Sun
  const MASTERY_LABELS = ['未開始', '學習中', '已理解', '已精熟'];

  const NAV_ITEMS = [
    { id: 'dashboard', label: '總控儀表板', short: '總覽', ico: '📊' },
    { id: 'schedule', label: '學習時間排程', short: '排程', ico: '🗓️' },
    { id: 'reading', label: '閱讀學習書房', short: '閱讀', ico: '📚' },
    { id: 'courses', label: '已導入課程中心', short: '課程', ico: '🎯' },
    { id: 'modules', label: '擴充模組架構', short: '擴充', ico: '🧩' },
    { id: 'sync', label: '跨平台與雲端同步', short: '同步', ico: '☁️' }
  ];

  const CORE_MODULE_META = {
    'engineering-lab': {
      id: 'engineering-lab',
      name: '硬體研發學習中心',
      shortName: '硬體研發',
      icon: '⚡',
      color: '#0d9488',
      category: '工程專業',
      appUrl: CAT.engineeringLab.appUrl,
      weeklyGoalHours: 10
    },
    'toeic-center': {
      id: 'toeic-center',
      name: 'TOEIC 多益學習中心',
      shortName: 'TOEIC 英文',
      icon: '🎧',
      color: '#4f46e5',
      category: '語言檢定',
      appUrl: CAT.toeicCenter.appUrl,
      weeklyGoalHours: 5
    },
    'reading-studio': {
      id: 'reading-studio',
      name: '閱讀學習書房',
      shortName: '閱讀進修',
      icon: '📖',
      color: '#059669',
      category: '深度閱讀',
      appUrl: '',
      weeklyGoalHours: 3.5
    }
  };

  function uid(prefix = 'id') {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function todayStr(offset = 0) {
    return CONN.todayTaipei(offset);
  }

  function currentWeekday() {
    const t = todayStr();
    return new Date(`${t}T12:00:00+08:00`).getDay();
  }

  function defaultScheduleTemplate(preset = 'balanced') {
    const nowIso = new Date().toISOString();
    if (preset === 'toeic-sprint') {
      return [
        { id: 'sch-1', days: [1,2,3,4,5], start: '08:00', end: '08:30', durationMin: 30, moduleId: 'toeic-center', title: '通勤 TOEIC FSRS 到期複習 + 20 新單字', note: '8 核心 + 5 商務 + 4 進階 + 3 搭配', updatedAt: nowIso },
        { id: 'sch-2', days: [1,2,3,4,5], start: '12:30', end: '13:00', durationMin: 30, moduleId: 'toeic-center', title: '午休 Part 5 文法測驗 / 空中英語教室精讀', note: '累積錯題本與固定搭配', updatedAt: nowIso },
        { id: 'sch-3', days: [1,2,4,5], start: '20:30', end: '21:45', durationMin: 75, moduleId: 'engineering-lab', title: '硬體研發主線課程 + 公式推導', note: '按 12 週路線推進 1 堂', updatedAt: nowIso },
        { id: 'sch-4', days: [3], start: '20:30', end: '21:30', durationMin: 60, moduleId: 'toeic-center', title: 'TOEIC 聽力精聽訓練 (Part 3–4)', note: '跟讀 Shadowing 練習', updatedAt: nowIso },
        { id: 'sch-5', days: [1,3,5], start: '22:00', end: '22:30', durationMin: 30, moduleId: 'reading-studio', title: '睡前專注閱讀 + 摘錄書摘', note: '每日穩定累積 15–20 頁', updatedAt: nowIso },
        { id: 'sch-6', days: [6], start: '09:30', end: '11:30', durationMin: 120, moduleId: 'toeic-center', title: 'TOEIC 全真 200 題模擬考與錯題剖析', note: '限時實戰 + 記錄模考分數', updatedAt: nowIso },
        { id: 'sch-7', days: [6], start: '14:30', end: '16:30', durationMin: 120, moduleId: 'engineering-lab', title: 'SI/PI 模擬 / FPGA 實作與專案交付', note: '推進 P01–P06 作品集', updatedAt: nowIso },
        { id: 'sch-8', days: [0], start: '10:00', end: '11:30', durationMin: 90, moduleId: 'reading-studio', title: '週日深度閱讀與每週覆盤', note: '整理本週行動清單與下週課表', updatedAt: nowIso }
      ];
    }
    if (preset === 'hardware-deep') {
      return [
        { id: 'sch-1', days: [1,2,3,4,5], start: '08:00', end: '08:25', durationMin: 25, moduleId: 'toeic-center', title: '早安 TOEIC 20 新單字 + FSRS 複習', note: '維持每日連續不斷鏈', updatedAt: nowIso },
        { id: 'sch-2', days: [1,2,3,4,5], start: '12:30', end: '12:55', durationMin: 25, moduleId: 'reading-studio', title: '午間技術原典 / 規格書閱讀', note: 'High-Speed Digital Design / App Notes', updatedAt: nowIso },
        { id: 'sch-3', days: [1,2,3,4,5], start: '20:15', end: '22:00', durationMin: 105, moduleId: 'engineering-lab', title: '硬體研發深度專注（理論 + 實測 + 90s 英文）', note: '每晚攻克 1–2 堂高優先單元', updatedAt: nowIso },
        { id: 'sch-4', days: [6], start: '09:30', end: '12:00', durationMin: 150, moduleId: 'engineering-lab', title: '週六 PCB / LTspice / FPGA 實作專案', note: '動手做 P01–P06 並撰寫驗證報告', updatedAt: nowIso },
        { id: 'sch-5', days: [6], start: '15:00', end: '16:00', durationMin: 60, moduleId: 'toeic-center', title: 'TOEIC 弱點單字驗收 + Part 5/7 練習', note: '清零本週弱點字', updatedAt: nowIso },
        { id: 'sch-6', days: [0], start: '10:00', end: '11:30', durationMin: 90, moduleId: 'engineering-lab', title: 'SRS 到期複習 + 英文技術面試模擬', note: '用英文口述本週學過的 3 個核心機制', updatedAt: nowIso },
        { id: 'sch-7', days: [0], start: '15:00', end: '16:00', durationMin: 60, moduleId: 'reading-studio', title: '週日閱讀與下週時間排程校正', note: '更新書單進度與書摘筆記', updatedAt: nowIso }
      ];
    }
    // Default 'balanced' — 18.5h/week balanced Hardware R&D + TOEIC + Reading
    return [
      { id: 'sch-1', days: [1,2,3,4,5], start: '08:00', end: '08:25', durationMin: 25, moduleId: 'toeic-center', title: '早安通勤 · TOEIC 到期複習 + 20 新單字', note: '8 核心 + 5 商務 + 4 進階 + 3 搭配', updatedAt: nowIso },
      { id: 'sch-2', days: [1,2,3,4,5], start: '12:30', end: '12:55', durationMin: 25, moduleId: 'reading-studio', title: '午休充電 · 閱讀書單精讀與重點摘錄', note: '每天穩定累積 15 頁或 1 篇空英', updatedAt: nowIso },
      { id: 'sch-3', days: [1,2,4,5], start: '20:30', end: '22:00', durationMin: 90, moduleId: 'engineering-lab', title: '晚間深度 · 硬體研發主線課程 + 檢核測驗', note: '依 12 週課表推進 + 90 秒英文口述', updatedAt: nowIso },
      { id: 'sch-4', days: [3], start: '20:30', end: '21:30', durationMin: 60, moduleId: 'toeic-center', title: '週三強化 · TOEIC 弱點驗收 + Part 5/聽力練習', note: '針對連續答錯字與文法弱點複習', updatedAt: nowIso },
      { id: 'sch-5', days: [6], start: '09:30', end: '11:30', durationMin: 120, moduleId: 'engineering-lab', title: '週六實戰 · SI/PI 模擬 / FPGA / 作品集推進', note: '結合實板量測或 LTspice / Vivado', updatedAt: nowIso },
      { id: 'sch-6', days: [6], start: '14:30', end: '15:30', durationMin: 60, moduleId: 'toeic-center', title: '週六英文 · TOEIC 閱讀提速 / 空中英語教室', note: '長文閱讀限時訓練', updatedAt: nowIso },
      { id: 'sch-7', days: [0], start: '10:00', end: '11:30', durationMin: 90, moduleId: 'engineering-lab', title: '週日統整 · SRS 到期複習 + 10 大能力檢視', note: '鞏固本週所學避免遺忘', updatedAt: nowIso },
      { id: 'sch-8', days: [0], start: '15:00', end: '16:00', durationMin: 60, moduleId: 'reading-studio', title: '週日書房 · 深度閱讀 + 撰寫週回顧筆記', note: '檢視本週達成率並微調下週排程', updatedAt: nowIso }
    ];
  }

  function defaultState() {
    const nowIso = new Date().toISOString();
    return {
      version: 1,
      updatedAt: nowIso,
      theme: 'light',
      weeklyGoals: {
        'engineering-lab': 10,
        'toeic-center': 5,
        'reading-studio': 3.5
      },
      books: JSON.parse(JSON.stringify(CAT.starterBooks)),
      schedule: defaultScheduleTemplate('balanced'),
      completions: {}, // { 'YYYY-MM-DD': { 'sch-1': true } }
      logs: [
        // Seed 2 recent sample sessions so charts render meaningfully on first launch (user can clear anytime)
        { id: 'log-seed-1', date: todayStr(-1), moduleId: 'toeic-center', minutes: 25, title: 'TOEIC 每日 20 單字與 FSRS 複習', updatedAt: nowIso },
        { id: 'log-seed-2', date: todayStr(-1), moduleId: 'engineering-lab', minutes: 60, title: 'L16 傳輸線模型與特性阻抗', updatedAt: nowIso },
        { id: 'log-seed-3', date: todayStr(-1), moduleId: 'reading-studio', minutes: 30, title: 'High-Speed Digital Design Ch.1 閱讀', updatedAt: nowIso }
      ],
      engineeringLab: {
        syncSource: 'built-in',
        lastSyncedAt: null,
        mastery: {}, // { L01: 2, ... }
        projectsDone: {}, // { P01: false }
        dueSrs: 0,
        weekMinutesExternal: 0,
        weeklyGoalHours: 10,
        lastLesson: 'L16',
        interviewPlans: [],
        interviewLogs: [],
        unresolvedWeaknesses: [],
        weaknessCount: 0,
        pinnedVideosCount: 0
      },
      toeic: {
        syncSource: 'built-in',
        lastSyncedAt: null,
        examDate: CAT.toeicCenter.defaultExamDate,
        currentEstimate: 600,
        targetScore: 800,
        dailyTarget: 20,
        todayCompleted: 0,
        todayDate: todayStr(),
        totalVocab: 120,
        learnedCount: 0,
        familiarCount: 0,
        masteredCount: 0,
        weakCount: 0,
        dueCount: 0,
        materialsCount: 1,
        unresolvedMistakes: 0,
        weekMinutesExternal: 0,
        grammarAttemptsCount: 0,
        grammarAccuracy: null,
        diagnosticCount: 0,
        grammarDueCount: 0,
        grammarUnresolvedMistakes: 0,
        grammarTopicStats: {},
        tracks: { T01: 20, T02: 10, T03: 0, T04: 0, T05: 15, T06: 0 }, // % completion per track
        mockScores: [
          { id: 'ms-base', date: '2026-11-24', listening: 310, reading: 290, total: 600, note: '基準線估計分數', updatedAt: nowIso }
        ]
      },
      modules: JSON.parse(JSON.stringify(CAT.expansionBlueprints))
    };
  }

  let state = defaultState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = defaultState();
        state = {
          ...def,
          ...parsed,
          weeklyGoals: { ...def.weeklyGoals, ...(parsed.weeklyGoals || {}) },
          engineeringLab: { ...def.engineeringLab, ...(parsed.engineeringLab || {}) },
          toeic: { ...def.toeic, ...(parsed.toeic || {}) }
        };
        if (!Array.isArray(state.books)) state.books = def.books;
        if (!Array.isArray(state.schedule)) state.schedule = def.schedule;
        if (!Array.isArray(state.logs)) state.logs = [];
        if (!Array.isArray(state.modules)) state.modules = def.modules;
      }
    } catch {
      state = defaultState();
    }
    // Reset todayCompleted if date rolled over (for manual check-in)
    if (state.toeic.todayDate !== todayStr() && state.toeic.syncSource === 'built-in') {
      state.toeic.todayCompleted = 0;
      state.toeic.todayDate = todayStr();
    }
  }

  function saveState({ skipCloud = false } = {}) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    if (!skipCloud) {
      SYNC.scheduleAutoPush(() => state, (merged) => {
        state = merged;
        saveState({ skipCloud: true });
        render();
      });
    }
  }

  // Transient UI state
  let page = 'dashboard';
  let scheduleTab = 'day'; // 'day' | 'week'
  let selectedDay = currentWeekday();
  let readingFilter = 'all';
  let readingSearch = '';
  let selectedBookId = null;
  let courseTab = 'engineering-lab'; // 'engineering-lab' | 'toeic-center'
  let elSubView = 'weeks'; // 'weeks' | 'lessons' | 'projects'
  let elGroupFilter = 'all';
  let elStatusFilter = 'all';
  let elSearch = '';
  let moduleSpecOpen = false;

  // Focus Timer State
  let timer = {
    moduleId: 'engineering-lab',
    title: '深度專注學習',
    slotId: '',
    totalSec: 25 * 60,
    remainingSec: 25 * 60,
    elapsedSec: 0,
    running: false,
    intervalId: null
  };

  // Toast
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // Module Registry Helpers (Unified across core + expansion/custom modules!)
  function getAllModules() {
    const core = Object.values(CORE_MODULE_META).map(m => ({
      ...m,
      status: 'active',
      isCore: true,
      weeklyGoalHours: Number(state.weeklyGoals?.[m.id] ?? m.weeklyGoalHours)
    }));
    const ext = (state.modules || []).map(m => ({ ...m, isCore: false }));
    return [...core, ...ext];
  }

  function getActiveModules() {
    return getAllModules().filter(m => m.status === 'active');
  }

  function getModuleById(id) {
    return getAllModules().find(m => m.id === id) || {
      id, name: id, shortName: id, icon: '📌', color: '#64748b', category: '其他', status: 'active'
    };
  }

  // Analytics & Progress Aggregators
  function getWeekMinutesByModule() {
    const weekStart = CONN.startOfWeekStr();
    const map = {};
    for (const log of (state.logs || [])) {
      if (!log || !log.date || log.date < weekStart) continue;
      map[log.moduleId] = (map[log.moduleId] || 0) + (Number(log.minutes) || 0);
    }
    // Include external app minutes if greater than locally logged minutes
    if ((state.engineeringLab.weekMinutesExternal || 0) > (map['engineering-lab'] || 0)) {
      map['engineering-lab'] = state.engineeringLab.weekMinutesExternal;
    }
    if ((state.toeic.weekMinutesExternal || 0) > (map['toeic-center'] || 0)) {
      map['toeic-center'] = state.toeic.weekMinutesExternal;
    }
    return map;
  }

  function getTodaySlots(weekday = currentWeekday()) {
    return (state.schedule || [])
      .filter(s => Array.isArray(s.days) && s.days.includes(weekday))
      .sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  }

  function isSlotDoneOn(dateStr, slotId) {
    return Boolean(state.completions?.[dateStr]?.[slotId]);
  }

  function getTodayStats() {
    const t = todayStr();
    const slots = getTodaySlots(currentWeekday());
    const doneCount = slots.filter(s => isSlotDoneOn(t, s.id)).length;
    const pct = slots.length ? Math.round((doneCount / slots.length) * 100) : 0;
    const todayMinutes = (state.logs || [])
      .filter(l => l.date === t)
      .reduce((acc, l) => acc + (Number(l.minutes) || 0), 0);
    const plannedMinutes = slots.reduce((acc, s) => acc + (Number(s.durationMin) || 30), 0);
    return { slots, doneCount, totalCount: slots.length, pct, todayMinutes, plannedMinutes };
  }

  function getStreakDays() {
    const activeDates = new Set();
    for (const l of (state.logs || [])) {
      if (l && l.date && Number(l.minutes) > 0) activeDates.add(l.date);
    }
    for (const [d, slots] of Object.entries(state.completions || {})) {
      if (slots && Object.values(slots).some(Boolean)) activeDates.add(d);
    }
    let streak = 0;
    let offset = 0;
    if (!activeDates.has(todayStr(0)) && activeDates.has(todayStr(-1))) {
      offset = -1;
    }
    while (activeDates.has(todayStr(offset))) {
      streak++;
      offset--;
    }
    return streak;
  }

  function getEngineeringLabStats() {
    const lessons = CAT.engineeringLab.lessons;
    const mastery = state.engineeringLab.mastery || {};
    let understood = 0;
    let mastered = 0;
    let learning = 0;
    for (const l of lessons) {
      const m = Number(mastery[l.id] || 0);
      if (m >= 2) understood++;
      if (m === 3) mastered++;
      if (m === 1) learning++;
    }
    const prioDone = CAT.engineeringLab.priority.filter(id => Number(mastery[id] || 0) >= 2).length;
    const pct = lessons.length ? Math.round((understood / lessons.length) * 100) : 0;
    return {
      total: lessons.length,
      understood,
      mastered,
      learning,
      prioDone,
      prioTotal: CAT.engineeringLab.priority.length,
      pct,
      dueSrs: state.engineeringLab.dueSrs || 0,
      weeklyGoalHours: Number(state.weeklyGoals['engineering-lab'] || state.engineeringLab.weeklyGoalHours || 10)
    };
  }

  function getToeicStats() {
    const t = state.toeic;
    const daysToExam = Math.max(0, CONN.daysBetween(todayStr(), t.examDate || CAT.toeicCenter.defaultExamDate));
    const dailyPct = t.dailyTarget ? Math.min(100, Math.round((t.todayCompleted / t.dailyTarget) * 100)) : 0;
    const tracks = CAT.toeicCenter.tracks;
    const trackAvg = Math.round(
      tracks.reduce((sum, tr) => sum + Number(t.tracks?.[tr.id] || 0), 0) / tracks.length
    );
    const vocabPct = t.totalVocab ? Math.min(100, Math.round(((t.learnedCount || 0) / t.totalVocab) * 100)) : 0;
    // Overall readiness blends vocab mastery & track roadmap
    const latestMock = (t.mockScores || []).slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).at(-1);
    const currentScore = latestMock ? Number(latestMock.total) : Number(t.currentEstimate || 600);
    const overallPct = Math.max(trackAvg, vocabPct);
    return {
      ...t,
      daysToExam,
      dailyPct,
      trackAvg,
      vocabPct,
      currentScore,
      overallPct
    };
  }

  function getReadingStats() {
    const books = state.books || [];
    const reading = books.filter(b => b.status === 'reading');
    const finished = books.filter(b => b.status === 'finished');
    const totalNotes = books.reduce((s, b) => s + (b.notes?.length || 0), 0);
    const avgPct = books.length
      ? Math.round(books.reduce((s, b) => s + (b.total ? Math.min(100, (b.current / b.total) * 100) : 0), 0) / books.length)
      : 0;
    return { total: books.length, readingCount: reading.length, finishedCount: finished.length, totalNotes, avgPct };
  }

  function getCustomModuleStats(mod) {
    if (typeof mod.externalProgressPct === 'number') {
      return {
        pct: Math.min(100, Math.max(0, Math.round(mod.externalProgressPct))),
        doneCount: (mod.items || []).filter(i => i.done).length,
        totalCount: (mod.items || []).length
      };
    }
    const items = mod.items || [];
    const doneCount = items.filter(i => i.done).length;
    const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
    return { pct, doneCount, totalCount: items.length };
  }

  // =========================================================================
  // Cross-Platform Sync Orchestrator
  // =========================================================================
  async function syncAllSources({ silent = false } = {}) {
    const cfg = SYNC.loadCfg();
    const results = [];

    // 1. Engineering Lab (Same-origin LS first, then GitHub Gist if configured)
    const elLocal = CONN.readEngineeringLabSameOrigin();
    if (elLocal.ok && elLocal.data) {
      applyEngineeringLabSnapshot(elLocal.data, elLocal.source);
      results.push('硬體研發 (本機同網域)');
    } else if (cfg.githubToken) {
      try {
        const elGist = await CONN.pullEngineeringLabFromGist(cfg.githubToken, cfg.elGistId);
        if (elGist.ok && elGist.data) {
          applyEngineeringLabSnapshot(elGist.data, 'github-gist');
          if (elGist.gistId && elGist.gistId !== cfg.elGistId) {
            cfg.elGistId = elGist.gistId;
            SYNC.saveCfg(cfg);
          }
          results.push('硬體研發 (GitHub Gist)');
        }
      } catch (err) {
        if (!silent) toast(`硬體研發 Gist 同步失敗：${err.message}`);
      }
    }

    // 2. TOEIC Learning Center (Same-origin IndexedDB first, then Google Drive Apps Script)
    const toeicLocal = await CONN.readToeicSameOriginIDB();
    if (toeicLocal.ok && toeicLocal.data) {
      applyToeicSnapshot(toeicLocal.data, toeicLocal.source);
      results.push('TOEIC (本機同網域 IDB)');
    } else if (cfg.toeicScriptUrl) {
      try {
        const toeicRemote = await CONN.pullToeicFromAppsScript(cfg.toeicScriptUrl, cfg.toeicScriptToken);
        if (toeicRemote.ok && toeicRemote.data) {
          applyToeicSnapshot(toeicRemote.data, toeicRemote.source);
          results.push('TOEIC (Google Drive)');
        }
      } catch (err) {
        if (!silent) toast(`TOEIC 雲端同步失敗：${err.message}`);
      }
    }

    // 3. Active External Expansion Modules (with non-manual adapters)
    for (const mod of (state.modules || [])) {
      if (mod.status !== 'active' || !mod.syncAdapter || mod.syncAdapter === 'manual') continue;
      try {
        const res = await CONN.syncCustomModule(mod, cfg.githubToken);
        if (res.ok && res.payload) {
          applyExternalModulePayload(mod, res.payload, res.source);
          results.push(`${mod.shortName || mod.name} (${res.source})`);
        }
      } catch (err) {
        if (!silent) toast(`${mod.name} 同步失敗：${err.message}`);
      }
    }

    // 4. Hub's own GitHub Gist sync
    if (cfg.githubToken) {
      const hubRes = await SYNC.syncHubNow(() => state, (merged) => {
        state = merged;
        saveState({ skipCloud: true });
      });
      if (hubRes.ok) results.push('總控中心雲端');
    }

    saveState({ skipCloud: true });
    render();
    if (!silent) {
      if (results.length > 0) {
        toast(`已同步：${results.join('、')}`);
      } else {
        toast('目前使用本機資料（可至「同步」設定 GitHub Gist 或 Google Drive 連線）');
      }
    }
  }

  function applyEngineeringLabSnapshot(data, source) {
    const mergedMastery = { ...(state.engineeringLab.mastery || {}) };
    for (const [id, m] of Object.entries(data.mastery || {})) {
      mergedMastery[id] = Math.max(Number(mergedMastery[id] || 0), Number(m || 0));
    }
    state.engineeringLab = {
      ...state.engineeringLab,
      syncSource: source,
      lastSyncedAt: new Date().toISOString(),
      mastery: mergedMastery,
      dueSrs: data.dueSrs ?? state.engineeringLab.dueSrs,
      weekMinutesExternal: data.weekMinutes ?? 0,
      weeklyGoalHours: data.weeklyGoalHours ?? state.engineeringLab.weeklyGoalHours,
      lastLesson: data.lastLesson ?? state.engineeringLab.lastLesson,
      interviewPlans: Array.isArray(data.interviewPlans) ? data.interviewPlans : (state.engineeringLab.interviewPlans || []),
      interviewLogs: Array.isArray(data.interviewLogs) ? data.interviewLogs : (state.engineeringLab.interviewLogs || []),
      unresolvedWeaknesses: Array.isArray(data.unresolvedWeaknesses) ? data.unresolvedWeaknesses : (state.engineeringLab.unresolvedWeaknesses || []),
      weaknessCount: data.weaknessCount ?? (state.engineeringLab.weaknessCount || 0),
      pinnedVideosCount: data.pinnedVideosCount ?? (state.engineeringLab.pinnedVideosCount || 0)
    };
  }

  function applyToeicSnapshot(data, source) {
    state.toeic = {
      ...state.toeic,
      syncSource: source,
      lastSyncedAt: new Date().toISOString(),
      examDate: data.examDate || state.toeic.examDate,
      currentEstimate: data.currentEstimate ?? state.toeic.currentEstimate,
      targetScore: data.targetScore ?? state.toeic.targetScore,
      dailyTarget: data.dailyTarget ?? state.toeic.dailyTarget,
      todayCompleted: data.todayCompleted ?? state.toeic.todayCompleted,
      todayDate: todayStr(),
      totalVocab: data.totalVocab ?? state.toeic.totalVocab,
      learnedCount: data.learnedCount ?? state.toeic.learnedCount,
      familiarCount: data.familiarCount ?? state.toeic.familiarCount,
      masteredCount: data.masteredCount ?? state.toeic.masteredCount,
      weakCount: data.weakCount ?? state.toeic.weakCount,
      dueCount: data.dueCount ?? state.toeic.dueCount,
      materialsCount: data.materialsCount ?? state.toeic.materialsCount,
      unresolvedMistakes: data.unresolvedMistakes ?? state.toeic.unresolvedMistakes,
      weekMinutesExternal: data.weekMinutes ?? 0,
      grammarAttemptsCount: data.grammarAttemptsCount ?? (state.toeic.grammarAttemptsCount || 0),
      grammarAccuracy: data.grammarAccuracy !== undefined ? data.grammarAccuracy : state.toeic.grammarAccuracy,
      diagnosticCount: data.diagnosticCount ?? (state.toeic.diagnosticCount || 0),
      grammarDueCount: data.grammarDueCount ?? (state.toeic.grammarDueCount || 0),
      grammarUnresolvedMistakes: data.grammarUnresolvedMistakes ?? (state.toeic.grammarUnresolvedMistakes || 0),
      grammarTopicStats: data.grammarTopicStats || state.toeic.grammarTopicStats || {}
    };
  }

  function applyExternalModulePayload(mod, payload, source) {
    if (typeof payload.progressPercent === 'number') mod.externalProgressPct = payload.progressPercent;
    if (Array.isArray(payload.kpis)) mod.externalKpis = payload.kpis.slice(0, 3);
    if (Array.isArray(payload.items) && payload.items.length > 0) mod.items = payload.items;
    mod.lastSyncedAt = new Date().toISOString();
    mod.lastSyncSource = source;
    mod.updatedAt = new Date().toISOString();
  }

  // =========================================================================
  // Focus Timer Logic
  // =========================================================================
  function fmtTimer(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function startFocus(moduleId, title, minutes = 25, slotId = '') {
    clearInterval(timer.intervalId);
    timer = {
      moduleId: moduleId || 'engineering-lab',
      title: title || '專注學習',
      slotId: slotId || '',
      totalSec: minutes * 60,
      remainingSec: minutes * 60,
      elapsedSec: 0,
      running: true,
      intervalId: null
    };
    timer.intervalId = setInterval(tickTimer, 1000);
    updateTimerUI();
    closeModal();
    toast(`已開始專注：${timer.title}（${minutes} 分鐘）`);
  }

  function tickTimer() {
    if (!timer.running) return;
    timer.remainingSec--;
    timer.elapsedSec++;
    if (timer.remainingSec <= 0) {
      finishFocus(true);
      return;
    }
    updateTimerUI();
  }

  function toggleTimerPause() {
    timer.running = !timer.running;
    updateTimerUI();
  }

  function finishFocus(completedNaturally = false) {
    clearInterval(timer.intervalId);
    timer.intervalId = null;
    timer.running = false;
    const mins = Math.max(1, Math.round(timer.elapsedSec / 60));
    if (timer.elapsedSec >= 30 || completedNaturally) {
      addStudyLog(timer.moduleId, mins, timer.title);
      if (timer.slotId) {
        const t = todayStr();
        state.completions[t] = state.completions[t] || {};
        state.completions[t][timer.slotId] = true;
      }
      saveState();
      toast(`太棒了！已記錄 ${mins} 分鐘「${timer.title}」`);
      if (completedNaturally && REM) {
        const tl = REM.computeTimelineStatus();
        const nextMsg = tl.nextSlot
          ? `下一個項目：${tl.nextIsTomorrow ? '明天 ' : ''}${tl.nextSlot.start} ${tl.nextSlot.title}`
          : '今日排程已完成，辛苦了！';
        REM.sendPushNotification({
          title: `✅ 專注完成！已記錄 ${mins} 分鐘`,
          body: `${timer.title} · ${nextMsg}`,
          slotId: tl.nextSlot ? tl.nextSlot.id : ''
        });
      }
    } else {
      toast('專注已結束（未滿 30 秒不計入紀錄）');
    }
    timer.elapsedSec = 0;
    timer.remainingSec = timer.totalSec;
    updateTimerUI();
    render();
  }

  function cancelFocus() {
    clearInterval(timer.intervalId);
    timer.intervalId = null;
    timer.running = false;
    timer.elapsedSec = 0;
    timer.remainingSec = timer.totalSec;
    updateTimerUI();
  }

  function updateTimerUI() {
    const pill = document.getElementById('top-timer-pill');
    const banner = document.getElementById('focus-banner');
    const active = timer.running || timer.elapsedSec > 0;
    if (pill) {
      if (active) {
        pill.textContent = `⏱ ${fmtTimer(timer.remainingSec)} · ${timer.running ? '專注中' : '已暫停'}`;
        pill.classList.add('running');
      } else {
        pill.textContent = '⏱ 專注計時';
        pill.classList.remove('running');
      }
    }
    if (banner) {
      if (!active) {
        banner.classList.add('hidden');
      } else {
        const mod = getModuleById(timer.moduleId);
        banner.classList.remove('hidden');
        banner.innerHTML = `
          <div class="row">
            <span style="font-size:20px">${esc(mod.icon)}</span>
            <div>
              <div style="font-weight:700;font-size:14.5px">${esc(timer.title)}</div>
              <div style="font-size:12px;color:#b8d1e8">${esc(mod.name)} · 已專注 ${Math.floor(timer.elapsedSec / 60)} 分鐘</div>
            </div>
          </div>
          <div class="row">
            <span class="mono">${fmtTimer(timer.remainingSec)}</span>
            <button class="sm" onclick="HubApp.toggleTimerPause()">${timer.running ? '暫停' : '繼續'}</button>
            <button class="sm" style="background:#10b981;border-color:#10b981;color:#042419;font-weight:700" onclick="HubApp.finishFocus(false)">完成並記錄</button>
            <button class="sm" onclick="HubApp.cancelFocus()">取消</button>
          </div>
        `;
      }
    }
  }

  function addStudyLog(moduleId, minutes, title, date = todayStr()) {
    state.logs = state.logs || [];
    state.logs.push({
      id: uid('log'),
      date,
      moduleId,
      minutes: Math.max(1, Math.round(Number(minutes) || 0)),
      title: title || getModuleById(moduleId).name,
      updatedAt: new Date().toISOString()
    });
  }

  // =========================================================================
  // Theme & Shell UI
  // =========================================================================
  function applyTheme() {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    const btn = document.getElementById('theme-btn');
    const mBtn = document.getElementById('m-theme-btn');
    if (btn) btn.textContent = state.theme === 'dark' ? '淺色模式' : '深色模式';
    if (mBtn) mBtn.textContent = state.theme === 'dark' ? '☀' : '☾';
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
  }

  function renderNav() {
    const nav = document.getElementById('nav');
    const bnav = document.getElementById('bottom-nav');
    const todayStats = getTodayStats();
    const plannedCount = (state.modules || []).filter(m => m.status === 'planned').length;

    const badges = {
      schedule: todayStats.totalCount ? `${todayStats.doneCount}/${todayStats.totalCount}` : '',
      reading: `${getReadingStats().readingCount} 本`,
      modules: plannedCount ? `+${plannedCount}` : ''
    };

    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(item => `
        <button class="${page === item.id ? 'active' : ''}" onclick="HubApp.go('${item.id}')">
          <span class="nav-ico">${item.ico}</span>
          <span>${item.label}</span>
          ${badges[item.id] ? `<span class="nav-badge">${badges[item.id]}</span>` : ''}
        </button>
      `).join('');
    }
    if (bnav) {
      bnav.innerHTML = NAV_ITEMS.map(item => `
        <button class="${page === item.id ? 'active' : ''}" onclick="HubApp.go('${item.id}')">
          <span class="bn-ico">${item.ico}</span>
          <span>${item.short}</span>
        </button>
      `).join('');
    }
  }

  function renderSidebarProgress() {
    const todayStats = getTodayStats();
    const streak = getStreakDays();
    const weekMap = getWeekMinutesByModule();
    const activeMods = getActiveModules();
    const totalWeekMins = Object.values(weekMap).reduce((a, b) => a + b, 0);
    const totalGoalHrs = activeMods.reduce((a, m) => a + (Number(m.weeklyGoalHours) || 0), 0) || 18.5;
    const weekHrs = (totalWeekMins / 60).toFixed(1);
    const weekPct = Math.min(100, Math.round((totalWeekMins / (totalGoalHrs * 60)) * 100));
    const plannedCount = (state.modules || []).filter(m => m.status === 'planned').length;

    const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    set('side-today-pct', `${todayStats.pct}%`);
    set('side-today-count', `${todayStats.doneCount} / ${todayStats.totalCount} 項`);
    set('side-streak', `${streak} 天連續`);
    set('side-week-hrs', `${weekHrs} / ${totalGoalHrs}h`);
    set('side-modules-active', `${activeMods.length} 個已啟用模組`);
    set('side-modules-planned', plannedCount ? `+${plannedCount} 預留` : '全模組已啟用');

    const b1 = document.getElementById('side-today-bar');
    const b2 = document.getElementById('side-week-bar');
    if (b1) b1.style.width = `${todayStats.pct}%`;
    if (b2) b2.style.width = `${weekPct}%`;

    const cfg = SYNC.loadCfg();
    const st = SYNC.getStatus();
    const dot = document.getElementById('sync-dot');
    const lbl = document.getElementById('sync-label');
    const sub = document.getElementById('sync-sub');
    if (dot) dot.className = `sync-dot ${st.status === 'ok' ? 'ok' : st.status === 'syncing' ? 'syncing' : st.status === 'error' ? 'error' : cfg.githubToken ? 'ok' : ''}`;
    if (lbl) lbl.textContent = st.status === 'syncing' ? '同步中…' : cfg.githubToken ? 'GitHub Gist 已連線' : '本機即時儲存';
    if (sub) sub.textContent = cfg.lastSync ? `上次同步 ${cfg.lastSync.slice(5, 16).replace('T', ' ')}` : '點擊設定跨裝置與平台同步';
  }

  // =========================================================================
  // SVG Visualizations (Zero external dependencies, works 100% offline)
  // =========================================================================
  function renderProgressRingSVG(pct) {
    const r = 44;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
    return `
      <svg class="ring-svg" viewBox="0 0 108 108" aria-label="今日完成度 ${pct}%">
        <circle cx="54" cy="54" r="${r}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="10"/>
        <circle cx="54" cy="54" r="${r}" fill="none" stroke="#2dd4bf" stroke-width="10" stroke-linecap="round"
          stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
          transform="rotate(-90 54 54)"/>
        <text x="54" y="59" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="800">${pct}%</text>
      </svg>
    `;
  }

  function render7DayStackedChart() {
    const activeMods = getActiveModules();
    const days = [];
    for (let i = -6; i <= 0; i++) {
      const dStr = todayStr(i);
      const wd = new Date(`${dStr}T12:00:00+08:00`).getDay();
      const byMod = {};
      let total = 0;
      for (const log of (state.logs || [])) {
        if (log.date === dStr) {
          byMod[log.moduleId] = (byMod[log.moduleId] || 0) + (Number(log.minutes) || 0);
          total += Number(log.minutes) || 0;
        }
      }
      days.push({ date: dStr, label: DAYS_ZH[wd].replace('週', ''), byMod, total });
    }

    const maxMin = Math.max(60, ...days.map(d => d.total));
    const W = 420;
    const H = 175;
    const padB = 28;
    const padT = 18;
    const chartH = H - padB - padT;
    const colW = W / 7;

    const bars = days.map((d, idx) => {
      let y = padT + chartH;
      const x = idx * colW + colW * 0.22;
      const bw = colW * 0.56;
      const segs = activeMods.map(m => {
        const mins = d.byMod[m.id] || 0;
        if (!mins) return '';
        const h = Math.max(3, (mins / maxMin) * chartH);
        y -= h;
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${m.color}"><title>${esc(d.date)} ${esc(m.shortName)}: ${mins} 分鐘</title></rect>`;
      }).join('');
      const totalLbl = d.total > 0 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${Math.max(12, y - 5).toFixed(1)}" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.7">${d.total}m</text>` : '';
      return `
        <rect x="${x.toFixed(1)}" y="${padT}" width="${bw.toFixed(1)}" height="${chartH}" rx="4" fill="currentColor" opacity="0.06"/>
        ${segs}
        ${totalLbl}
        <text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.7">${d.label}</text>
      `;
    }).join('');

    const legend = activeMods.map(m => `
      <span class="row" style="gap:5px;font-size:12px">
        <span style="width:10px;height:10px;border-radius:3px;background:${m.color};display:inline-block"></span>
        <span>${esc(m.shortName || m.name)}</span>
      </span>
    `).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
        ${bars}
      </svg>
      <div class="row" style="margin-top:8px;gap:12px">${legend}</div>
    `;
  }

  function render12WeekHeatmap() {
    const minsByDate = {};
    for (const l of (state.logs || [])) {
      if (l && l.date) minsByDate[l.date] = (minsByDate[l.date] || 0) + (Number(l.minutes) || 0);
    }
    for (const [d, slots] of Object.entries(state.completions || {})) {
      const doneN = Object.values(slots || {}).filter(Boolean).length;
      if (doneN > 0) minsByDate[d] = Math.max(minsByDate[d] || 0, doneN * 25);
    }

    const cols = [];
    for (let w = 11; w >= 0; w--) {
      const cells = [];
      for (let d = 6; d >= 0; d--) {
        const offset = -(w * 7 + d);
        const dt = todayStr(offset);
        const mins = minsByDate[dt] || 0;
        const lv = mins === 0 ? '' : mins < 30 ? 'l1' : mins < 75 ? 'l2' : mins < 130 ? 'l3' : 'l4';
        cells.push(`<div class="hm-cell ${lv}" title="${dt}：${mins} 分鐘"></div>`);
      }
      cols.push(`<div class="hm-col">${cells.join('')}</div>`);
    }
    return `<div class="heatmap-grid">${cols.join('')}</div>`;
  }

  // =========================================================================
  // VIEW 1: Dashboard (總控儀表板)
  // =========================================================================
  function renderDashboard() {
    const today = todayStr();
    const wd = currentWeekday();
    const todayStats = getTodayStats();
    const streak = getStreakDays();
    const elStats = getEngineeringLabStats();
    const toeicStats = getToeicStats();
    const readStats = getReadingStats();
    const weekMap = getWeekMinutesByModule();
    const activeMods = getActiveModules();
    const plannedMods = (state.modules || []).filter(m => m.status === 'planned');

    const totalWeekMins = Object.values(weekMap).reduce((a, b) => a + b, 0);
    const totalGoalHrs = activeMods.reduce((a, m) => a + (Number(m.weeklyGoalHours) || 0), 0) || 18.5;

    return `
      <section class="hero-card">
        <div class="hero-grid">
          <div>
            <div class="row" style="margin-bottom:8px">
              <span class="pill" style="background:rgba(45,212,191,0.18);color:#5eead4">${today} · ${DAYS_ZH[wd]}</span>
              <span class="pill" style="background:rgba(255,255,255,0.12);color:#e2e8f0">🔥 連續 ${streak} 天</span>
              <span class="pill" style="background:rgba(129,140,248,0.22);color:#c7d2fe">🎯 TOEIC 倒數 ${toeicStats.daysToExam} 天</span>
            </div>
            <h1 style="margin:0 0 6px;color:#fff">個人閱讀學習與進度總控中心</h1>
            <p class="muted" style="margin:0 0 16px">
              今日排程已完成 <b>${todayStats.doneCount} / ${todayStats.totalCount}</b> 項，已專注 <b>${todayStats.todayMinutes}</b> 分鐘（預計 ${todayStats.plannedMinutes} 分鐘）。所有學習平台與未來擴充模組的完成度都在這裡一目了然。
            </p>
            <div class="row">
              <button class="primary" onclick="HubApp.openTimerModal()">▶ 開始專注計時</button>
              <button onclick="HubApp.openReminderCenterModal()">🔔 推播提醒 / 手機 App</button>
              <button onclick="HubApp.openQuickLogModal()">＋ 手動記錄學習</button>
              <button onclick="HubApp.go('schedule')">🗓️ 調整時間排程</button>
            </div>
          </div>
          <div class="ring-wrap">
            ${renderProgressRingSVG(todayStats.pct)}
            <div class="ring-stat">
              <span class="muted small">本週總投入</span>
              <b>${(totalWeekMins / 60).toFixed(1)}h</b>
              <span class="muted small">目標 ${totalGoalHrs}h / 週</span>
            </div>
          </div>
        </div>
      </section>

      ${renderNextUpStrip()}

      ${renderCrossPlatformRadar()}

      <!-- Top 4 KPI Summary -->
      <div class="grid grid-4" style="margin-bottom:18px">
        <div class="card stat-card">
          <div class="stat-label">⚡ 硬體研發總進度</div>
          <div class="stat-value" style="color:#0d9488">${elStats.pct}%</div>
          <div class="muted small">${elStats.understood} / ${elStats.total} 堂已理解 · 高優先 ${elStats.prioDone}/${elStats.prioTotal}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-label">🎧 TOEIC 今日與目標</div>
          <div class="stat-value" style="color:#4f46e5">${toeicStats.todayCompleted} / ${toeicStats.dailyTarget}</div>
          <div class="muted small">今日新字 · 估計 ${toeicStats.currentScore} → 目標 ${toeicStats.targetScore}</div>
        </div>
        <div class="card stat-card">
          <div class="stat-label">📖 閱讀書房進度</div>
          <div class="stat-value" style="color:#059669">${readStats.readingCount} 本進行中</div>
          <div class="muted small">已讀完 ${readStats.finishedCount} 本 · 累積 ${readStats.totalNotes} 則書摘</div>
        </div>
        <div class="card stat-card">
          <div class="stat-label">🧩 平台擴充架構</div>
          <div class="stat-value">${activeMods.length} / ${getAllModules().length}</div>
          <div class="muted small">已啟用模組 · ${plannedMods.length} 個預留待導入</div>
        </div>
      </div>

      <!-- Connected Platforms & Expansion Slots -->
      <div class="split" style="margin-bottom:12px">
        <h2>各平台完成度總覽</h2>
        <button class="sm" onclick="HubApp.go('modules')">＋ 管理與擴充新平台</button>
      </div>
      <div class="grid grid-3" style="margin-bottom:20px">
        <!-- Card 1: Engineering Lab -->
        <div class="card mod-card" style="--mod-color:#0d9488">
          <div class="split">
            <div class="row">
              <div class="mod-icon">⚡</div>
              <div>
                <h3 style="margin:0">硬體研發學習中心</h3>
                <div class="muted small">Engineering Lab v2.2 · 70 堂 + 白板家教 + 面試弱點庫</div>
              </div>
            </div>
            <span class="pill accent">${elStats.pct}%</span>
          </div>
          <div class="track lg"><i style="width:${elStats.pct}%;background:#0d9488"></i></div>
          <div class="kpi-row">
            <div class="kpi-mini"><small>已掌握</small><b>${elStats.understood}/${elStats.total}</b></div>
            <div class="kpi-mini"><small>本週時數</small><b>${((weekMap['engineering-lab'] || 0) / 60).toFixed(1)}h</b></div>
            <div class="kpi-mini"><small>弱點 / SRS</small><b>${state.engineeringLab.weaknessCount || 0} / ${elStats.dueSrs}</b></div>
          </div>
          <div class="split">
            <span class="muted small">${(state.engineeringLab.interviewPlans || []).length ? `🎯 ${(state.engineeringLab.interviewPlans || []).length} 個面試計畫` : `來源：${esc(state.engineeringLab.syncSource)}`}</span>
            <div class="row" style="gap:6px">
              <button class="sm" onclick="HubApp.goCourse('engineering-lab')">管理課表</button>
              <a class="sm" href="${CAT.engineeringLab.appUrl}" target="_blank" rel="noopener" style="padding:5px 9px;border:1px solid var(--line);border-radius:8px;font-size:12.5px">開啟 ↗</a>
            </div>
          </div>
        </div>

        <!-- Card 2: TOEIC Learning Center -->
        <div class="card mod-card" style="--mod-color:#4f46e5">
          <div class="split">
            <div class="row">
              <div class="mod-icon">🎧</div>
              <div>
                <h3 style="margin:0">TOEIC 多益學習中心</h3>
                <div class="muted small">v1.5.0 · FSRS 單字 × 11 章 AI 文法教練</div>
              </div>
            </div>
            <span class="pill indigo">${toeicStats.overallPct}%</span>
          </div>
          <div class="track lg"><i style="width:${toeicStats.overallPct}%;background:#4f46e5"></i></div>
          <div class="kpi-row">
            <div class="kpi-mini"><small>今日新字</small><b>${toeicStats.todayCompleted}/${toeicStats.dailyTarget}</b></div>
            <div class="kpi-mini"><small>文法正確率</small><b>${toeicStats.grammarAccuracy !== null && toeicStats.grammarAccuracy !== undefined ? `${toeicStats.grammarAccuracy}%` : `診斷 ${toeicStats.diagnosticCount || 0}/30`}</b></div>
            <div class="kpi-mini"><small>弱字 / 錯題</small><b>${toeicStats.weakCount} / ${(toeicStats.grammarUnresolvedMistakes || 0) + (toeicStats.unresolvedMistakes || 0)}</b></div>
          </div>
          <div class="split">
            <span class="muted small">文法到期 ${toeicStats.grammarDueCount || 0} 章 · ${esc(state.toeic.syncSource)}</span>
            <div class="row" style="gap:6px">
              <button class="sm" onclick="HubApp.goCourse('toeic-center')">進度與文法</button>
              <a class="sm" href="${CAT.toeicCenter.appUrl}" target="_blank" rel="noopener" style="padding:5px 9px;border:1px solid var(--line);border-radius:8px;font-size:12.5px">開啟 ↗</a>
            </div>
          </div>
        </div>

        <!-- Card 3: Reading Studio -->
        <div class="card mod-card" style="--mod-color:#059669">
          <div class="split">
            <div class="row">
              <div class="mod-icon">📖</div>
              <div>
                <h3 style="margin:0">閱讀學習書房</h3>
                <div class="muted small">技術原典 × 英文精讀 × 書摘內化</div>
              </div>
            </div>
            <span class="pill ok">${readStats.avgPct}%</span>
          </div>
          <div class="track lg"><i style="width:${readStats.avgPct}%;background:#059669"></i></div>
          <div class="kpi-row">
            <div class="kpi-mini"><small>閱讀中</small><b>${readStats.readingCount} 本</b></div>
            <div class="kpi-mini"><small>已完讀</small><b>${readStats.finishedCount} 本</b></div>
            <div class="kpi-mini"><small>本週閱讀</small><b>${((weekMap['reading-studio'] || 0) / 60).toFixed(1)}h</b></div>
          </div>
          <div class="split">
            <span class="muted small">累積 ${readStats.totalNotes} 則書摘筆記</span>
            <div class="row" style="gap:6px">
              <button class="sm" onclick="HubApp.go('reading')">進入書房</button>
              <button class="sm primary" onclick="HubApp.openBookModal()">＋ 新書</button>
            </div>
          </div>
        </div>

        <!-- Dynamic Active Custom / Expansion Modules -->
        ${(state.modules || []).filter(m => m.status === 'active').map(mod => {
          const ms = getCustomModuleStats(mod);
          const hrs = ((weekMap[mod.id] || 0) / 60).toFixed(1);
          return `
            <div class="card mod-card" style="--mod-color:${esc(mod.color || '#d97706')}">
              <div class="split">
                <div class="row">
                  <div class="mod-icon">${esc(mod.icon || '🧩')}</div>
                  <div>
                    <h3 style="margin:0">${esc(mod.name)}</h3>
                    <div class="muted small">${esc(mod.category || '擴充模組')} · 已啟用</div>
                  </div>
                </div>
                <span class="pill accent">${ms.pct}%</span>
              </div>
              <div class="track lg"><i style="width:${ms.pct}%;background:${esc(mod.color || '#d97706')}"></i></div>
              <div class="kpi-row">
                ${Array.isArray(mod.externalKpis) && mod.externalKpis.length
                  ? mod.externalKpis.map(k => `<div class="kpi-mini"><small>${esc(k.label)}</small><b>${esc(k.value)}</b></div>`).join('')
                  : `
                    <div class="kpi-mini"><small>里程碑</small><b>${ms.doneCount}/${ms.totalCount}</b></div>
                    <div class="kpi-mini"><small>本週投入</small><b>${hrs}h</b></div>
                    <div class="kpi-mini"><small>週目標</small><b>${mod.weeklyGoalHours || 3}h</b></div>
                  `
                }
              </div>
              <div class="split">
                <span class="muted small">同步：${esc(mod.syncAdapter || 'manual')}</span>
                <div class="row" style="gap:6px">
                  <button class="sm" onclick="HubApp.go('modules')">管理進度</button>
                  ${mod.appUrl ? `<a class="sm" href="${esc(mod.appUrl)}" target="_blank" rel="noopener" style="padding:5px 9px;border:1px solid var(--line);border-radius:8px;font-size:12.5px">開啟 ↗</a>` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}

        <!-- Planned Expansion Slots (Job Hunt, Fitness, etc.) -->
        ${plannedMods.map(mod => `
          <div class="card mod-card planned" style="--mod-color:${esc(mod.color || '#64748b')}">
            <div class="split">
              <div class="row">
                <div class="mod-icon">${esc(mod.icon || '🧩')}</div>
                <div>
                  <h3 style="margin:0">${esc(mod.name)}</h3>
                  <div class="muted small">${esc(mod.category || '未來擴充')} · 預留插槽</div>
                </div>
              </div>
              <span class="pill warn">待導入</span>
            </div>
            <p class="muted small" style="margin:0">${esc(mod.description)}</p>
            <div class="split" style="margin-top:auto">
              <span class="muted small">已就緒 ${(mod.items || []).length} 項標準里程碑</span>
              <button class="sm" onclick="HubApp.toggleModuleStatus('${esc(mod.id)}')">立即啟用插槽</button>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Today's Agenda + Analytics -->
      <div class="grid grid-asymmetric">
        <div class="card">
          <div class="split" style="margin-bottom:12px">
            <div>
              <h2 style="margin:0">今日學習排程（${DAYS_ZH[wd]}）</h2>
              <div class="muted small">勾選即完成並記錄時數，或直接啟動專注計時</div>
            </div>
            <button class="sm" onclick="HubApp.openScheduleModal()">＋ 新增時段</button>
          </div>
          <div class="stack">
            ${todayStats.slots.length === 0
              ? `<div class="card-soft muted">今日尚未排定學習區塊，點擊右上角「＋ 新增時段」或至排程頁套用每週範本。</div>`
              : todayStats.slots.map(slot => renderSlotRow(slot, today)).join('')
            }
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <div class="split" style="margin-bottom:10px">
              <h3 style="margin:0">近 7 天跨領域投入 (分鐘)</h3>
              <span class="muted small">共 ${daysTotal7()} 分鐘</span>
            </div>
            ${render7DayStackedChart()}
          </div>

          <div class="card">
            <div class="split" style="margin-bottom:10px">
              <h3 style="margin:0">近 12 週學習熱力圖</h3>
              <span class="muted small">連續 ${streak} 天</span>
            </div>
            ${render12WeekHeatmap()}
          </div>
        </div>
      </div>
    `;
  }

  function daysTotal7() {
    const start = todayStr(-6);
    return (state.logs || []).filter(l => l.date >= start).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
  }

  function formatCountdown(mins) {
    if (mins == null || mins < 0) return '';
    if (mins === 0) return '即將開始';
    if (mins < 60) return `${mins} 分鐘後`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h} 小時 ${m} 分後` : `${h} 小時後`;
  }

  function renderNextUpStrip() {
    if (!REM) return '';
    const tl = REM.computeTimelineStatus();
    const env = REM.getDeviceEnv();
    const rCfg = REM.loadCfg();
    const slot = tl.currentSlot || tl.nextSlot;
    if (!slot) return '';

    const mod = getModuleById(slot.moduleId);
    const isNow = Boolean(tl.currentSlot);
    const dayTag = isNow
      ? '進行中時段'
      : tl.nextIsTomorrow
        ? '明天下一項'
        : slot._dayOffset > 1
          ? `${DAYS_ZH[slot._weekday]}下一項`
          : `下一個項目 · ${formatCountdown(tl.nextInMinutes)}`;

    const pushBadge = env.permission === 'granted' && rCfg.enabled
      ? `<span class="pill ok">🔔 推播已啟用（提前 ${rCfg.leadMinutes} 分）</span>`
      : `<span class="pill warn">🔕 尚未授權推播</span>`;

    return `
      <div class="nextup-strip" style="border-left-color:${esc(mod.color)}">
        <div class="row" style="gap:12px;flex:1;min-width:240px">
          <div class="mod-icon" style="--mod-color:${esc(mod.color)}">${esc(mod.icon)}</div>
          <div>
            <div class="row" style="gap:6px;margin-bottom:2px">
              <span class="nextup-countdown">${isNow ? '▶ ' : '⏰ '}${esc(dayTag)}</span>
              ${pushBadge}
            </div>
            <div style="font-weight:750;font-size:15px">${esc(slot.start)}–${esc(slot.end)} · ${esc(slot.title)}</div>
            <div class="muted small">${esc(mod.name)}${slot.note ? ` · ${esc(slot.note)}` : ''}</div>
          </div>
        </div>
        <div class="row" style="gap:7px">
          <button class="sm primary" onclick="HubApp.startFocusBySlotId('${esc(slot.id)}')">▶ 立即開始</button>
          <button class="sm" onclick="HubApp.openReminderCenterModal()">🔔 提醒與手機 App</button>
        </div>
      </div>
    `;
  }

  function updateInstallAndBellButtons() {
    if (!REM) return;
    const env = REM.getDeviceEnv();
    const rCfg = REM.loadCfg();
    const installBtn = document.getElementById('top-install-btn');
    if (installBtn) installBtn.classList.toggle('hidden', !env.canPromptInstall);

    const bellBtn = document.getElementById('top-bell-btn');
    if (bellBtn) {
      bellBtn.textContent = (env.permission === 'granted' && rCfg.enabled)
        ? `🔔 推播已開 (前${rCfg.leadMinutes}分)`
        : '🔔 推播提醒 / 手機 App';
    }
  }

  function startFocusBySlotId(slotId) {
    const slot = (state.schedule || []).find(s => s.id === slotId);
    if (!slot) return openTimerModal();
    startFocus(slot.moduleId, slot.title, Number(slot.durationMin) || 25, slot.id);
  }

  function openReminderCenterModal() {
    const env = REM.getDeviceEnv();
    const cfg = REM.loadCfg();
    const tl = REM.computeTimelineStatus();
    const permText = env.permission === 'granted'
      ? '<span class="pill ok">✓ 已授權通知</span>'
      : env.permission === 'denied'
        ? '<span class="pill danger">✗ 已被封鎖（請至瀏覽器設定開啟）</span>'
        : env.isIOS && !env.isStandalone
          ? '<span class="pill warn">iPhone 請先「加入主畫面」後再開啟授權</span>'
          : '<span class="pill warn">尚未授權推播</span>';

    const nextText = tl.nextSlot
      ? `${tl.nextIsTomorrow ? '明天 ' : ''}${tl.nextSlot.start} ${tl.nextSlot.title}（${formatCountdown(tl.nextInMinutes)}）`
      : '尚未排定下一個項目';

    openModal(`
      <div class="split" style="margin-bottom:12px">
        <h2 style="margin:0">🔔 依時間推播提醒 &amp; iPhone / Android App</h2>
        <button class="icon-btn" onclick="HubApp.closeModal()">✕</button>
      </div>

      <div class="card-soft" style="margin-bottom:14px">
        <div class="split" style="margin-bottom:6px">
          <b>目前推播狀態</b>
          ${permText}
        </div>
        <div class="muted small">下一個排程提醒：<b>${esc(nextText)}</b></div>
        <div class="row" style="margin-top:10px;gap:8px">
          ${env.permission !== 'granted' ? `<button class="sm primary" onclick="HubApp.enablePushPermission()">🔔 啟用本機推播通知</button>` : ''}
          <button class="sm" onclick="HubApp.sendTestReminder()">📨 發送測試推播</button>
          ${env.canPromptInstall ? `<button class="sm primary" onclick="HubApp.triggerAndroidInstall()">📲 一鍵安裝 Android App</button>` : ''}
        </div>
      </div>

      <div class="card-soft" style="margin-bottom:14px">
        <h3 style="margin:0 0 8px">推播排程規則</h3>
        <div class="form-grid" style="gap:10px">
          <div class="field">
            <label>提前多久預告下一個項目</label>
            <select id="rem-lead">
              <option value="0" ${cfg.leadMinutes === 0 ? 'selected' : ''}>僅準點提醒（不提前）</option>
              <option value="5" ${cfg.leadMinutes === 5 ? 'selected' : ''}>提前 5 分鐘（推薦）</option>
              <option value="10" ${cfg.leadMinutes === 10 ? 'selected' : ''}>提前 10 分鐘</option>
              <option value="15" ${cfg.leadMinutes === 15 ? 'selected' : ''}>提前 15 分鐘</option>
            </select>
          </div>
          <div class="field">
            <label>免費手機鎖屏背景推播 ntfy 主題（選填）</label>
            <input id="rem-ntfy" type="text" value="${esc(cfg.ntfyTopic)}" placeholder="例：felix-study-9283（配合 ntfy App）">
          </div>
          <div class="field full">
            <div class="row" style="gap:14px">
              <label class="row small" style="cursor:pointer;gap:6px"><input id="rem-en" type="checkbox" ${cfg.enabled ? 'checked' : ''} style="width:15px;height:15px"> 啟用定時排程提醒</label>
              <label class="row small" style="cursor:pointer;gap:6px"><input id="rem-start" type="checkbox" ${cfg.notifyAtStart ? 'checked' : ''} style="width:15px;height:15px"> 準點推播開始</label>
              <label class="row small" style="cursor:pointer;gap:6px"><input id="rem-end" type="checkbox" ${cfg.notifyNextOnEnd ? 'checked' : ''} style="width:15px;height:15px"> 結束時提示下一個項目</label>
              <label class="row small" style="cursor:pointer;gap:6px"><input id="rem-sound" type="checkbox" ${cfg.soundEnabled ? 'checked' : ''} style="width:15px;height:15px"> 播放柔和提示音</label>
            </div>
          </div>
        </div>
        <div class="row" style="justify-content:flex-end;margin-top:10px">
          <button class="sm primary" onclick="HubApp.saveReminderSettings()">儲存提醒設定</button>
        </div>
      </div>

      <div class="card-soft" style="margin-bottom:14px;border-left:3px solid var(--ok)">
        <div class="split" style="margin-bottom:6px">
          <b>📱 100% 鎖屏準時提醒保證（iPhone &amp; Android 適用）</b>
          <button class="sm primary" onclick="HubApp.exportICS()">📅 匯出含雙鬧鐘 .ics</button>
        </div>
        <div class="muted small">
          由於手機省電機制會在 App 完全關閉後暫停網頁背景計時，建議點擊右方下載 <b>內建雙重系統鬧鐘（提前 ${cfg.leadMinutes || 5} 分鐘 + 準點）的 .ics 排程檔</b>，直接匯入 iPhone「行事曆」與 Android「Google 日曆」，即使離線或待機也能 100% 準時震動提醒您做下一個項目！
        </div>
      </div>

      <div class="grid grid-2" style="gap:10px">
        <div class="card-soft">
          <h4 style="margin:0 0 6px">🍎 安裝到 iPhone（iOS App）</h4>
          <ol class="muted small" style="margin:0;padding-left:18px;line-height:1.65">
            <li>用 <b>Safari</b> 開啟本網址</li>
            <li>點底部「<b>分享 ⎋</b>」→「<b>加入主畫面</b>」</li>
            <li>從主畫面點開 <b>Learning OS</b> 圖示，再按上方「啟用本機推播通知」即可收到 iOS 原生推播！</li>
          </ol>
        </div>
        <div class="card-soft">
          <h4 style="margin:0 0 6px">🤖 安裝到 Android 平板 App</h4>
          <ol class="muted small" style="margin:0;padding-left:18px;line-height:1.65">
            <li>用 <b>Chrome</b> 開啟本網址</li>
            <li>點上方「<b>📲 安裝 App</b>」或右上選單 <code>⋮</code> →「<b>安裝應用程式</b>」</li>
            <li>安裝為獨立視窗 App 後，點「啟用本機推播通知」即完成！</li>
          </ol>
        </div>
      </div>
    `);
  }

  async function enablePushPermission() {
    const res = await REM.requestPermission();
    if (res.ok) {
      toast('已成功啟用推播通知！時間到將自動提醒下一個項目');
      await REM.sendPushNotification({
        title: '🎉 Felix Learning OS 推播提醒已啟動',
        body: '接下來每個排程時段前與準點都會提醒您切換下一個學習項目！'
      });
      openReminderCenterModal();
      render();
    } else if (res.reason === 'ios_need_homescreen') {
      toast('iPhone 需先點 Safari「分享 → 加入主畫面」，從主畫面開啟 App 才能啟用推播');
    } else {
      toast('瀏覽器尚未允許通知，請檢查系統通知權限或使用「匯出含鬧鐘 .ics」');
    }
  }

  async function sendTestReminder() {
    const tl = REM.computeTimelineStatus();
    const next = tl.nextSlot;
    const res = await REM.sendPushNotification({
      title: '⏰ 測試推播：準備開始下一個項目',
      body: next
        ? `${next.start}–${next.end} ${next.title}（點擊通知即可直接進入專注計時）`
        : '推播通道正常！排程時間到達時將自動通知您。',
      slotId: next ? next.id : ''
    });
    if (res.ok) toast(`已透過 ${res.channel} 發送測試推播！`);
    else toast('已播放提示音；若要顯示系統彈出通知，請先點擊「啟用本機推播通知」');
  }

  function saveReminderSettings() {
    const cfg = {
      enabled: Boolean(document.getElementById('rem-en')?.checked),
      leadMinutes: Number(document.getElementById('rem-lead')?.value ?? 5),
      notifyAtStart: Boolean(document.getElementById('rem-start')?.checked),
      notifyNextOnEnd: Boolean(document.getElementById('rem-end')?.checked),
      soundEnabled: Boolean(document.getElementById('rem-sound')?.checked),
      ntfyTopic: document.getElementById('rem-ntfy')?.value.trim() || ''
    };
    REM.saveCfg(cfg);
    REM.checkAndFireReminders();
    closeModal();
    render();
    toast(`已儲存提醒規則（提前 ${cfg.leadMinutes} 分鐘提醒）`);
  }

  async function triggerAndroidInstall() {
    const res = await REM.promptAndroidInstall();
    if (res.ok) toast('正在將 Learning OS 安裝至裝置主畫面！');
  }

  function renderCrossPlatformRadar() {
    const elWeak = state.engineeringLab.weaknessCount || 0;
    const elSrs = state.engineeringLab.dueSrs || 0;
    const elPlans = state.engineeringLab.interviewPlans || [];
    const tWeak = state.toeic.weakCount || 0;
    const tDue = state.toeic.dueCount || 0;
    const tGramDue = state.toeic.grammarDueCount || 0;
    const tGramErr = state.toeic.grammarUnresolvedMistakes || 0;
    const diagLeft = Math.max(0, 30 - (state.toeic.diagnosticCount || 0));

    const alerts = [];
    if (elWeak > 0) alerts.push({ color: '#0d9488', label: `⚡ 硬體研發 ${elWeak} 項未解決弱點`, action: "HubApp.goCourse('engineering-lab');HubApp.setElSubView('interview')", btn: '檢視弱點' });
    if (elPlans.length > 0) alerts.push({ color: '#d97706', label: `🎯 目標面試：${elPlans[0].company} (${elPlans[0].role})`, action: "HubApp.goCourse('engineering-lab');HubApp.setElSubView('interview')", btn: '面試備戰' });
    if (elSrs > 0) alerts.push({ color: '#0d9488', label: `⚡ 硬體 SRS 到期 ${elSrs} 堂`, action: `window.open('${CAT.engineeringLab.appUrl}','_blank')`, btn: '去複習 ↗' });
    if (tGramErr > 0 || tGramDue > 0) alerts.push({ color: '#4f46e5', label: `🧠 TOEIC 文法到期 ${tGramDue} 章 / 錯題 ${tGramErr} 題`, action: "HubApp.goCourse('toeic-center')", btn: '文法補強' });
    else if (diagLeft > 0) alerts.push({ color: '#4f46e5', label: `🧠 TOEIC 個人化 30 題文法診斷尚餘 ${diagLeft} 題`, action: `window.open('${CAT.toeicCenter.appUrl}','_blank')`, btn: '前往診斷 ↗' });
    if (tDue > 0 || tWeak > 0) alerts.push({ color: '#4f46e5', label: `🎧 TOEIC 到期單字 ${tDue} / 弱點 ${tWeak}`, action: `window.open('${CAT.toeicCenter.appUrl}','_blank')`, btn: 'FSRS 複習 ↗' });

    if (alerts.length === 0) return '';
    return `
      <div class="card" style="margin-bottom:18px;padding:14px 18px">
        <div class="split" style="margin-bottom:8px">
          <div class="row" style="gap:8px">
            <span class="pill warn">🎯 跨平台待補強雷達</span>
            <span class="muted small">自動彙整 Engineering Lab v2.2 面試弱點與 TOEIC v1.5.0 文法/單字到期項目</span>
          </div>
          <button class="xs" onclick="HubApp.syncAllSources()">↻ 更新雷達</button>
        </div>
        <div class="row" style="gap:8px">
          ${alerts.map(a => `
            <div class="card-soft row" style="padding:7px 11px;gap:8px;border-left:3px solid ${a.color}">
              <span class="small" style="font-weight:600">${esc(a.label)}</span>
              <button class="xs" onclick="${a.action}">${a.btn}</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderSlotRow(slot, dateStr, showEdit = false) {
    const mod = getModuleById(slot.moduleId);
    const done = isSlotDoneOn(dateStr, slot.id);
    return `
      <div class="slot-item ${done ? 'done' : ''}" style="--slot-color:${esc(mod.color)}">
        <button class="slot-check ${done ? 'checked' : ''}" onclick="HubApp.toggleSlotDone('${dateStr}','${esc(slot.id)}')" title="標記完成">
          ${done ? '✓' : ''}
        </button>
        <div class="slot-time">
          <div>${esc(slot.start)}</div>
          <div class="small" style="font-weight:500">${esc(slot.end)} · ${slot.durationMin}m</div>
        </div>
        <div>
          <div class="row" style="gap:6px;margin-bottom:2px">
            <span class="pill" style="background:color-mix(in srgb, ${esc(mod.color)} 15%, transparent);color:${esc(mod.color)}">${esc(mod.icon)} ${esc(mod.shortName || mod.name)}</span>
          </div>
          <div class="slot-title">${esc(slot.title)}</div>
          ${slot.note ? `<div class="muted small">${esc(slot.note)}</div>` : ''}
        </div>
        <div class="row slot-actions" style="gap:6px">
          ${!done ? `<button class="sm primary" onclick="HubApp.startFocus('${esc(slot.moduleId)}','${esc(slot.title).replace(/'/g, "\\'")}',${Number(slot.durationMin) || 25},'${esc(slot.id)}')">▶ 專注</button>` : '<span class="pill ok">已完成</span>'}
          ${showEdit ? `<button class="sm" onclick="HubApp.openScheduleModal('${esc(slot.id)}')">編輯</button>` : ''}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // VIEW 2: Smart Study Scheduler (學習時間排程)
  // =========================================================================
  function renderSchedule() {
    const todayWd = currentWeekday();
    const activeMods = getActiveModules();

    // Calculate planned weekly hours per module
    const plannedByMod = {};
    let totalPlannedMins = 0;
    for (const s of (state.schedule || [])) {
      const freq = Array.isArray(s.days) ? s.days.length : 0;
      const m = (Number(s.durationMin) || 30) * freq;
      plannedByMod[s.moduleId] = (plannedByMod[s.moduleId] || 0) + m;
      totalPlannedMins += m;
    }

    const dayDateOffset = ((selectedDay - todayWd + 7) % 7);
    const targetDateStr = selectedDay === todayWd ? todayStr(0) : todayStr(dayDateOffset);
    const daySlots = getTodaySlots(selectedDay);

    return `
      <div class="split" style="margin-bottom:14px;flex-wrap:wrap">
        <div>
          <h1>智慧學習時間排程器</h1>
          <div class="muted">每週已排定 <b>${(totalPlannedMins / 60).toFixed(1)} 小時</b>，涵蓋 ${activeMods.length} 個啟用模組，支援定時推播與含系統鬧鐘的 ICS 日曆匯出。</div>
        </div>
        <div class="row">
          <button class="primary" onclick="HubApp.openScheduleModal()">＋ 新增排程時段</button>
          <button onclick="HubApp.openReminderCenterModal()">🔔 推播提醒設定</button>
          <button onclick="HubApp.exportICS()">📅 匯出含鬧鐘 .ics</button>
        </div>
      </div>

      ${renderNextUpStrip()}

      ${renderCrossPlatformRadar()}

      <!-- Weekly Time Allocation Summary & Preset Templates -->
      <div class="grid grid-asymmetric" style="margin-bottom:18px">
        <div class="card">
          <div class="split" style="margin-bottom:10px">
            <h3 style="margin:0">各領域每週排程配置 vs 目標</h3>
            <button class="xs" onclick="HubApp.openWeeklyGoalsModal()">調整週目標</button>
          </div>
          <div class="stack" style="gap:10px">
            ${activeMods.map(m => {
              const plannedH = (plannedByMod[m.id] || 0) / 60;
              const goalH = Number(m.weeklyGoalHours) || 3;
              const pct = Math.min(100, Math.round((plannedH / goalH) * 100));
              return `
                <div>
                  <div class="split small" style="margin-bottom:4px">
                    <span>${esc(m.icon)} <b>${esc(m.name)}</b></span>
                    <span>已排 <b>${plannedH.toFixed(1)}h</b> / 目標 ${goalH}h（${pct}%）</span>
                  </div>
                  <div class="track"><i style="width:${pct}%;background:${esc(m.color)}"></i></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <h3>一鍵套用智慧排課範本</h3>
          <p class="muted small" style="margin:0 0 12px">依照你目前的階段重點，快速切換平日通勤 + 晚間 + 週末的黃金時間配置：</p>
          <div class="stack" style="gap:8px">
            <button onclick="HubApp.applySchedulePreset('balanced')" style="text-align:left">
              <b>⚖️ 均衡黃金版（預設 18.5h/週）</b>
              <div class="muted small">平日通勤 TOEIC + 午休閱讀 + 晚間硬體研發</div>
            </button>
            <button onclick="HubApp.applySchedulePreset('toeic-sprint')" style="text-align:left">
              <b>🎧 TOEIC 考前衝刺版</b>
              <div class="muted small">加重每日早午 TOEIC 單字文法 + 週六全真模擬考</div>
            </button>
            <button onclick="HubApp.applySchedulePreset('hardware-deep')" style="text-align:left">
              <b>⚡ 硬體研發深度實作版</b>
              <div class="muted small">每晚 105 分鐘主線課程 + 週末專案實作</div>
            </button>
          </div>
        </div>
      </div>

      <!-- View Switcher -->
      <div class="split" style="margin-bottom:12px">
        <div class="subtabs" style="margin-bottom:0">
          <button class="${scheduleTab === 'day' ? 'active' : ''}" onclick="HubApp.setScheduleTab('day')">每日時間軸</button>
          <button class="${scheduleTab === 'week' ? 'active' : ''}" onclick="HubApp.setScheduleTab('week')">一週課表總覽</button>
        </div>
        <span class="muted small">點擊任何排程卡片可編輯或啟動專注計時</span>
      </div>

      ${scheduleTab === 'day' ? `
        <div class="day-tabs">
          ${DAY_ORDER.map(d => {
            const cnt = getTodaySlots(d).length;
            return `
              <button class="day-tab ${d === selectedDay ? 'active' : ''} ${d === todayWd ? 'today' : ''}" onclick="HubApp.selectDay(${d})">
                <div>${DAYS_ZH[d]}${d === todayWd ? ' · 今' : ''}</div>
                <div class="small" style="opacity:.78">${cnt} 個時段</div>
              </button>
            `;
          }).join('')}
        </div>
        <div class="stack">
          ${daySlots.length === 0
            ? `<div class="card muted">${DAYS_ZH[selectedDay]} 目前沒有排定時段，點擊「＋ 新增排程時段」安排你的學習時間。</div>`
            : daySlots.map(s => renderSlotRow(s, targetDateStr, true)).join('')
          }
        </div>
      ` : elSubView === 'interview' ? `
        <div class="grid grid-asymmetric">
          <div class="card">
            <div class="split" style="margin-bottom:10px">
              <div>
                <h3 style="margin:0">🎯 企業面試實戰包（同步自 Engineering Lab v2.2）</h3>
                <div class="muted small">包含聯發科、瑞昱、群聯、輝達、高通、台積電等專屬準備計畫與模擬測驗紀錄</div>
              </div>
              <a class="sm" href="${CAT.engineeringLab.appUrl}" target="_blank" rel="noopener" style="border:1px solid var(--line)">前往新增公司 ↗</a>
            </div>
            ${(state.engineeringLab.interviewPlans || []).length === 0
              ? `<div class="card-soft muted small">尚未同步到企業面試計畫。您可以在 Engineering Lab 建立目標公司與職缺（支援 AI 聯網面經研究），完成後按「↻ 同步進度」即可自動顯示於此，並可連動未來的「求職履歷平台」！</div>`
              : `<div class="stack" style="gap:10px">${state.engineeringLab.interviewPlans.map(p => {
                  const pct = p.totalItems ? Math.round((p.doneItems / p.totalItems) * 100) : 0;
                  return `
                    <div class="card-soft">
                      <div class="split" style="margin-bottom:5px">
                        <div>
                          <b>${esc(p.company)}</b> · <span class="muted small">${esc(p.role)}</span>
                          ${p.interviewDate ? `<span class="pill warn" style="margin-left:6px">面試日 ${esc(p.interviewDate)}</span>` : ''}
                        </div>
                        <b>${p.doneItems}/${p.totalItems} (${pct}%)</b>
                      </div>
                      <div class="track" style="margin-bottom:8px"><i style="width:${pct}%;background:#0d9488"></i></div>
                      <button class="xs" onclick="HubApp.scheduleCourseBlock('engineering-lab','${esc(p.company).replace(/'/g, "\\'")} 面試衝刺 (${esc(p.role).replace(/'/g, "\\'")})',90)">＋ 排入面試衝刺時段 (90m)</button>
                    </div>
                  `;
                }).join('')}</div>`
            }
            ${(state.engineeringLab.interviewLogs || []).length > 0 ? `
              <h4 style="margin:14px 0 8px">近期面試模擬考成績</h4>
              <div class="stack" style="gap:6px">
                ${state.engineeringLab.interviewLogs.slice(0, 5).map(l => `
                  <div class="card-soft split" style="padding:8px 11px">
                    <span class="small"><b>${esc(l.company || '綜合模擬')}</b> ${esc(l.role || '')} · ${esc((l.date || '').slice(0, 10))}</span>
                    <span class="pill ${l.pct >= 80 ? 'ok' : l.pct >= 60 ? 'warn' : 'danger'}">${l.score}/${l.total} (${l.pct}%)</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="card">
            <div class="split" style="margin-bottom:10px">
              <h3 style="margin:0">⚠️ 未解決弱點資料庫 (${(state.engineeringLab.unresolvedWeaknesses || []).length})</h3>
              <span class="pill accent">白板影片 70 堂就緒</span>
            </div>
            ${(state.engineeringLab.unresolvedWeaknesses || []).length === 0
              ? `<div class="card-soft muted small">目前沒有未解決弱點紀錄。於 Engineering Lab 進行章節測驗或企業模擬考時，答錯題目會自動進入弱點資料庫並同步至此提醒您排課補強！</div>`
              : `<div class="stack" style="gap:8px;max-height:420px;overflow-y:auto">${state.engineeringLab.unresolvedWeaknesses.map(w => `
                  <div class="card-soft split" style="padding:9px 11px">
                    <div style="min-width:0;flex:1">
                      <div class="row" style="gap:6px;margin-bottom:2px">
                        ${w.lessonId ? `<span class="pill accent">${esc(w.lessonId)}</span>` : ''}
                        <span class="pill danger">錯 ${w.wrongCount} 次</span>
                      </div>
                      <div class="small" style="font-weight:600">${esc(w.topic)}</div>
                    </div>
                    <button class="xs" onclick="HubApp.scheduleCourseBlock('engineering-lab','弱點補強：${esc(w.lessonId || w.topic).replace(/'/g, "\\'")}',45)">＋ 排課補強</button>
                  </div>
                `).join('')}</div>`
            }
          </div>
        </div>
      ` : `
        <div class="week-grid">
          ${DAY_ORDER.map(d => {
            const slots = getTodaySlots(d);
            const mins = slots.reduce((a, s) => a + (Number(s.durationMin) || 0), 0);
            return `
              <div class="week-col ${d === todayWd ? 'is-today' : ''}">
                <div class="week-col-head split">
                  <span>${DAYS_ZH[d]}${d === todayWd ? ' (今)' : ''}</span>
                  <span class="muted small">${(mins / 60).toFixed(1)}h</span>
                </div>
                ${slots.length === 0 ? `<div class="muted small">休息日</div>` : slots.map(s => {
                  const mod = getModuleById(s.moduleId);
                  return `
                    <div class="week-chip" style="--slot-color:${esc(mod.color)}" onclick="HubApp.openScheduleModal('${esc(s.id)}')">
                      <div class="muted" style="font-size:11px">${esc(s.start)}–${esc(s.end)} · ${esc(mod.icon)}</div>
                      <b>${esc(s.title)}</b>
                    </div>
                  `;
                }).join('')}
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  // =========================================================================
  // VIEW 3: Reading Studio (閱讀學習書房)
  // =========================================================================
  function renderReading() {
    const stats = getReadingStats();
    const books = (state.books || []).filter(b => {
      if (readingFilter !== 'all' && b.status !== readingFilter) return false;
      if (readingSearch.trim()) {
        const q = readingSearch.trim().toLowerCase();
        return (b.title || '').toLowerCase().includes(q)
          || (b.author || '').toLowerCase().includes(q)
          || (b.category || '').toLowerCase().includes(q);
      }
      return true;
    });

    const selectedBook = selectedBookId ? (state.books || []).find(b => b.id === selectedBookId) : null;
    const statusMap = {
      reading: { label: '閱讀中', cls: 'accent' },
      queued: { label: '想讀清單', cls: '' },
      finished: { label: '已讀完', cls: 'ok' },
      paused: { label: '暫停中', cls: 'warn' }
    };
    const coverPalettes = [
      ['#0d7c7a', '#163a5c'],
      ['#4f46e5', '#312e81'],
      ['#059669', '#064e3b'],
      ['#d97706', '#78350f'],
      ['#be123c', '#4c0519']
    ];

    return `
      <div class="split" style="margin-bottom:14px;flex-wrap:wrap">
        <div>
          <h1>閱讀學習書房 (Reading Studio)</h1>
          <div class="muted">管理專業技術書籍、英文精讀教材與個人成長書單，追蹤頁數/章節進度並累積書摘行動清單。</div>
        </div>
        <div class="row">
          <button class="primary" onclick="HubApp.openBookModal()">＋ 新增書籍 / 教材</button>
        </div>
      </div>

      <div class="grid grid-4" style="margin-bottom:16px">
        <div class="card stat-card"><div class="stat-label">書櫃總計</div><div class="stat-value">${stats.total} 本</div></div>
        <div class="card stat-card"><div class="stat-label">正在閱讀</div><div class="stat-value" style="color:var(--accent)">${stats.readingCount} 本</div></div>
        <div class="card stat-card"><div class="stat-label">已完成閱讀</div><div class="stat-value" style="color:var(--ok)">${stats.finishedCount} 本</div></div>
        <div class="card stat-card"><div class="stat-label">累積書摘筆記</div><div class="stat-value">${stats.totalNotes} 則</div></div>
      </div>

      <div class="split" style="margin-bottom:14px;flex-wrap:wrap">
        <div class="subtabs" style="margin-bottom:0">
          <button class="${readingFilter === 'all' ? 'active' : ''}" onclick="HubApp.setReadingFilter('all')">全部 (${(state.books || []).length})</button>
          <button class="${readingFilter === 'reading' ? 'active' : ''}" onclick="HubApp.setReadingFilter('reading')">閱讀中</button>
          <button class="${readingFilter === 'queued' ? 'active' : ''}" onclick="HubApp.setReadingFilter('queued')">想讀</button>
          <button class="${readingFilter === 'finished' ? 'active' : ''}" onclick="HubApp.setReadingFilter('finished')">已讀完</button>
        </div>
        <input type="search" style="max-width:280px" placeholder="搜尋書名、作者、分類…" value="${esc(readingSearch)}" oninput="HubApp.setReadingSearch(this.value)">
      </div>

      <div class="${selectedBook ? 'grid grid-asymmetric' : ''}">
        <div class="grid ${selectedBook ? '' : 'grid-2'}" style="align-content:start">
          ${books.length === 0 ? `<div class="card muted">目前篩選條件下沒有書籍，點擊「＋ 新增書籍 / 教材」建立書單。</div>` : books.map((b, idx) => {
            const pct = b.total ? Math.min(100, Math.round((b.current / b.total) * 100)) : 0;
            const st = statusMap[b.status] || statusMap.reading;
            const pal = coverPalettes[idx % coverPalettes.length];
            const remain = Math.max(0, (b.total || 0) - (b.current || 0));
            const daysLeft = b.targetDate ? Math.max(1, CONN.daysBetween(todayStr(), b.targetDate)) : null;
            const dailyPace = daysLeft && remain > 0 ? Math.ceil(remain / daysLeft) : 0;
            const linkedMod = b.linkedModule ? getModuleById(b.linkedModule) : null;
            return `
              <div class="card book-card" style="${selectedBookId === b.id ? 'border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb, var(--accent) 20%, transparent)' : ''}">
                <div class="row" style="align-items:flex-start;flex-wrap:nowrap">
                  <div class="book-cover" style="--book-c1:${pal[0]};--book-c2:${pal[1]}">${esc((b.title || 'B').slice(0, 1).toUpperCase())}</div>
                  <div style="flex:1;min-width:0">
                    <div class="split" style="align-items:flex-start">
                      <h3 style="margin:0 0 3px">${esc(b.title)}</h3>
                      <span class="pill ${st.cls}">${st.label}</span>
                    </div>
                    <div class="muted small">${esc(b.author || '未填作者')} · ${esc(b.category || '一般閱讀')}</div>
                    <div class="row" style="gap:6px;margin-top:6px">
                      ${linkedMod ? `<span class="pill" style="font-size:11px">${esc(linkedMod.icon)} ${esc(linkedMod.shortName)}</span>` : ''}
                      ${b.targetDate ? `<span class="pill" style="font-size:11px">目標 ${esc(b.targetDate)}${dailyPace ? ` · 每日 ${dailyPace} ${esc(b.unit || '頁')}` : ''}</span>` : ''}
                    </div>
                  </div>
                </div>

                <div>
                  <div class="split small" style="margin-bottom:5px">
                    <span>進度：<b>${b.current} / ${b.total} ${esc(b.unit || '頁')}</b></span>
                    <b>${pct}%</b>
                  </div>
                  <div class="track lg"><i style="width:${pct}%;background:${pal[0]}"></i></div>
                </div>

                <div class="split" style="flex-wrap:wrap;gap:6px">
                  <div class="row" style="gap:5px">
                    <button class="xs" onclick="HubApp.bumpBookProgress('${esc(b.id)}', ${b.unit === '頁' ? 10 : 1})">+${b.unit === '頁' ? 10 : 1}${esc(b.unit || '頁')}</button>
                    <button class="xs" onclick="HubApp.bumpBookProgress('${esc(b.id)}', ${b.unit === '頁' ? 25 : 2})">+${b.unit === '頁' ? 25 : 2}${esc(b.unit || '頁')}</button>
                    <button class="xs primary" onclick="HubApp.startFocus('${esc(b.linkedModule || 'reading-studio')}','閱讀：${esc(b.title).replace(/'/g, "\\'")}',25)">▶ 專注讀</button>
                  </div>
                  <div class="row" style="gap:5px">
                    <button class="xs" onclick="HubApp.selectBook('${esc(b.id)}')">📝 筆記 (${(b.notes || []).length})</button>
                    <button class="xs" onclick="HubApp.openBookModal('${esc(b.id)}')">編輯</button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${selectedBook ? `
          <div class="card" style="align-self:start;position:sticky;top:20px">
            <div class="split" style="margin-bottom:10px">
              <div>
                <div class="eyebrow">書摘與行動清單</div>
                <h3 style="margin:2px 0 0">${esc(selectedBook.title)}</h3>
              </div>
              <button class="xs" onclick="HubApp.selectBook(null)">關閉 ✕</button>
            </div>

            <div class="card-soft" style="margin-bottom:12px">
              <div class="form-grid" style="gap:8px">
                <div class="field">
                  <label>頁碼 / 章節</label>
                  <input id="note-page" type="text" placeholder="例：p.42 或 Ch.3">
                </div>
                <div class="field">
                  <label>標籤</label>
                  <select id="note-tag">
                    <option value="核心觀念">核心觀念</option>
                    <option value="金句摘錄">金句摘錄</option>
                    <option value="行動清單">行動清單</option>
                    <option value="英文搭配">英文搭配</option>
                    <option value="問題反思">問題反思</option>
                  </select>
                </div>
                <div class="field full">
                  <label>筆記內容</label>
                  <textarea id="note-text" placeholder="寫下重點推導、收穫或可執行的行動…"></textarea>
                </div>
              </div>
              <div class="split" style="margin-top:10px">
                <button class="xs" onclick="HubApp.exportBookNotesMd('${esc(selectedBook.id)}')">⬇ 匯出 Markdown</button>
                <button class="sm primary" onclick="HubApp.addBookNote('${esc(selectedBook.id)}')">＋ 儲存書摘</button>
              </div>
            </div>

            <div class="stack" style="max-height:420px;overflow-y:auto">
              ${(selectedBook.notes || []).length === 0
                ? `<div class="muted small">這本書還沒有書摘筆記，在上方寫下第一則心得吧！</div>`
                : selectedBook.notes.slice().reverse().map(n => `
                  <div class="note-item">
                    <div class="split small" style="margin-bottom:4px">
                      <div class="row" style="gap:6px">
                        <span class="pill accent">${esc(n.tag || '筆記')}</span>
                        ${n.page ? `<span class="muted mono">${esc(n.page)}</span>` : ''}
                        <span class="muted">${esc(n.date || '')}</span>
                      </div>
                      <button class="xs ghost" onclick="HubApp.deleteBookNote('${esc(selectedBook.id)}','${esc(n.id)}')">🗑</button>
                    </div>
                    <div style="white-space:pre-wrap;font-size:14px">${esc(n.text)}</div>
                  </div>
                `).join('')
              }
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 4: Synced Courses Hub (已導入課程中心：硬體研發 + TOEIC)
  // =========================================================================
  function renderCourses() {
    return `
      <div class="split" style="margin-bottom:14px;flex-wrap:wrap">
        <div>
          <h1>已導入課程總控中心</h1>
          <div class="muted">同步整合你專屬設計的「硬體研發學習中心 (70 堂)」與「TOEIC 多益學習中心」，一站掌握完成度並直接排入時間表。</div>
        </div>
        <button onclick="HubApp.syncAllSources()">↻ 立即同步課程進度</button>
      </div>

      <div class="subtabs">
        <button class="${courseTab === 'engineering-lab' ? 'active' : ''}" onclick="HubApp.goCourse('engineering-lab')">⚡ 硬體研發學習中心（70 堂）</button>
        <button class="${courseTab === 'toeic-center' ? 'active' : ''}" onclick="HubApp.goCourse('toeic-center')">🎧 TOEIC 多益學習中心（600→800+）</button>
      </div>

      ${courseTab === 'engineering-lab' ? renderEngineeringLabCourse() : renderToeicCourse()}
    `;
  }

  function renderEngineeringLabCourse() {
    const stats = getEngineeringLabStats();
    const mastery = state.engineeringLab.mastery || {};
    const prioSet = new Set(CAT.engineeringLab.priority);

    const filteredLessons = CAT.engineeringLab.lessons.filter(l => {
      if (elGroupFilter === 'priority' && !prioSet.has(l.id)) return false;
      else if (elGroupFilter !== 'all' && elGroupFilter !== 'priority' && String(l.group) !== String(elGroupFilter)) return false;

      const m = Number(mastery[l.id] || 0);
      if (elStatusFilter === 'todo' && m >= 2) return false;
      if (elStatusFilter === 'done' && m < 2) return false;
      if (elStatusFilter === 'mastered' && m !== 3) return false;

      if (elSearch.trim()) {
        const q = elSearch.trim().toLowerCase();
        return l.id.toLowerCase().includes(q)
          || l.title.toLowerCase().includes(q)
          || (l.en || '').toLowerCase().includes(q)
          || (l.keywords || '').toLowerCase().includes(q);
      }
      return true;
    });

    return `
      <div class="card" style="margin-bottom:16px;border-left:4px solid #0d9488">
        <div class="split" style="flex-wrap:wrap">
          <div>
            <div class="row" style="gap:8px;margin-bottom:4px">
              <h2 style="margin:0">Engineering Lab · 硬體研發進修總控</h2>
              <span class="pill accent">完成度 ${stats.pct}%</span>
              <span class="pill">同步源：${esc(state.engineeringLab.syncSource)}</span>
            </div>
            <div class="muted small">
              已理解/精熟 <b>${stats.understood} / ${stats.total}</b> 堂（已精熟 ${stats.mastered}、學習中 ${stats.learning}）· 高優先 22 堂進度：<b>${stats.prioDone}/${stats.prioTotal}</b>
            </div>
          </div>
          <div class="row">
            <a href="${CAT.engineeringLab.appUrl}" target="_blank" rel="noopener" style="padding:8px 14px;border-radius:10px;background:#0d9488;color:#fff;font-weight:600;font-size:13.5px">開啟完整教材 App ↗</a>
          </div>
        </div>
        <div class="track lg" style="margin-top:12px"><i style="width:${stats.pct}%;background:#0d9488"></i></div>
      </div>

      <div class="split" style="margin-bottom:14px;flex-wrap:wrap">
        <div class="subtabs" style="margin-bottom:0">
          <button class="${elSubView === 'weeks' ? 'active' : ''}" onclick="HubApp.setElSubView('weeks')">12 週進修路線圖</button>
          <button class="${elSubView === 'lessons' ? 'active' : ''}" onclick="HubApp.setElSubView('lessons')">全部 70 堂清單</button>
          <button class="${elSubView === 'interview' ? 'active' : ''}" onclick="HubApp.setElSubView('interview')">🎯 企業面試與弱點 (${(state.engineeringLab.weaknessCount || 0)})</button>
          <button class="${elSubView === 'projects' ? 'active' : ''}" onclick="HubApp.setElSubView('projects')">6 大作品集 (P01–P06)</button>
        </div>
        ${elSubView === 'lessons' ? `
          <div class="row" style="gap:8px">
            <select style="width:auto" onchange="HubApp.setElGroupFilter(this.value)">
              <option value="all" ${elGroupFilter === 'all' ? 'selected' : ''}>全部 11 領域</option>
              <option value="priority" ${elGroupFilter === 'priority' ? 'selected' : ''}>⭐ 高優先 22 堂</option>
              ${CAT.engineeringLab.groups.map((g, i) => `<option value="${i}" ${String(elGroupFilter) === String(i) ? 'selected' : ''}>${esc(g)}</option>`).join('')}
            </select>
            <select style="width:auto" onchange="HubApp.setElStatusFilter(this.value)">
              <option value="all" ${elStatusFilter === 'all' ? 'selected' : ''}>全部狀態</option>
              <option value="todo" ${elStatusFilter === 'todo' ? 'selected' : ''}>尚未完成</option>
              <option value="done" ${elStatusFilter === 'done' ? 'selected' : ''}>已理解/精熟</option>
              <option value="mastered" ${elStatusFilter === 'mastered' ? 'selected' : ''}>僅顯示已精熟</option>
            </select>
            <input type="search" style="width:200px" placeholder="搜尋 L16 / SI / Buck…" value="${esc(elSearch)}" oninput="HubApp.setElSearch(this.value)">
          </div>
        ` : ''}
      </div>

      ${elSubView === 'weeks' ? `
        <div class="grid grid-2">
          ${CAT.engineeringLab.weeks.map((w, idx) => {
            const ids = [...(w[1] || '').split(/\s+/), ...(w[2] || '').split(/\s+/)].filter(Boolean);
            const done = ids.filter(id => Number(mastery[id] || 0) >= 2).length;
            const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
            return `
              <div class="card">
                <div class="split" style="margin-bottom:8px">
                  <div>
                    <span class="pill accent">Week ${idx + 1}</span>
                    <h3 style="margin:5px 0 0">${esc(w[0])}</h3>
                  </div>
                  <b>${done} / ${ids.length} (${pct}%)</b>
                </div>
                <div class="track" style="margin-bottom:10px"><i style="width:${pct}%;background:#0d9488"></i></div>
                <div class="row" style="gap:6px;margin-bottom:10px">
                  ${ids.map(id => {
                    const l = CAT.engineeringLab.lessons.find(x => x.id === id);
                    const m = Number(mastery[id] || 0);
                    const cls = m === 3 ? 'ok' : m === 2 ? 'accent' : m === 1 ? 'warn' : '';
                    return `<button class="xs pill ${cls}" style="border:1px solid var(--line)" title="${esc(l ? l.title : id)}（點擊循環切換進度）" onclick="HubApp.cycleElMastery('${id}')">${id} ${m >= 2 ? '✓' : m === 1 ? '◐' : ''}</button>`;
                  }).join('')}
                </div>
                <div class="split">
                  <span class="muted small">點擊上方課號可快速切換精熟狀態</span>
                  <button class="xs" onclick="HubApp.scheduleCourseBlock('engineering-lab','W${idx + 1} ${esc(w[0]).replace(/'/g, "\\'")} (${ids.slice(0,2).join(' ')})',90)">＋ 排入時間表</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : elSubView === 'lessons' ? `
        <div class="stack" style="gap:8px">
          ${filteredLessons.map(l => {
            const m = Number(mastery[l.id] || 0);
            const isPrio = prioSet.has(l.id);
            return `
              <div class="lesson-row">
                <div class="lesson-id ${isPrio ? 'prio' : ''}" title="${isPrio ? '高優先單元' : ''}">${esc(l.id)}</div>
                <div>
                  <div style="font-weight:650">${esc(l.title)} <span class="muted small">· ${esc(l.en)}</span></div>
                  <div class="muted small">${esc(CAT.engineeringLab.groups[l.group] || '')}${l.keywords ? ` · ${esc(l.keywords)}` : ''}</div>
                </div>
                <div class="row" style="gap:6px">
                  <div class="mastery-seg">
                    ${MASTERY_LABELS.map((lbl, lv) => `
                      <button class="${m === lv ? `active m${lv}` : ''}" onclick="HubApp.setElMastery('${l.id}', ${lv})">${lbl}</button>
                    `).join('')}
                  </div>
                  <button class="xs" title="排入學習時間表" onclick="HubApp.scheduleCourseBlock('engineering-lab','${l.id} ${esc(l.title).replace(/'/g, "\\'")}',60)">＋ 排課</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : elSubView === 'interview' ? `
        <div class="grid grid-asymmetric">
          <div class="card">
            <div class="split" style="margin-bottom:10px">
              <div>
                <h3 style="margin:0">🎯 企業面試實戰包（同步自 Engineering Lab v2.2）</h3>
                <div class="muted small">包含聯發科、瑞昱、群聯、輝達、高通、台積電等專屬準備計畫與模擬測驗紀錄</div>
              </div>
              <a class="sm" href="${CAT.engineeringLab.appUrl}" target="_blank" rel="noopener" style="border:1px solid var(--line)">前往新增公司 ↗</a>
            </div>
            ${(state.engineeringLab.interviewPlans || []).length === 0
              ? `<div class="card-soft muted small">尚未同步到企業面試計畫。您可以在 Engineering Lab 建立目標公司與職缺（支援 AI 聯網面經研究），完成後按「↻ 同步進度」即可自動顯示於此，並可連動未來的「求職履歷平台」！</div>`
              : `<div class="stack" style="gap:10px">${state.engineeringLab.interviewPlans.map(p => {
                  const pct = p.totalItems ? Math.round((p.doneItems / p.totalItems) * 100) : 0;
                  return `
                    <div class="card-soft">
                      <div class="split" style="margin-bottom:5px">
                        <div>
                          <b>${esc(p.company)}</b> · <span class="muted small">${esc(p.role)}</span>
                          ${p.interviewDate ? `<span class="pill warn" style="margin-left:6px">面試日 ${esc(p.interviewDate)}</span>` : ''}
                        </div>
                        <b>${p.doneItems}/${p.totalItems} (${pct}%)</b>
                      </div>
                      <div class="track" style="margin-bottom:8px"><i style="width:${pct}%;background:#0d9488"></i></div>
                      <button class="xs" onclick="HubApp.scheduleCourseBlock('engineering-lab','${esc(p.company).replace(/'/g, "\\'")} 面試衝刺 (${esc(p.role).replace(/'/g, "\\'")})',90)">＋ 排入面試衝刺時段 (90m)</button>
                    </div>
                  `;
                }).join('')}</div>`
            }
            ${(state.engineeringLab.interviewLogs || []).length > 0 ? `
              <h4 style="margin:14px 0 8px">近期面試模擬考成績</h4>
              <div class="stack" style="gap:6px">
                ${state.engineeringLab.interviewLogs.slice(0, 5).map(l => `
                  <div class="card-soft split" style="padding:8px 11px">
                    <span class="small"><b>${esc(l.company || '綜合模擬')}</b> ${esc(l.role || '')} · ${esc((l.date || '').slice(0, 10))}</span>
                    <span class="pill ${l.pct >= 80 ? 'ok' : l.pct >= 60 ? 'warn' : 'danger'}">${l.score}/${l.total} (${l.pct}%)</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="card">
            <div class="split" style="margin-bottom:10px">
              <h3 style="margin:0">⚠️ 未解決弱點資料庫 (${(state.engineeringLab.unresolvedWeaknesses || []).length})</h3>
              <span class="pill accent">白板影片 70 堂就緒</span>
            </div>
            ${(state.engineeringLab.unresolvedWeaknesses || []).length === 0
              ? `<div class="card-soft muted small">目前沒有未解決弱點紀錄。於 Engineering Lab 進行章節測驗或企業模擬考時，答錯題目會自動進入弱點資料庫並同步至此提醒您排課補強！</div>`
              : `<div class="stack" style="gap:8px;max-height:420px;overflow-y:auto">${state.engineeringLab.unresolvedWeaknesses.map(w => `
                  <div class="card-soft split" style="padding:9px 11px">
                    <div style="min-width:0;flex:1">
                      <div class="row" style="gap:6px;margin-bottom:2px">
                        ${w.lessonId ? `<span class="pill accent">${esc(w.lessonId)}</span>` : ''}
                        <span class="pill danger">錯 ${w.wrongCount} 次</span>
                      </div>
                      <div class="small" style="font-weight:600">${esc(w.topic)}</div>
                    </div>
                    <button class="xs" onclick="HubApp.scheduleCourseBlock('engineering-lab','弱點補強：${esc(w.lessonId || w.topic).replace(/'/g, "\\'")}',45)">＋ 排課補強</button>
                  </div>
                `).join('')}</div>`
            }
          </div>
        </div>
      ` : `
        <div class="grid grid-2">
          ${CAT.engineeringLab.projects.map((p, idx) => {
            const pid = `P0${idx + 1}`;
            const done = Boolean(state.engineeringLab.projectsDone?.[pid]);
            return `
              <div class="card">
                <div class="split" style="margin-bottom:8px">
                  <h3 style="margin:0">${esc(p[0])}</h3>
                  <button class="sm ${done ? 'primary' : ''}" onclick="HubApp.toggleElProject('${pid}')">${done ? '✓ 已交付' : '標記完成'}</button>
                </div>
                <p class="muted small" style="margin:0 0 10px">${esc(p[1])}</p>
                <button class="xs" onclick="HubApp.scheduleCourseBlock('engineering-lab','實作專案：${esc(p[0]).replace(/'/g, "\\'")}',120)">＋ 排入週末實作 (2h)</button>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function renderToeicCourse() {
    const t = getToeicStats();
    const scores = (state.toeic.mockScores || []).slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    return `
      <div class="card" style="margin-bottom:16px;border-left:4px solid #4f46e5">
        <div class="split" style="flex-wrap:wrap">
          <div>
            <div class="row" style="gap:8px;margin-bottom:4px">
              <h2 style="margin:0">TOEIC 多益學習中心 · 600 → ${t.targetScore}+</h2>
              <span class="pill indigo">考試倒數 ${t.daysToExam} 天（${esc(t.examDate)}）</span>
              <span class="pill">同步源：${esc(t.syncSource)}</span>
            </div>
            <div class="muted small">
              今日新字 <b>${t.todayCompleted} / ${t.dailyTarget}</b> · 已學習 <b>${t.learnedCount} / ${t.totalVocab}</b> 字 · 精熟 ${t.masteredCount} · 弱點 ${t.weakCount} · 到期複習 ${t.dueCount}
            </div>
          </div>
          <div class="row">
            <a href="${CAT.toeicCenter.appUrl}" target="_blank" rel="noopener" style="padding:8px 14px;border-radius:10px;background:#4f46e5;color:#fff;font-weight:600;font-size:13.5px">開啟 TOEIC FSRS App ↗</a>
          </div>
        </div>

        <!-- Score Milestone Bar -->
        <div style="margin-top:14px">
          <div class="split small" style="margin-bottom:6px">
            <span>目前估計 / 最新模考：<b>${t.currentScore} 分</b></span>
            <span>目標分數：<b>${t.targetScore} 分</b>（長期 900）</span>
          </div>
          <div class="track lg"><i style="width:${Math.min(100, Math.round((t.currentScore / 990) * 100))}%;background:linear-gradient(90deg,#6366f1,#2dd4bf)"></i></div>
          <div class="grid grid-4" style="margin-top:10px;gap:8px">
            ${CAT.toeicCenter.milestones.map(m => `
              <div class="card-soft" style="padding:9px 11px;${t.currentScore >= m.score ? 'border-color:#4f46e5' : ''}">
                <div class="split"><b>${m.score} 分</b>${t.currentScore >= m.score ? '<span class="pill ok">達成</span>' : ''}</div>
                <div class="small" style="font-weight:600;margin-top:2px">${esc(m.label)}</div>
                <div class="muted" style="font-size:11.5px">${esc(m.desc)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="grid grid-asymmetric" style="margin-bottom:16px">
        <!-- Daily 20 Words Check-in & Quota -->
        <div class="card">
          <div class="split" style="margin-bottom:10px">
            <h3 style="margin:0">今日 TOEIC 任務打卡</h3>
            <span class="pill indigo">${t.dailyPct}%</span>
          </div>
          <div class="track lg" style="margin-bottom:12px"><i style="width:${t.dailyPct}%;background:#4f46e5"></i></div>
          <div class="row" style="margin-bottom:14px">
            <button class="sm" onclick="HubApp.bumpToeicToday(5)">＋ 5 個單字</button>
            <button class="sm" onclick="HubApp.bumpToeicToday(10)">＋ 10 個單字</button>
            <button class="sm primary" onclick="HubApp.bumpToeicToday(20)">✓ 完成今日 20 字</button>
            <button class="sm" onclick="HubApp.startFocus('toeic-center','TOEIC 每日單字與 FSRS 複習',25)">▶ 專注 25 分</button>
          </div>
          <div class="small" style="font-weight:650;margin-bottom:6px">每日 20 字黃金配額（來自 TOEIC Learning Center）</div>
          <div class="grid grid-2" style="gap:8px;margin-bottom:12px">
            ${CAT.toeicCenter.quota.map(q => `
              <div class="card-soft split" style="padding:8px 11px">
                <span class="small">${esc(q.label)}</span>
                <b>${q.count} 字</b>
              </div>
            `).join('')}
          </div>
          <div class="small" style="font-weight:650;margin-bottom:6px">10 大主題涵蓋範圍</div>
          <div class="row" style="gap:5px">
            ${CAT.toeicCenter.categories.map(c => `<span class="pill">${esc(c)}</span>`).join('')}
          </div>
        </div>

        <!-- Mock Score Tracker -->
        <div class="card">
          <div class="split" style="margin-bottom:10px">
            <h3 style="margin:0">TOEIC 模擬考分數追蹤</h3>
            <button class="sm primary" onclick="HubApp.openMockScoreModal()">＋ 記錄模考</button>
          </div>
          ${renderToeicScoreChart(scores)}
          <div class="stack" style="gap:6px;margin-top:10px;max-height:190px;overflow-y:auto">
            ${scores.slice().reverse().map(s => `
              <div class="card-soft split" style="padding:8px 11px">
                <div>
                  <b>${s.total} 分</b> <span class="muted small">（L ${s.listening} / R ${s.reading}）</span>
                  <div class="muted" style="font-size:11.5px">${esc(s.date)} · ${esc(s.note || '')}</div>
                </div>
                <button class="xs ghost" onclick="HubApp.deleteMockScore('${esc(s.id)}')">🗑</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 11-Chapter Personalized AI Grammar Coach (TOEIC v1.5.0) -->
      <div class="card" style="margin-bottom:16px">
        <div class="split" style="margin-bottom:10px;flex-wrap:wrap">
          <div>
            <div class="row" style="gap:8px">
              <h3 style="margin:0">🧠 個人化 11 章 AI 文法白板教練（TOEIC v1.5.0 同步）</h3>
              <span class="pill indigo">30 題診斷：${t.diagnosticCount || 0} / 30</span>
              ${t.grammarAccuracy !== null && t.grammarAccuracy !== undefined ? `<span class="pill ok">總正確率 ${t.grammarAccuracy}%</span>` : ''}
              ${(t.grammarDueCount || 0) > 0 ? `<span class="pill warn">到期複習 ${t.grammarDueCount} 章</span>` : ''}
              ${(t.grammarUnresolvedMistakes || 0) > 0 ? `<span class="pill danger">未解決錯題 ${t.grammarUnresolvedMistakes} 題</span>` : ''}
            </div>
            <div class="muted small" style="margin-top:4px">依您的歷史弱點劃分 Priority 1（名詞/詞性/十二時態）→ Priority 2 → Priority 3，自動同步 IndexedDB / Google Drive 真實作答正確率與 SRS 複習排程。</div>
          </div>
          <a class="sm" href="${CAT.toeicCenter.appUrl}" target="_blank" rel="noopener" style="border:1px solid var(--line)">前往 AI 文法白板 ↗</a>
        </div>
        <div class="grid grid-2" style="gap:10px">
          ${(CAT.toeicCenter.grammarChapters || []).map(ch => {
            const st = (state.toeic.grammarTopicStats || {})[ch.id];
            const acc = st && st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : null;
            const prioCls = ch.priority === 1 ? 'danger' : ch.priority === 2 ? 'warn' : 'indigo';
            return `
              <div class="card-soft">
                <div class="split" style="margin-bottom:4px">
                  <div class="row" style="gap:6px">
                    <span class="pill ${prioCls}">P${ch.priority} · Ch.${ch.ch}</span>
                    ${st?.due ? '<span class="pill warn">到期複習</span>' : ''}
                    ${st?.unresolved ? `<span class="pill danger">${st.unresolved} 錯題</span>` : ''}
                  </div>
                  <b>${acc !== null ? `${acc}% (${st.correct}/${st.attempts})` : '待診斷'}</b>
                </div>
                <div style="font-weight:650;font-size:14px">${esc(ch.titleZh)}</div>
                <div class="split small muted" style="margin-top:5px">
                  <span>${esc(ch.freq)} · ${esc(ch.note)}</span>
                  <button class="xs" onclick="HubApp.scheduleCourseBlock('toeic-center','TOEIC 文法 Ch.${ch.ch} ${esc(ch.titleZh).replace(/'/g, "\\'")}',30)">＋ 排入排程</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 6 TOEIC Tracks Roadmap -->
      <div class="card">
        <div class="split" style="margin-bottom:12px">
          <div>
            <h3 style="margin:0">TOEIC 6 大備考模組進度控制</h3>
            <div class="muted small">拖曳或點擊進度滑桿掌握各階段完成度，並可一鍵排入本週課表</div>
          </div>
          <b>平均 ${t.trackAvg}%</b>
        </div>
        <div class="grid grid-2">
          ${CAT.toeicCenter.tracks.map(tr => {
            const val = Number(state.toeic.tracks?.[tr.id] || 0);
            return `
              <div class="card-soft">
                <div class="split" style="margin-bottom:6px">
                  <div>
                    <span class="pill indigo">${esc(tr.id)} · ${esc(tr.phase)}</span>
                    <div style="font-weight:650;margin-top:4px">${esc(tr.title)}</div>
                  </div>
                  <b>${val}%</b>
                </div>
                <input type="range" min="0" max="100" step="5" value="${val}" style="width:100%;accent-color:#4f46e5" oninput="HubApp.setToeicTrack('${tr.id}', this.value)">
                <div class="split small muted" style="margin-top:4px">
                  <span>約 ${tr.targetWords} 字 / ${tr.estHours}h</span>
                  <button class="xs" onclick="HubApp.scheduleCourseBlock('toeic-center','${tr.id} ${esc(tr.title).replace(/'/g, "\\'")}',45)">＋ 排入時間表</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderToeicScoreChart(scores) {
    if (!scores || scores.length === 0) return '<div class="muted small">尚無模考紀錄</div>';
    const W = 360, H = 120, padX = 28, padY = 18;
    const minS = 400, maxS = 990;
    const pts = scores.map((s, i) => {
      const x = scores.length === 1 ? W / 2 : padX + (i / (scores.length - 1)) * (W - padX * 2);
      const y = padY + (1 - (Math.min(maxS, Math.max(minS, s.total)) - minS) / (maxS - minS)) * (H - padY * 2);
      return { x, y, s };
    });
    const goalY = padY + (1 - (state.toeic.targetScore - minS) / (maxS - minS)) * (H - padY * 2);
    const poly = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;background:var(--surface-2);border-radius:10px;border:1px solid var(--line)">
        <line x1="${padX}" y1="${goalY.toFixed(1)}" x2="${W - padX}" y2="${goalY.toFixed(1)}" stroke="#10b981" stroke-dasharray="4 4" stroke-width="1.2"/>
        <text x="${W - padX}" y="${Math.max(12, goalY - 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#10b981">目標 ${state.toeic.targetScore}</text>
        ${pts.length > 1 ? `<polyline points="${poly}" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${pts.map(p => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#4f46e5"/>
          <text x="${p.x.toFixed(1)}" y="${Math.max(12, p.y - 8).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor">${p.s.total}</text>
        `).join('')}
      </svg>
    `;
  }

  // =========================================================================
  // VIEW 5: Extensible Module Architecture (擴充模組中心)
  // =========================================================================
  function renderModules() {
    const extMods = state.modules || [];
    const sampleSpec = JSON.stringify({
      schema: 'felix-hub-module-v1',
      moduleId: 'job-hunt',
      updatedAt: new Date().toISOString(),
      progressPercent: 45,
      weeklyMinutes: 180,
      kpis: [
        { label: '已投遞', value: '12 家' },
        { label: '面試中', value: '3 家' },
        { label: 'Offer', value: '1 份' }
      ],
      items: [
        { id: 'JH01', group: '履歷', title: '完成中英文硬體研發履歷', done: true },
        { id: 'JH02', group: '投遞', title: '投遞 10 家目標 IC Design / 系統廠', done: false }
      ]
    }, null, 2);

    return `
      <div class="split" style="margin-bottom:14px;flex-wrap:wrap">
        <div>
          <h1>可擴充模組架構中心 (Expansion Hub)</h1>
          <div class="muted">採用標準化 <code>felix-hub-module-v1</code> 插件協議。未來開發「投遞履歷求職平台」、「運動健身進度控管平台」或任何新系統時，只要一鍵綁定即可納入時間排程與進度總覽！</div>
        </div>
        <div class="row">
          <button class="primary" onclick="HubApp.openModuleModal()">＋ 新增自訂擴充模組</button>
          <button onclick="HubApp.toggleSpecOpen()">${moduleSpecOpen ? '隱藏串接協議' : '📄 開發者串接規範'}</button>
        </div>
      </div>

      ${moduleSpecOpen ? `
        <div class="card" style="margin-bottom:18px">
          <div class="split" style="margin-bottom:8px">
            <h3 style="margin:0">標準子平台串接協議（felix-hub-module-v1）</h3>
            <span class="pill ok">Zero-Rewrite Plugin Spec</span>
          </div>
          <p class="muted small" style="margin:0 0 10px">
            未來我們設計任何獨立 Web/PWA 平台（如求職追蹤、健身控管、財務規劃）時，只要讓該平台把以下 JSON 存於同網域 <code>localStorage</code>、GitHub Private Gist 或 Google Apps Script，本總控平台即可自動偵測並同步 KPI、進度條與里程碑：
          </p>
          <pre class="spec-code">${esc(sampleSpec)}</pre>
        </div>
      ` : ''}

      <!-- Core Modules Read-only Summary -->
      <h2 style="margin-bottom:10px">核心內建學習模組（已同步導入）</h2>
      <div class="grid grid-3" style="margin-bottom:20px">
        ${Object.values(CORE_MODULE_META).map(m => `
          <div class="card mod-card" style="--mod-color:${m.color}">
            <div class="split">
              <div class="row">
                <div class="mod-icon">${m.icon}</div>
                <div>
                  <h3 style="margin:0">${esc(m.name)}</h3>
                  <div class="muted small">${esc(m.category)} · 核心模組</div>
                </div>
              </div>
              <span class="pill ok">已啟用</span>
            </div>
            <div class="split small muted">
              <span>每週目標：<b>${state.weeklyGoals[m.id] || m.weeklyGoalHours}h</b></span>
              ${m.appUrl ? `<a href="${m.appUrl}" target="_blank" rel="noopener">開啟原 App ↗</a>` : '<span>內建模組</span>'}
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Expansion & Custom Modules -->
      <div class="split" style="margin-bottom:10px">
        <h2 style="margin:0">預留擴充與自訂模組（求職、健身與未來新平台）</h2>
        <span class="muted small">可先在這裡啟用並管理里程碑，待獨立平台開發完成後填入網址與同步來源即可無縫接軌</span>
      </div>

      <div class="stack" style="gap:16px">
        ${extMods.map(mod => {
          const ms = getCustomModuleStats(mod);
          const isActive = mod.status === 'active';
          return `
            <div class="card mod-card ${isActive ? '' : 'planned'}" style="--mod-color:${esc(mod.color || '#d97706')}">
              <div class="split" style="flex-wrap:wrap">
                <div class="row">
                  <div class="mod-icon">${esc(mod.icon || '🧩')}</div>
                  <div>
                    <div class="row" style="gap:8px">
                      <h3 style="margin:0">${esc(mod.name)}</h3>
                      <span class="pill ${isActive ? 'ok' : 'warn'}">${isActive ? '已啟用並納入排程' : '預留插槽（待導入）'}</span>
                      <span class="pill">${esc(mod.category || '擴充')}</span>
                    </div>
                    <div class="muted small" style="margin-top:3px">${esc(mod.description || '')}</div>
                  </div>
                </div>
                <div class="row" style="gap:6px">
                  <button class="sm ${isActive ? '' : 'primary'}" onclick="HubApp.toggleModuleStatus('${esc(mod.id)}')">${isActive ? '切回預留' : '✓ 立即啟用'}</button>
                  <button class="sm" onclick="HubApp.openModuleModal('${esc(mod.id)}')">設定串接</button>
                  <button class="sm" onclick="HubApp.exportModuleManifest('${esc(mod.id)}')">匯出範本</button>
                  ${mod.id !== 'job-hunt' && mod.id !== 'fitness-tracker' ? `<button class="sm danger" onclick="HubApp.deleteModule('${esc(mod.id)}')">刪除</button>` : ''}
                </div>
              </div>

              <div class="grid grid-asymmetric" style="align-items:start">
                <div>
                  <div class="split small" style="margin-bottom:5px">
                    <span>里程碑完成度（${ms.doneCount} / ${ms.totalCount}）</span>
                    <b>${ms.pct}%</b>
                  </div>
                  <div class="track lg" style="margin-bottom:10px"><i style="width:${ms.pct}%;background:${esc(mod.color || '#d97706')}"></i></div>
                  <div class="stack" style="gap:6px">
                    ${(mod.items || []).map(item => `
                      <div class="card-soft split" style="padding:8px 11px">
                        <label class="row" style="cursor:pointer;gap:8px;flex:1">
                          <input type="checkbox" ${item.done ? 'checked' : ''} onchange="HubApp.toggleModuleItem('${esc(mod.id)}','${esc(item.id)}')" style="width:16px;height:16px;accent-color:${esc(mod.color || '#d97706')}">
                          <span style="${item.done ? 'text-decoration:line-through;opacity:.65' : ''}">
                            ${item.group ? `<span class="pill" style="font-size:11px;margin-right:4px">${esc(item.group)}</span>` : ''}
                            ${esc(item.title)}
                          </span>
                        </label>
                        <button class="xs ghost" onclick="HubApp.deleteModuleItem('${esc(mod.id)}','${esc(item.id)}')">✕</button>
                      </div>
                    `).join('')}
                  </div>
                  <div class="row" style="margin-top:8px">
                    <input id="new-item-${esc(mod.id)}" type="text" placeholder="新增此模組的追蹤項目 / 里程碑…" style="flex:1" onkeydown="if(event.key==='Enter')HubApp.addModuleItem('${esc(mod.id)}')">
                    <button class="sm" onclick="HubApp.addModuleItem('${esc(mod.id)}')">＋ 新增項目</button>
                  </div>
                </div>

                <div class="card-soft stack" style="gap:8px">
                  <div style="font-weight:700;font-size:13.5px">未來外部平台串接狀態</div>
                  <div class="small muted">每週目標時數：<b>${mod.weeklyGoalHours || 3} 小時</b></div>
                  <div class="small muted">同步模式：<code>${esc(mod.syncAdapter || 'manual')}</code></div>
                  <div class="small muted">外部平台網址：${mod.appUrl ? `<a href="${esc(mod.appUrl)}" target="_blank" rel="noopener">${esc(mod.appUrl)} ↗</a>` : '尚未綁定（開發完成後填入）'}</div>
                  <div class="small muted">資料源 Key / 檔名：<code>${esc(mod.syncConfig?.storageKey || mod.syncConfig?.gistFilename || mod.syncConfig?.endpointUrl || '尚未設定')}</code></div>
                  <div class="row" style="margin-top:4px">
                    ${isActive ? `<button class="xs primary" onclick="HubApp.scheduleCourseBlock('${esc(mod.id)}','${esc(mod.name).replace(/'/g, "\\'")} 進度推進',60)">＋ 排入時間表</button>` : ''}
                    ${isActive ? `<button class="xs" onclick="HubApp.startFocus('${esc(mod.id)}','${esc(mod.name).replace(/'/g, "\\'")}',25)">▶ 專注 25 分</button>` : ''}
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 6: Sync & Backup Center (跨平台與雲端同步)
  // =========================================================================
  function renderSync() {
    const cfg = SYNC.loadCfg();
    const elDetected = Boolean(localStorage.getItem(CAT.engineeringLab.storageKey));
    const toeicDriveDetected = Boolean(localStorage.getItem(CAT.toeicCenter.driveCfgKey));

    return `
      <div class="split" style="margin-bottom:14px;flex-wrap:wrap">
        <div>
          <h1>跨平台同步與備份中心</h1>
          <div class="muted">串聯 Engineering Lab、TOEIC Learning Center 與未來擴充模組，並以 GitHub Private Gist 在 MacBook、iPhone 與 Android 平板之間自動同步。</div>
        </div>
        <button class="primary" onclick="HubApp.syncAllSources()">↻ 立即執行全部同步</button>
      </div>

      <!-- Same-origin deployment tip -->
      <div class="card" style="margin-bottom:16px;border-left:4px solid var(--accent)">
        <h3 style="margin-bottom:4px">💡 同網域自動零設定同步（GitHub Pages）</h3>
        <p class="muted small" style="margin:0">
          你的 <b>Engineering Lab</b> 與 <b>TOEIC 學習中心</b> 都部署在 <code>https://felixfu100.github.io</code>。只要將本總控平台同樣部署至 <code>https://felixfu100.github.io/learning-hub/</code>，即可直接自動讀取同裝置上的硬體研發進度與 TOEIC IndexedDB 資料庫！跨裝置時則透過下方的 GitHub Gist 與 Google Drive Apps Script 雙向同步。
        </p>
      </div>

      <div class="grid grid-2" style="margin-bottom:18px">
        <!-- GitHub Gist Sync (Hub + Engineering Lab) -->
        <div class="card">
          <h3>☁️ GitHub Private Gist 雲端同步（總控中心 + 硬體研發）</h3>
          <p class="muted small" style="margin:0 0 12px">
            使用僅具 <code>gist</code> 最小權限的 GitHub Token（若已在 Engineering Lab 設定過，同網域會自動帶入），同步總控排程、書單筆記，並可拉取硬體研發 <code>engineering-lab-felix-sync.json</code>。
          </p>
          <div class="stack" style="gap:10px">
            <div class="field">
              <label>GitHub Personal Access Token（僅需 gist 權限）</label>
              <input id="sync-gh-token" type="password" value="${esc(cfg.githubToken)}" placeholder="ghp_xxxxxxxxxxxxxxxxxxxx">
            </div>
            <div class="form-grid">
              <div class="field">
                <label>總控中心 Gist ID（留空自動建立/搜尋）</label>
                <input id="sync-hub-gist" type="text" value="${esc(cfg.hubGistId)}" placeholder="自動偵測 learning-hub-felix-sync.json">
              </div>
              <div class="field">
                <label>Engineering Lab Gist ID（選填）</label>
                <input id="sync-el-gist" type="text" value="${esc(cfg.elGistId)}" placeholder="自動偵測 engineering-lab-felix-sync.json">
              </div>
            </div>
            <div class="split">
              <span class="muted small">同網域 Engineering Lab 偵測：<b>${elDetected ? '✓ 已偵測到' : '本機無快取'}</b></span>
              <div class="row">
                <button class="sm" onclick="HubApp.copyPairingLink()">🔗 複製跨裝置配對連結</button>
                <button class="sm primary" onclick="HubApp.saveSyncSettings()">儲存並立即同步</button>
              </div>
            </div>
          </div>
        </div>

        <!-- TOEIC Google Drive Sync -->
        <div class="card">
          <h3>🎧 TOEIC 學習中心同步設定（Google Drive Apps Script）</h3>
          <p class="muted small" style="margin:0 0 12px">
            貼上你在 TOEIC 學習中心設定的 Google Apps Script 網頁應用程式網址（讀取 <code>TOEIC Learning Center/toeic-learning-db.json</code>），即時同步單字 FSRS、到期複習與考試倒數。
          </p>
          <div class="stack" style="gap:10px">
            <div class="field">
              <label>Google Apps Script Web App URL</label>
              <input id="sync-toeic-url" type="url" value="${esc(cfg.toeicScriptUrl)}" placeholder="https://script.google.com/macros/s/.../exec">
            </div>
            <div class="field">
              <label>同步密鑰 SYNC_TOKEN（若有設定）</label>
              <input id="sync-toeic-token" type="password" value="${esc(cfg.toeicScriptToken)}" placeholder="無設定可留空">
            </div>
            <div class="split">
              <span class="muted small">同網域 TOEIC 設定偵測：<b>${toeicDriveDetected ? '✓ 已偵測到' : '尚未連線'}</b></span>
              <button class="sm primary" onclick="HubApp.saveSyncSettings()">儲存並拉取 TOEIC</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Direct JSON Import / Export -->
      <div class="grid grid-3">
        <div class="card">
          <h3>📦 總控平台完整備份</h3>
          <p class="muted small">匯出或還原你的排程、書單、書摘筆記、學習紀錄與擴充模組設定。</p>
          <div class="row">
            <button class="sm primary" onclick="HubApp.exportHubJson()">⬇ 匯出 Hub JSON</button>
            <label class="sm" style="border:1px solid var(--line);border-radius:8px;padding:5px 10px;cursor:pointer">
              ⬆ 匯入還原
              <input type="file" accept=".json" style="display:none" onchange="HubApp.importJsonFile(event,'hub')">
            </label>
          </div>
        </div>

        <div class="card">
          <h3>⚡ 匯入硬體研發備份 JSON</h3>
          <p class="muted small">直接選取從 Engineering Lab 匯出的 JSON 備份檔，立即更新 70 堂課進度與本週時數。</p>
          <label class="sm" style="display:inline-block;border:1px solid var(--line);border-radius:8px;padding:6px 12px;cursor:pointer">
            ⬆ 選取 Engineering Lab JSON
            <input type="file" accept=".json" style="display:none" onchange="HubApp.importJsonFile(event,'engineering-lab')">
          </label>
        </div>

        <div class="card">
          <h3>🎧 匯入 TOEIC 備份 JSON</h3>
          <p class="muted small">直接選取 <code>toeic-learning-db.json</code> 或 TOEIC 備份檔，立即更新單字、弱點與到期複習。</p>
          <label class="sm" style="display:inline-block;border:1px solid var(--line);border-radius:8px;padding:6px 12px;cursor:pointer">
            ⬆ 選取 TOEIC JSON
            <input type="file" accept=".json" style="display:none" onchange="HubApp.importJsonFile(event,'toeic')">
          </label>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // Modals (Book, Schedule, Timer, Quick Log, Mock Score, Module Wizard, Weekly Goals)
  // =========================================================================
  function openModal(html) {
    const backdrop = document.getElementById('app-modal');
    const box = document.getElementById('app-modal-box');
    if (!backdrop || !box) return;
    box.innerHTML = html;
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    const backdrop = document.getElementById('app-modal');
    if (backdrop) backdrop.classList.add('hidden');
  }

  function openTimerModal() {
    const activeMods = getActiveModules();
    openModal(`
      <div class="split" style="margin-bottom:14px">
        <h2 style="margin:0">⏱ 啟動專注學習計時器</h2>
        <button class="icon-btn" onclick="HubApp.closeModal()">✕</button>
      </div>
      <div class="stack">
        <div class="field">
          <label>選擇學習 / 進度模組</label>
          <select id="tm-mod">
            ${activeMods.map(m => `<option value="${esc(m.id)}" ${timer.moduleId === m.id ? 'selected' : ''}>${esc(m.icon)} ${esc(m.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>本次專注任務名稱</label>
          <input id="tm-title" type="text" value="${esc(timer.title)}" placeholder="例：L16 傳輸線模型推導 / TOEIC 20 字">
        </div>
        <div class="field">
          <label>專注時長（分鐘）</label>
          <div class="row">
            <button type="button" class="sm" onclick="document.getElementById('tm-min').value=25">番茄 25 分</button>
            <button type="button" class="sm" onclick="document.getElementById('tm-min').value=50">深度 50 分</button>
            <button type="button" class="sm" onclick="document.getElementById('tm-min').value=90">實戰 90 分</button>
            <input id="tm-min" type="number" min="1" max="240" value="25" style="width:92px">
          </div>
        </div>
        <div class="row" style="justify-content:flex-end;margin-top:8px">
          <button onclick="HubApp.closeModal()">取消</button>
          <button class="primary" onclick="HubApp.submitTimerModal()">▶ 開始專注</button>
        </div>
      </div>
    `);
  }

  function submitTimerModal() {
    const modId = document.getElementById('tm-mod')?.value || 'engineering-lab';
    const title = document.getElementById('tm-title')?.value.trim() || getModuleById(modId).name;
    const mins = Math.max(1, Number(document.getElementById('tm-min')?.value) || 25);
    startFocus(modId, title, mins);
  }

  function openQuickLogModal() {
    const activeMods = getActiveModules();
    openModal(`
      <div class="split" style="margin-bottom:14px">
        <h2 style="margin:0">＋ 手動補登學習 / 進度時間</h2>
        <button class="icon-btn" onclick="HubApp.closeModal()">✕</button>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>所屬模組</label>
          <select id="ql-mod">
            ${activeMods.map(m => `<option value="${esc(m.id)}">${esc(m.icon)} ${esc(m.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>日期</label>
          <input id="ql-date" type="date" value="${todayStr()}">
        </div>
        <div class="field">
          <label>投入分鐘數</label>
          <input id="ql-min" type="number" min="1" max="600" value="45">
        </div>
        <div class="field">
          <label>完成事項說明</label>
          <input id="ql-title" type="text" placeholder="例：精讀 High-Speed Digital Design 20 頁">
        </div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:16px">
        <button onclick="HubApp.closeModal()">取消</button>
        <button class="primary" onclick="HubApp.submitQuickLog()">儲存紀錄</button>
      </div>
    `);
  }

  function submitQuickLog() {
    const modId = document.getElementById('ql-mod')?.value || 'reading-studio';
    const date = document.getElementById('ql-date')?.value || todayStr();
    const mins = Math.max(1, Number(document.getElementById('ql-min')?.value) || 30);
    const title = document.getElementById('ql-title')?.value.trim() || getModuleById(modId).name;
    addStudyLog(modId, mins, title, date);
    saveState();
    closeModal();
    render();
    toast(`已新增 ${mins} 分鐘學習紀錄`);
  }

  function openBookModal(bookId = null) {
    const b = bookId ? (state.books || []).find(x => x.id === bookId) : null;
    const activeMods = getActiveModules();
    openModal(`
      <div class="split" style="margin-bottom:14px">
        <h2 style="margin:0">${b ? '編輯書籍 / 教材' : '＋ 新增書籍 / 閱讀教材'}</h2>
        <button class="icon-btn" onclick="HubApp.closeModal()">✕</button>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label>書名 / 教材名稱 *</label>
          <input id="bk-title" type="text" value="${esc(b?.title || '')}" placeholder="例：Signal and Power Integrity — Simplified">
        </div>
        <div class="field">
          <label>作者 / 來源</label>
          <input id="bk-author" type="text" value="${esc(b?.author || '')}" placeholder="例：Eric Bogatin">
        </div>
        <div class="field">
          <label>分類</label>
          <select id="bk-cat">
            ${['硬體與工程', '英文閱讀', '商業與職涯', '方法與成長', '論文與規格書', '健康與生活'].map(c =>
              `<option value="${c}" ${b?.category === c ? 'selected' : ''}>${c}</option>`
            ).join('')}
          </select>
        </div>
        <div class="field">
          <label>已讀進度</label>
          <input id="bk-cur" type="number" min="0" value="${b?.current ?? 0}">
        </div>
        <div class="field">
          <label>總頁數 / 總章節 *</label>
          <input id="bk-tot" type="number" min="1" value="${b?.total ?? 300}">
        </div>
        <div class="field">
          <label>計量單位</label>
          <select id="bk-unit">
            ${['頁', '章', '篇', '堂'].map(u => `<option value="${u}" ${(b?.unit || '頁') === u ? 'selected' : ''}>${u}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>閱讀狀態</label>
          <select id="bk-status">
            <option value="reading" ${(b?.status || 'reading') === 'reading' ? 'selected' : ''}>閱讀中</option>
            <option value="queued" ${b?.status === 'queued' ? 'selected' : ''}>想讀清單</option>
            <option value="finished" ${b?.status === 'finished' ? 'selected' : ''}>已讀完</option>
            <option value="paused" ${b?.status === 'paused' ? 'selected' : ''}>暫停中</option>
          </select>
        </div>
        <div class="field">
          <label>目標完讀日期</label>
          <input id="bk-date" type="date" value="${esc(b?.targetDate || '')}">
        </div>
        <div class="field">
          <label>關聯學習模組</label>
          <select id="bk-mod">
            ${activeMods.map(m => `<option value="${esc(m.id)}" ${(b?.linkedModule || 'reading-studio') === m.id ? 'selected' : ''}>${esc(m.icon)} ${esc(m.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="split" style="margin-top:16px">
        ${b ? `<button class="danger sm" onclick="HubApp.deleteBook('${esc(b.id)}')">刪除書籍</button>` : '<span></span>'}
        <div class="row">
          <button onclick="HubApp.closeModal()">取消</button>
          <button class="primary" onclick="HubApp.submitBookModal('${esc(b?.id || '')}')">儲存</button>
        </div>
      </div>
    `);
  }

  function submitBookModal(editId) {
    const title = document.getElementById('bk-title')?.value.trim();
    if (!title) return toast('請輸入書名');
    const total = Math.max(1, Number(document.getElementById('bk-tot')?.value) || 100);
    const current = Math.min(total, Math.max(0, Number(document.getElementById('bk-cur')?.value) || 0));
    let status = document.getElementById('bk-status')?.value || 'reading';
    if (current >= total) status = 'finished';

    const nowIso = new Date().toISOString();
    if (editId) {
      const idx = state.books.findIndex(x => x.id === editId);
      if (idx >= 0) {
        state.books[idx] = {
          ...state.books[idx],
          title,
          author: document.getElementById('bk-author')?.value.trim() || '',
          category: document.getElementById('bk-cat')?.value || '硬體與工程',
          current, total,
          unit: document.getElementById('bk-unit')?.value || '頁',
          status,
          targetDate: document.getElementById('bk-date')?.value || '',
          linkedModule: document.getElementById('bk-mod')?.value || 'reading-studio',
          updatedAt: nowIso
        };
      }
    } else {
      state.books.unshift({
        id: uid('book'),
        title,
        author: document.getElementById('bk-author')?.value.trim() || '',
        category: document.getElementById('bk-cat')?.value || '硬體與工程',
        current, total,
        unit: document.getElementById('bk-unit')?.value || '頁',
        status,
        targetDate: document.getElementById('bk-date')?.value || '',
        linkedModule: document.getElementById('bk-mod')?.value || 'reading-studio',
        notes: [],
        createdAt: nowIso,
        updatedAt: nowIso
      });
    }
    saveState();
    closeModal();
    render();
    toast(editId ? '已更新書籍進度' : '已新增至閱讀書房');
  }

  function openScheduleModal(slotId = null, prefill = null) {
    const s = slotId ? (state.schedule || []).find(x => x.id === slotId) : prefill;
    const activeMods = getActiveModules();
    const selDays = new Set(s?.days || [selectedDay]);
    openModal(`
      <div class="split" style="margin-bottom:14px">
        <h2 style="margin:0">${slotId ? '編輯排程時段' : '＋ 新增學習排程時段'}</h2>
        <button class="icon-btn" onclick="HubApp.closeModal()">✕</button>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label>任務標題 *</label>
          <input id="sc-title" type="text" value="${esc(s?.title || '')}" placeholder="例：晚間硬體研發 SI 傳輸線推導">
        </div>
        <div class="field">
          <label>所屬模組</label>
          <select id="sc-mod">
            ${activeMods.map(m => `<option value="${esc(m.id)}" ${(s?.moduleId || 'engineering-lab') === m.id ? 'selected' : ''}>${esc(m.icon)} ${esc(m.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>預計時長（分鐘）</label>
          <input id="sc-dur" type="number" min="5" max="360" value="${s?.durationMin ?? 60}">
        </div>
        <div class="field">
          <label>開始時間</label>
          <input id="sc-start" type="time" value="${esc(s?.start || '20:30')}">
        </div>
        <div class="field">
          <label>結束時間</label>
          <input id="sc-end" type="time" value="${esc(s?.end || '21:30')}">
        </div>
        <div class="field full">
          <label>重複星期（可多選）</label>
          <div class="row" style="gap:6px">
            ${DAY_ORDER.map(d => `
              <label class="pill" style="cursor:pointer;padding:6px 10px">
                <input type="checkbox" class="sc-day-cb" value="${d}" ${selDays.has(d) ? 'checked' : ''} style="width:14px;height:14px;margin:0">
                <span>${DAYS_ZH[d]}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <div class="field full">
          <label>備註 / 執行細節</label>
          <input id="sc-note" type="text" value="${esc(s?.note || '')}" placeholder="例：先做 SRS 到期複習再看新課">
        </div>
      </div>
      <div class="split" style="margin-top:16px">
        ${slotId ? `<button class="danger sm" onclick="HubApp.deleteScheduleSlot('${esc(slotId)}')">刪除時段</button>` : '<span></span>'}
        <div class="row">
          <button onclick="HubApp.closeModal()">取消</button>
          <button class="primary" onclick="HubApp.submitScheduleModal('${esc(slotId || '')}')">儲存排程</button>
        </div>
      </div>
    `);
  }

  function submitScheduleModal(editId) {
    const title = document.getElementById('sc-title')?.value.trim();
    if (!title) return toast('請輸入排程標題');
    const days = Array.from(document.querySelectorAll('.sc-day-cb:checked')).map(el => Number(el.value));
    if (days.length === 0) return toast('請至少選擇一天');
    const start = document.getElementById('sc-start')?.value || '20:00';
    const end = document.getElementById('sc-end')?.value || '21:00';
    const durationMin = Math.max(5, Number(document.getElementById('sc-dur')?.value) || 60);
    const moduleId = document.getElementById('sc-mod')?.value || 'engineering-lab';
    const note = document.getElementById('sc-note')?.value.trim() || '';
    const nowIso = new Date().toISOString();

    if (editId) {
      const idx = state.schedule.findIndex(x => x.id === editId);
      if (idx >= 0) {
        state.schedule[idx] = { ...state.schedule[idx], title, days, start, end, durationMin, moduleId, note, updatedAt: nowIso };
      }
    } else {
      state.schedule.push({ id: uid('sch'), title, days, start, end, durationMin, moduleId, note, updatedAt: nowIso });
    }
    saveState();
    closeModal();
    render();
    toast('學習排程已儲存');
  }

  function openWeeklyGoalsModal() {
    const activeMods = getActiveModules();
    openModal(`
      <div class="split" style="margin-bottom:14px">
        <h2 style="margin:0">調整各模組每週目標時數</h2>
        <button class="icon-btn" onclick="HubApp.closeModal()">✕</button>
      </div>
      <div class="stack">
        ${activeMods.map(m => `
          <div class="split">
            <span>${esc(m.icon)} <b>${esc(m.name)}</b></span>
            <div class="row" style="gap:6px">
              <input type="number" step="0.5" min="0.5" max="40" class="wg-inp" data-mod="${esc(m.id)}" value="${m.weeklyGoalHours || 3}" style="width:90px">
              <span class="muted small">小時/週</span>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:16px">
        <button onclick="HubApp.closeModal()">取消</button>
        <button class="primary" onclick="HubApp.submitWeeklyGoals()">儲存目標</button>
      </div>
    `);
  }

  function submitWeeklyGoals() {
    document.querySelectorAll('.wg-inp').forEach(inp => {
      const id = inp.getAttribute('data-mod');
      const val = Math.max(0.5, Number(inp.value) || 2);
      if (CORE_MODULE_META[id]) {
        state.weeklyGoals[id] = val;
      } else {
        const mod = (state.modules || []).find(m => m.id === id);
        if (mod) { mod.weeklyGoalHours = val; mod.updatedAt = new Date().toISOString(); }
      }
    });
    saveState();
    closeModal();
    render();
    toast('已更新每週學習目標');
  }

  function openMockScoreModal() {
    openModal(`
      <div class="split" style="margin-bottom:14px">
        <h2 style="margin:0">＋ 記錄 TOEIC 模擬考分數</h2>
        <button class="icon-btn" onclick="HubApp.closeModal()">✕</button>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>測驗日期</label>
          <input id="ms-date" type="date" value="${todayStr()}">
        </div>
        <div class="field">
          <label>聽力分數 (5–495)</label>
          <input id="ms-l" type="number" min="5" max="495" step="5" value="380">
        </div>
        <div class="field">
          <label>閱讀分數 (5–495)</label>
          <input id="ms-r" type="number" min="5" max="495" step="5" value="340">
        </div>
        <div class="field">
          <label>備註 / 試題來源</label>
          <input id="ms-note" type="text" placeholder="例：國際學村黃綠本 Test 1">
        </div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:16px">
        <button onclick="HubApp.closeModal()">取消</button>
        <button class="primary" onclick="HubApp.submitMockScore()">儲存成績</button>
      </div>
    `);
  }

  function submitMockScore() {
    const date = document.getElementById('ms-date')?.value || todayStr();
    const listening = Math.min(495, Math.max(5, Number(document.getElementById('ms-l')?.value) || 300));
    const reading = Math.min(495, Math.max(5, Number(document.getElementById('ms-r')?.value) || 300));
    const note = document.getElementById('ms-note')?.value.trim() || '';
    state.toeic.mockScores = state.toeic.mockScores || [];
    state.toeic.mockScores.push({
      id: uid('ms'),
      date,
      listening,
      reading,
      total: listening + reading,
      note,
      updatedAt: new Date().toISOString()
    });
    saveState();
    closeModal();
    render();
    toast(`已記錄模考總分 ${listening + reading} 分`);
  }

  function openModuleModal(modId = null) {
    const m = modId ? (state.modules || []).find(x => x.id === modId) : null;
    openModal(`
      <div class="split" style="margin-bottom:14px">
        <h2 style="margin:0">${m ? '設定擴充模組與串接來源' : '＋ 新增自訂擴充模組'}</h2>
        <button class="icon-btn" onclick="HubApp.closeModal()">✕</button>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>模組名稱 *</label>
          <input id="md-name" type="text" value="${esc(m?.name || '')}" placeholder="例：求職履歷進度平台">
        </div>
        <div class="field">
          <label>簡稱（顯示於圖表/標籤）</label>
          <input id="md-short" type="text" value="${esc(m?.shortName || '')}" placeholder="例：求職進度">
        </div>
        <div class="field">
          <label>圖示 Emoji</label>
          <input id="md-ico" type="text" value="${esc(m?.icon || '🚀')}">
        </div>
        <div class="field">
          <label>主題識別色</label>
          <input id="md-color" type="color" value="${esc(m?.color || '#d97706')}" style="height:40px;padding:4px">
        </div>
        <div class="field">
          <label>分類</label>
          <input id="md-cat" type="text" value="${esc(m?.category || '個人專案')}" placeholder="職涯 / 健身 / 理財">
        </div>
        <div class="field">
          <label>每週目標時數</label>
          <input id="md-hrs" type="number" step="0.5" min="0.5" value="${m?.weeklyGoalHours ?? 3}">
        </div>
        <div class="field full">
          <label>平台描述</label>
          <input id="md-desc" type="text" value="${esc(m?.description || '')}" placeholder="追蹤這個領域的核心目標與進度…">
        </div>
        <div class="field full">
          <label>外部平台網址（選填，待未來獨立平台開發好後填入）</label>
          <input id="md-url" type="url" value="${esc(m?.appUrl || '')}" placeholder="https://felixfu100.github.io/job-hunt/">
        </div>
        <div class="field">
          <label>資料同步方式 (Sync Adapter)</label>
          <select id="md-adapter">
            <option value="manual" ${(m?.syncAdapter || 'manual') === 'manual' ? 'selected' : ''}>manual（於本平台直接管理里程碑）</option>
            <option value="same-origin-ls" ${m?.syncAdapter === 'same-origin-ls' ? 'selected' : ''}>same-origin-ls（讀取同網域 localStorage）</option>
            <option value="github-gist" ${m?.syncAdapter === 'github-gist' ? 'selected' : ''}>github-gist（讀取私有 Gist 檔案）</option>
            <option value="apps-script" ${m?.syncAdapter === 'apps-script' ? 'selected' : ''}>apps-script（讀取 Google Drive API）</option>
            <option value="json-url" ${m?.syncAdapter === 'json-url' ? 'selected' : ''}>json-url（讀取遠端 JSON 端點）</option>
          </select>
        </div>
        <div class="field">
          <label>模組狀態</label>
          <select id="md-status">
            <option value="active" ${(m?.status || 'active') === 'active' ? 'selected' : ''}>已啟用（顯示於儀表板與排程）</option>
            <option value="planned" ${m?.status === 'planned' ? 'selected' : ''}>預留插槽（待導入）</option>
          </select>
        </div>
        <div class="field full">
          <label>同步設定值（localStorage Key / Gist 檔名 / API 網址）</label>
          <input id="md-sync-val" type="text" value="${esc(m?.syncConfig?.endpointUrl || m?.syncConfig?.gistFilename || m?.syncConfig?.storageKey || '')}" placeholder="例：felix-job-hunt-v1 或 job-hunt-felix-sync.json">
        </div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:16px">
        <button onclick="HubApp.closeModal()">取消</button>
        <button class="primary" onclick="HubApp.submitModuleModal('${esc(m?.id || '')}')">儲存模組</button>
      </div>
    `);
  }

  function submitModuleModal(editId) {
    const name = document.getElementById('md-name')?.value.trim();
    if (!name) return toast('請輸入模組名稱');
    const adapter = document.getElementById('md-adapter')?.value || 'manual';
    const syncVal = document.getElementById('md-sync-val')?.value.trim() || '';
    const syncConfig = {
      storageKey: adapter === 'same-origin-ls' ? syncVal : '',
      gistFilename: adapter === 'github-gist' ? syncVal : '',
      endpointUrl: (adapter === 'apps-script' || adapter === 'json-url') ? syncVal : ''
    };
    const payload = {
      name,
      shortName: document.getElementById('md-short')?.value.trim() || name.slice(0, 6),
      icon: document.getElementById('md-ico')?.value.trim() || '🚀',
      color: document.getElementById('md-color')?.value || '#d97706',
      category: document.getElementById('md-cat')?.value.trim() || '擴充模組',
      weeklyGoalHours: Math.max(0.5, Number(document.getElementById('md-hrs')?.value) || 3),
      description: document.getElementById('md-desc')?.value.trim() || '',
      appUrl: document.getElementById('md-url')?.value.trim() || '',
      syncAdapter: adapter,
      syncConfig,
      status: document.getElementById('md-status')?.value || 'active',
      updatedAt: new Date().toISOString()
    };

    if (editId) {
      const idx = state.modules.findIndex(x => x.id === editId);
      if (idx >= 0) state.modules[idx] = { ...state.modules[idx], ...payload };
    } else {
      state.modules.push({
        id: uid('mod'),
        ...payload,
        items: [{ id: uid('mi'), group: '啟動', title: `建立 ${name} 第一階段核心目標`, done: false }]
      });
    }
    saveState();
    closeModal();
    render();
    toast(editId ? '模組設定已更新' : `已新增擴充模組「${name}」`);
  }

  // =========================================================================
  // Command Palette (⌘K)
  // =========================================================================
  function openCmdPalette() {
    const modal = document.getElementById('cmd-modal');
    const inp = document.getElementById('cmd-input');
    if (!modal || !inp) return;
    modal.classList.remove('hidden');
    inp.value = '';
    renderCmdResults('');
    setTimeout(() => inp.focus(), 30);
  }

  function closeCmdPalette() {
    document.getElementById('cmd-modal')?.classList.add('hidden');
  }

  function renderCmdResults(query) {
    const box = document.getElementById('cmd-results');
    if (!box) return;
    const q = (query || '').trim().toLowerCase();
    const hits = [];

    for (const nav of NAV_ITEMS) {
      if (!q || nav.label.toLowerCase().includes(q)) {
        hits.push({ tag: '頁面', title: `${nav.ico} ${nav.label}`, sub: '快速切換導覽', fn: `HubApp.closeCmdPalette();HubApp.go('${nav.id}')` });
      }
    }
    for (const b of (state.books || [])) {
      if (!q || b.title.toLowerCase().includes(q) || (b.author || '').toLowerCase().includes(q)) {
        hits.push({ tag: '書房', title: `📖 ${b.title}`, sub: `${b.current}/${b.total} ${b.unit}`, fn: `HubApp.closeCmdPalette();HubApp.go('reading');HubApp.selectBook('${esc(b.id)}')` });
      }
    }
    for (const l of CAT.engineeringLab.lessons) {
      if (q && (l.id.toLowerCase().includes(q) || l.title.toLowerCase().includes(q) || (l.en || '').toLowerCase().includes(q))) {
        hits.push({ tag: '硬體研發', title: `⚡ ${l.id} ${l.title}`, sub: l.en, fn: `HubApp.closeCmdPalette();HubApp.openElLesson('${l.id}')` });
      }
    }
    for (const m of (state.modules || [])) {
      if (!q || m.name.toLowerCase().includes(q)) {
        hits.push({ tag: '擴充模組', title: `${m.icon} ${m.name}`, sub: m.status === 'active' ? '已啟用' : '預留插槽', fn: `HubApp.closeCmdPalette();HubApp.go('modules')` });
      }
    }

    box.innerHTML = hits.slice(0, 18).map(h => `
      <button class="cmd-item" onclick="${h.fn}">
        <div>
          <div style="font-weight:650">${esc(h.title)}</div>
          <div class="muted small">${esc(h.sub)}</div>
        </div>
        <span class="pill">${esc(h.tag)}</span>
      </button>
    `).join('') || '<div class="muted small" style="padding:12px">找不到符合項目</div>';
  }

  // =========================================================================
  // Actions & Export Utilities
  // =========================================================================
  function toggleSlotDone(dateStr, slotId) {
    state.completions[dateStr] = state.completions[dateStr] || {};
    const next = !state.completions[dateStr][slotId];
    state.completions[dateStr][slotId] = next;
    const slot = state.schedule.find(s => s.id === slotId);
    if (next && slot) {
      addStudyLog(slot.moduleId, slot.durationMin || 30, slot.title, dateStr);
      toast(`已完成「${slot.title}」（+${slot.durationMin || 30} 分鐘）`);
    }
    saveState();
    render();
  }

  function applySchedulePreset(preset) {
    state.schedule = defaultScheduleTemplate(preset);
    saveState();
    render();
    toast('已套用新的每週排程範本');
  }

  function deleteScheduleSlot(slotId) {
    state.schedule = state.schedule.filter(s => s.id !== slotId);
    saveState();
    closeModal();
    render();
    toast('已刪除排程時段');
  }

  function scheduleCourseBlock(moduleId, title, durationMin = 60) {
    openScheduleModal(null, {
      moduleId,
      title,
      durationMin,
      start: '20:30',
      end: durationMin >= 120 ? '22:30' : '21:30',
      days: [selectedDay],
      note: '從課程中心直接排入'
    });
  }

  function exportICS() {
    const icsDayMap = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const baseDate = todayStr().replace(/-/g, '');
    const rCfg = REM ? REM.loadCfg() : { leadMinutes: 5 };
    const leadMin = Number(rCfg.leadMinutes) > 0 ? Number(rCfg.leadMinutes) : 5;

    const events = (state.schedule || []).map(s => {
      const mod = getModuleById(s.moduleId);
      const byDay = (s.days || [1]).map(d => icsDayMap[d]).join(',');
      const st = (s.start || '20:00').replace(':', '') + '00';
      const en = (s.end || '21:00').replace(':', '') + '00';
      return [
        'BEGIN:VEVENT',
        `UID:${s.id}@felix-learning-hub`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;TZID=Asia/Taipei:${baseDate}T${st}`,
        `DTEND;TZID=Asia/Taipei:${baseDate}T${en}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
        `SUMMARY:[${mod.shortName}] ${s.title}`,
        `DESCRIPTION:${(s.note || '點擊開啟 Felix Learning OS 開始專注').replace(/\n/g, '\\n')}`,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `TRIGGER:-PT${leadMin}M`,
        `DESCRIPTION:⏰ ${leadMin} 分鐘後開始下一個項目：[${mod.shortName}] ${s.title}`,
        'END:VALARM',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:PT0M',
        `DESCRIPTION:▶ 時間到！立即開始：[${mod.shortName}] ${s.title}`,
        'END:VALARM',
        'END:VEVENT'
      ].join('\r\n');
    }).join('\r\n');

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Felix Learning OS//Progress Hub//ZH',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:Felix 學習時間排程提醒',
      'X-WR-TIMEZONE:Asia/Taipei',
      'BEGIN:VTIMEZONE',
      'TZID:Asia/Taipei',
      'BEGIN:STANDARD',
      'DTSTART:19700101T000000',
      'TZOFFSETFROM:+0800',
      'TZOFFSETTO:+0800',
      'TZNAME:CST',
      'END:STANDARD',
      'END:VTIMEZONE',
      events,
      'END:VCALENDAR'
    ].join('\r\n');

    downloadText(`felix-learning-schedule-${todayStr()}.ics`, ics, 'text/calendar;charset=utf-8');
    toast(`已匯出含雙鬧鐘（前 ${leadMin} 分＋準點）的 .ics 行事曆檔！`);
  }

  function bumpBookProgress(bookId, delta) {
    const b = state.books.find(x => x.id === bookId);
    if (!b) return;
    b.current = Math.min(b.total, Math.max(0, (Number(b.current) || 0) + delta));
    if (b.current >= b.total) b.status = 'finished';
    else if (b.status === 'queued') b.status = 'reading';
    b.updatedAt = new Date().toISOString();
    addStudyLog(b.linkedModule || 'reading-studio', delta >= 20 ? 30 : 15, `閱讀：${b.title} (+${delta}${b.unit || '頁'})`);
    saveState();
    render();
    toast(`${b.title} 進度更新為 ${b.current}/${b.total} ${b.unit || '頁'}`);
  }

  function deleteBook(bookId) {
    state.books = state.books.filter(x => x.id !== bookId);
    if (selectedBookId === bookId) selectedBookId = null;
    saveState();
    closeModal();
    render();
    toast('已移除書籍');
  }

  function addBookNote(bookId) {
    const b = state.books.find(x => x.id === bookId);
    if (!b) return;
    const text = document.getElementById('note-text')?.value.trim();
    if (!text) return toast('請輸入書摘或心得內容');
    const pageStr = document.getElementById('note-page')?.value.trim() || '';
    const tag = document.getElementById('note-tag')?.value || '核心觀念';
    b.notes = b.notes || [];
    b.notes.push({ id: uid('note'), date: todayStr(), page: pageStr, tag, text, updatedAt: new Date().toISOString() });
    b.updatedAt = new Date().toISOString();
    saveState();
    render();
    toast('已儲存書摘筆記');
  }

  function deleteBookNote(bookId, noteId) {
    const b = state.books.find(x => x.id === bookId);
    if (!b) return;
    b.notes = (b.notes || []).filter(n => n.id !== noteId);
    b.updatedAt = new Date().toISOString();
    saveState();
    render();
  }

  function exportBookNotesMd(bookId) {
    const b = state.books.find(x => x.id === bookId);
    if (!b) return;
    const lines = [
      `# ${b.title}`,
      `- 作者：${b.author || '—'}`,
      `- 分類：${b.category || '—'}`,
      `- 進度：${b.current} / ${b.total} ${b.unit || '頁'}`,
      '',
      '## 書摘與行動清單',
      ...(b.notes || []).map(n => `### [${n.tag || '筆記'}] ${n.page ? `${n.page} · ` : ''}${n.date}\n${n.text}\n`)
    ];
    downloadText(`${b.title.replace(/[^\w\u4e00-\u9fa5-]+/g, '_')}_notes.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
    toast('已匯出 Markdown 讀書筆記');
  }

  function setElMastery(lessonId, lv) {
    state.engineeringLab.mastery = state.engineeringLab.mastery || {};
    if (lv > 0) state.engineeringLab.mastery[lessonId] = lv;
    else delete state.engineeringLab.mastery[lessonId];
    const wroteBack = CONN.writeBackEngineeringLabSameOrigin(lessonId, lv);
    saveState();
    render();
    toast(`${lessonId} → ${MASTERY_LABELS[lv]}${wroteBack ? '（已同步回寫硬體研發中心）' : ''}`);
  }

  function cycleElMastery(lessonId) {
    const cur = Number(state.engineeringLab.mastery?.[lessonId] || 0);
    setElMastery(lessonId, (cur + 1) % 4);
  }

  function toggleElProject(pid) {
    state.engineeringLab.projectsDone = state.engineeringLab.projectsDone || {};
    state.engineeringLab.projectsDone[pid] = !state.engineeringLab.projectsDone[pid];
    saveState();
    render();
  }

  function bumpToeicToday(delta) {
    state.toeic.todayDate = todayStr();
    state.toeic.todayCompleted = Math.min(state.toeic.dailyTarget * 2, (Number(state.toeic.todayCompleted) || 0) + delta);
    state.toeic.learnedCount = Math.min(state.toeic.totalVocab, (Number(state.toeic.learnedCount) || 0) + delta);
    addStudyLog('toeic-center', delta >= 20 ? 25 : 10, `TOEIC 單字打卡 (+${delta} 字)`);
    saveState();
    render();
    toast(`TOEIC 今日已完成 ${state.toeic.todayCompleted} / ${state.toeic.dailyTarget} 字`);
  }

  function setToeicTrack(trackId, val) {
    state.toeic.tracks = state.toeic.tracks || {};
    state.toeic.tracks[trackId] = Number(val);
    saveState();
    render();
  }

  function deleteMockScore(id) {
    state.toeic.mockScores = (state.toeic.mockScores || []).filter(m => m.id !== id);
    saveState();
    render();
  }

  function toggleModuleStatus(modId) {
    const mod = state.modules.find(m => m.id === modId);
    if (!mod) return;
    mod.status = mod.status === 'active' ? 'planned' : 'active';
    mod.updatedAt = new Date().toISOString();
    saveState();
    render();
    toast(mod.status === 'active' ? `已啟用「${mod.name}」，現在可納入排程與儀表板！` : `已將「${mod.name}」切回預留插槽`);
  }

  function toggleModuleItem(modId, itemId) {
    const mod = state.modules.find(m => m.id === modId);
    if (!mod) return;
    const item = (mod.items || []).find(i => i.id === itemId);
    if (!item) return;
    item.done = !item.done;
    mod.updatedAt = new Date().toISOString();
    saveState();
    render();
  }

  function addModuleItem(modId) {
    const mod = state.modules.find(m => m.id === modId);
    const inp = document.getElementById(`new-item-${modId}`);
    if (!mod || !inp) return;
    const title = inp.value.trim();
    if (!title) return;
    mod.items = mod.items || [];
    mod.items.push({ id: uid('mi'), group: '目標', title, done: false });
    mod.updatedAt = new Date().toISOString();
    saveState();
    render();
  }

  function deleteModuleItem(modId, itemId) {
    const mod = state.modules.find(m => m.id === modId);
    if (!mod) return;
    mod.items = (mod.items || []).filter(i => i.id !== itemId);
    mod.updatedAt = new Date().toISOString();
    saveState();
    render();
  }

  function deleteModule(modId) {
    state.modules = state.modules.filter(m => m.id !== modId);
    saveState();
    render();
    toast('已刪除自訂模組');
  }

  function exportModuleManifest(modId) {
    const mod = state.modules.find(m => m.id === modId);
    if (!mod) return;
    const manifest = {
      schema: 'felix-hub-module-v1',
      moduleId: mod.id,
      name: mod.name,
      updatedAt: new Date().toISOString(),
      progressPercent: getCustomModuleStats(mod).pct,
      weeklyMinutes: getWeekMinutesByModule()[mod.id] || 0,
      items: mod.items || []
    };
    downloadText(`${mod.id}-hub-manifest.json`, JSON.stringify(manifest, null, 2), 'application/json');
    toast(`已匯出 ${mod.name} 標準串接 JSON`);
  }

  async function saveSyncSettings() {
    const cfg = SYNC.loadCfg();
    cfg.githubToken = document.getElementById('sync-gh-token')?.value.trim() ?? cfg.githubToken;
    cfg.hubGistId = document.getElementById('sync-hub-gist')?.value.trim() ?? cfg.hubGistId;
    cfg.elGistId = document.getElementById('sync-el-gist')?.value.trim() ?? cfg.elGistId;
    cfg.toeicScriptUrl = document.getElementById('sync-toeic-url')?.value.trim() ?? cfg.toeicScriptUrl;
    cfg.toeicScriptToken = document.getElementById('sync-toeic-token')?.value.trim() ?? cfg.toeicScriptToken;
    SYNC.saveCfg(cfg);
    await syncAllSources({ silent: false });
  }

  function copyPairingLink() {
    const cfg = SYNC.loadCfg();
    const payload = {
      githubToken: cfg.githubToken,
      hubGistId: cfg.hubGistId,
      elGistId: cfg.elGistId,
      toeicScriptUrl: cfg.toeicScriptUrl,
      toeicScriptToken: cfg.toeicScriptToken
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const url = `${location.origin}${location.pathname}#pair=${encoded}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => toast('已複製跨裝置配對連結（含同步憑證，請妥善保管）'));
    } else {
      prompt('請複製以下跨裝置配對連結：', url);
    }
  }

  function checkPairingHash() {
    if (!location.hash || !location.hash.startsWith('#pair=')) return;
    try {
      const b64 = location.hash.slice(6);
      const parsed = JSON.parse(decodeURIComponent(escape(atob(b64))));
      const cfg = { ...SYNC.loadCfg(), ...parsed };
      SYNC.saveCfg(cfg);
      history.replaceState(null, '', location.pathname + location.search);
      toast('已成功匯入跨裝置同步設定，正在同步最新資料…');
      setTimeout(() => syncAllSources({ silent: false }), 400);
    } catch {}
  }

  function exportHubJson() {
    downloadText(`felix-learning-hub-backup-${todayStr()}.json`, JSON.stringify(state, null, 2), 'application/json');
    toast('已匯出總控平台完整備份 JSON');
  }

  function importJsonFile(ev, kind) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result));
        if (kind === 'hub') {
          state = { ...defaultState(), ...obj };
          saveState();
          render();
          toast('已成功還原總控平台備份！');
        } else if (kind === 'engineering-lab') {
          const parsed = CONN.parseEngineeringLabPayload(obj);
          if (!parsed) throw new Error('格式不符合 Engineering Lab 備份檔');
          applyEngineeringLabSnapshot(parsed, 'json-import');
          saveState();
          render();
          toast('已成功匯入硬體研發學習中心進度！');
        } else if (kind === 'toeic') {
          const parsed = CONN.parseToeicPayload(obj.data || obj);
          if (!parsed) throw new Error('格式不符合 TOEIC 資料庫檔案');
          applyToeicSnapshot(parsed, 'json-import');
          saveState();
          render();
          toast('已成功匯入 TOEIC 學習中心進度！');
        }
      } catch (err) {
        toast(`匯入失敗：${err.message}`);
      }
      ev.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  function downloadText(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
  }

  // =========================================================================
  // Master Render & Router
  // =========================================================================
  function go(nextPage) {
    page = nextPage;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goCourse(tab) {
    page = 'courses';
    courseTab = tab;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openElLesson(lessonId) {
    page = 'courses';
    courseTab = 'engineering-lab';
    elSubView = 'lessons';
    elGroupFilter = 'all';
    elStatusFilter = 'all';
    elSearch = lessonId;
    render();
  }

  function checkDeepLinkHash() {
    if (!location.hash) return;
    if (location.hash.startsWith('#tab=')) {
      const t = location.hash.slice(5);
      if (NAV_ITEMS.some(n => n.id === t)) page = t;
    } else if (location.hash.startsWith('#focus=')) {
      const slotId = decodeURIComponent(location.hash.slice(7));
      history.replaceState(null, '', location.pathname + location.search);
      setTimeout(() => startFocusBySlotId(slotId), 250);
    }
  }

  function render() {
    renderNav();
    renderSidebarProgress();
    updateTimerUI();
    updateInstallAndBellButtons();
    const view = document.getElementById('view');
    if (!view) return;
    if (page === 'dashboard') view.innerHTML = renderDashboard();
    else if (page === 'schedule') view.innerHTML = renderSchedule();
    else if (page === 'reading') view.innerHTML = renderReading();
    else if (page === 'courses') view.innerHTML = renderCourses();
    else if (page === 'modules') view.innerHTML = renderModules();
    else if (page === 'sync') view.innerHTML = renderSync();
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmdPalette();
    } else if (e.key === 'Escape') {
      closeCmdPalette();
      closeModal();
    }
  });

  window.onHubSyncStatusChange = () => renderSidebarProgress();

  // Boot
  loadState();
  applyTheme();
  checkPairingHash();
  checkDeepLinkHash();
  if (REM) {
    REM.init({
      getSchedule: () => state.schedule,
      getModule: (id) => getModuleById(id),
      isSlotDone: (d, sid) => isSlotDoneOn(d, sid),
      onUpdate: () => {
        updateInstallAndBellButtons();
        if (page === 'dashboard' || page === 'schedule') render();
      }
    });
  }
  render();
  // Silently auto-detect same-origin Engineering Lab & TOEIC DB on startup
  setTimeout(() => syncAllSources({ silent: true }), 350);

  // Register Service Worker for offline PWA support & listen for notification click actions
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'START_SLOT_FOCUS' && event.data.slotId) {
        startFocusBySlotId(event.data.slotId);
      }
    });
  }

  return {
    go,
    goCourse,
    openElLesson,
    toggleTheme,
    syncAllSources,
    openCmdPalette,
    closeCmdPalette,
    renderCmdResults,
    closeModal,
    openTimerModal,
    submitTimerModal,
    startFocus,
    startFocusBySlotId,
    toggleTimerPause,
    finishFocus,
    cancelFocus,
    openReminderCenterModal,
    enablePushPermission,
    sendTestReminder,
    saveReminderSettings,
    triggerAndroidInstall,
    openQuickLogModal,
    submitQuickLog,
    setScheduleTab: (t) => { scheduleTab = t; render(); },
    selectDay: (d) => { selectedDay = d; render(); },
    toggleSlotDone,
    openScheduleModal,
    submitScheduleModal,
    deleteScheduleSlot,
    applySchedulePreset,
    scheduleCourseBlock,
    openWeeklyGoalsModal,
    submitWeeklyGoals,
    exportICS,
    setReadingFilter: (f) => { readingFilter = f; render(); },
    setReadingSearch: (q) => { readingSearch = q; render(); },
    selectBook: (id) => { selectedBookId = id; render(); },
    openBookModal,
    submitBookModal,
    deleteBook,
    bumpBookProgress,
    addBookNote,
    deleteBookNote,
    exportBookNotesMd,
    setElSubView: (v) => { elSubView = v; render(); },
    setElGroupFilter: (v) => { elGroupFilter = v; render(); },
    setElStatusFilter: (v) => { elStatusFilter = v; render(); },
    setElSearch: (v) => { elSearch = v; render(); },
    setElMastery,
    cycleElMastery,
    toggleElProject,
    bumpToeicToday,
    setToeicTrack,
    openMockScoreModal,
    submitMockScore,
    deleteMockScore,
    toggleSpecOpen: () => { moduleSpecOpen = !moduleSpecOpen; render(); },
    openModuleModal,
    submitModuleModal,
    toggleModuleStatus,
    toggleModuleItem,
    addModuleItem,
    deleteModuleItem,
    deleteModule,
    exportModuleManifest,
    saveSyncSettings,
    copyPairingLink,
    exportHubJson,
    importJsonFile
  };
})();
