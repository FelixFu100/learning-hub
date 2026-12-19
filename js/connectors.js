// Felix Learning OS — Cross-Platform Progress Connectors
// Supports:
// 1. Engineering Lab (Same-origin localStorage + GitHub Gist + JSON import)
// 2. TOEIC Learning Center (Same-origin IndexedDB ToeicLearningCenterDB + Google Drive Apps Script + JSON import)
// 3. Extensible Module Contract v1 (Future Job Hunt, Fitness Tracker, or custom platforms)

window.HubConnectors = (() => {
  const CAT = window.HUB_CATALOG;

  function todayTaipei(offsetDays = 0) {
    const now = new Date(Date.now() + offsetDays * 86400000);
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Taipei',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(now);
      const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
      return `${map.year}-${map.month}-${map.day}`;
    } catch {
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }
  }

  function startOfWeekStr() {
    const d = new Date();
    const day = d.getDay(); // 0=Sun .. 6=Sat
    const diff = (day === 0 ? -6 : 1 - day);
    return todayTaipei(diff);
  }

  function daysBetween(fromStr, toStr) {
    const a = new Date(`${fromStr}T00:00:00+08:00`).getTime();
    const b = new Date(`${toStr}T00:00:00+08:00`).getTime();
    return Math.ceil((b - a) / 86400000);
  }

  // =========================================================================
  // 1. Engineering Lab Connector (https://felixfu100.github.io/engineering-lab/)
  // =========================================================================
  function parseEngineeringLabPayload(rawObj) {
    if (!rawObj || typeof rawObj !== 'object') return null;
    const mastery = {};
    const rawMastery = rawObj.mastery || {};
    const rawDone = rawObj.done || {};
    for (const l of CAT.engineeringLab.lessons) {
      const m = Number(rawMastery[l.id] ?? (rawDone[l.id] ? 2 : 0));
      if (m > 0) mastery[l.id] = Math.min(3, Math.max(0, m));
    }
    // Include custom lessons if present
    for (const [id, m] of Object.entries(rawMastery)) {
      if (!mastery[id] && Number(m) > 0) mastery[id] = Number(m);
    }

    const srs = rawObj.srs || {};
    const today = todayTaipei();
    let dueSrs = 0;
    for (const rec of Object.values(srs)) {
      if (rec && rec.nextReview && rec.nextReview <= today) dueSrs++;
    }

    const weekStart = startOfWeekStr();
    const sessions = Array.isArray(rawObj.sessions) ? rawObj.sessions : [];
    let weekMinutes = 0;
    for (const s of sessions) {
      if (s && s.date && s.date >= weekStart) {
        weekMinutes += Number(s.minutes || (s.seconds ? s.seconds / 60 : 0)) || 0;
      }
    }

    // Engineering Lab v2.2: Interview plans, exam logs, weakness DB & pinned videos
    const interviewPlans = Array.isArray(rawObj.interviewPlans)
      ? rawObj.interviewPlans.map(p => {
          const totalItems = Array.isArray(p.priorityLessons) ? p.priorityLessons.length : 0;
          const doneItems = Object.values(p.studyDone || {}).filter(Boolean).length;
          return {
            id: p.id || '',
            company: p.company || '未命名企業',
            role: p.role || '硬體研發',
            interviewDate: p.interviewDate || '',
            totalItems,
            doneItems,
            updatedAt: p.updatedAt || ''
          };
        })
      : [];

    const interviewLogs = Array.isArray(rawObj.interviewLogs)
      ? rawObj.interviewLogs.slice(0, 20).map(l => ({
          id: l.id || '',
          date: l.date || '',
          company: l.company || '',
          role: l.role || '',
          score: Number(l.score) || 0,
          total: Number(l.total) || 0,
          pct: Number(l.total) ? Math.round((Number(l.score) / Number(l.total)) * 100) : 0
        }))
      : [];

    const rawWeak = rawObj.weaknessDb && typeof rawObj.weaknessDb === 'object' ? rawObj.weaknessDb : {};
    const unresolvedWeaknesses = [];
    for (const [key, rec] of Object.entries(rawWeak)) {
      if (!rec || rec.resolved) continue;
      unresolvedWeaknesses.push({
        key,
        lessonId: rec.lessonId || '',
        topic: rec.topic || rec.question || rec.title || key,
        group: rec.group ?? null,
        wrongCount: Number(rec.wrongCount) || 1,
        lastWrong: rec.lastWrong || ''
      });
    }
    unresolvedWeaknesses.sort((a, b) => (b.wrongCount - a.wrongCount) || (b.lastWrong || '').localeCompare(a.lastWrong || ''));

    const pinnedVideosCount = rawObj.videos && typeof rawObj.videos === 'object'
      ? Object.values(rawObj.videos).filter(Boolean).length
      : 0;

    return {
      mastery,
      dueSrs,
      weekMinutes: Math.round(weekMinutes),
      weeklyGoalHours: Number(rawObj.weeklyGoalHours) || 10,
      lastLesson: rawObj.last || 'L16',
      sessionsCount: sessions.length,
      skills: rawObj.skills || null,
      interviewPlans,
      interviewLogs,
      unresolvedWeaknesses,
      weaknessCount: unresolvedWeaknesses.length,
      pinnedVideosCount,
      updatedAt: rawObj.updatedAt || new Date().toISOString()
    };
  }

  function readEngineeringLabSameOrigin() {
    try {
      const raw = localStorage.getItem(CAT.engineeringLab.storageKey);
      if (!raw) return { ok: false, reason: 'not_found_same_origin' };
      const parsed = JSON.parse(raw);
      return {
        ok: true,
        source: 'same-origin-localStorage',
        data: parseEngineeringLabPayload(parsed),
        raw: parsed
      };
    } catch (err) {
      return { ok: false, reason: String(err) };
    }
  }

  function writeBackEngineeringLabSameOrigin(lessonId, masteryLevel) {
    try {
      const key = CAT.engineeringLab.storageKey;
      const raw = localStorage.getItem(key);
      if (!raw) return false;
      const obj = JSON.parse(raw);
      obj.mastery = obj.mastery || {};
      obj.done = obj.done || {};
      obj.meta = obj.meta || {};
      if (masteryLevel > 0) obj.mastery[lessonId] = masteryLevel;
      else delete obj.mastery[lessonId];
      if (masteryLevel >= 2) obj.done[lessonId] = true;
      else delete obj.done[lessonId];
      const nowIso = new Date().toISOString();
      obj.meta[lessonId] = nowIso;
      obj.updatedAt = nowIso;
      localStorage.setItem(key, JSON.stringify(obj));
      return true;
    } catch {
      return false;
    }
  }

  function getInheritedEngineeringLabToken() {
    try {
      const raw = localStorage.getItem(CAT.engineeringLab.syncCfgKey);
      if (!raw) return null;
      const cfg = JSON.parse(raw);
      if (cfg && cfg.token) return { token: cfg.token, gistId: cfg.gistId || '' };
    } catch {}
    return null;
  }

  async function pullEngineeringLabFromGist(token, gistId = '') {
    if (!token) return { ok: false, reason: 'missing_token' };
    const headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${token.trim()}`,
      'X-GitHub-Api-Version': '2022-11-28'
    };
    let targetId = gistId.trim();
    if (!targetId) {
      const listRes = await fetch('https://api.github.com/gists?per_page=50', { headers, cache: 'no-store' });
      if (!listRes.ok) throw new Error(`GitHub API ${listRes.status}`);
      const list = await listRes.json();
      const match = list.find(g => g.files && g.files[CAT.engineeringLab.gistFilename]);
      if (!match) return { ok: false, reason: 'gist_not_found' };
      targetId = match.id;
    }
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(targetId)}`, { headers, cache: 'no-store' });
    if (!res.ok) throw new Error(`讀取 Engineering Lab Gist 失敗 (${res.status})`);
    const gist = await res.json();
    const file = gist.files?.[CAT.engineeringLab.gistFilename] || Object.values(gist.files || {})[0];
    if (!file) return { ok: false, reason: 'empty_gist' };
    let content = file.content;
    if (file.truncated && file.raw_url) {
      const r2 = await fetch(file.raw_url, { cache: 'no-store' });
      content = await r2.text();
    }
    const parsed = JSON.parse(content);
    return {
      ok: true,
      source: 'github-gist',
      gistId: targetId,
      data: parseEngineeringLabPayload(parsed)
    };
  }

  // =========================================================================
  // 2. TOEIC Learning Center Connector (https://felixfu100.github.io/toeic-learning-center/)
  // =========================================================================
  function parseToeicPayload(payload) {
    if (!payload || typeof payload !== 'object') return null;
    const today = todayTaipei();
    const nowMs = Date.now();
    const profile = payload.profile || {};
    const settings = payload.settings || {};
    const progress = Array.isArray(payload.progress) ? payload.progress : [];
    const assignments = Array.isArray(payload.dailyAssignments) ? payload.dailyAssignments : [];
    const reviewLogs = Array.isArray(payload.reviewLogs) ? payload.reviewLogs : [];
    const mistakes = Array.isArray(payload.mistakes) ? payload.mistakes : [];
    const materials = Array.isArray(payload.studyMaterials) ? payload.studyMaterials : [];
    const personalVocab = Array.isArray(payload.personalVocabulary) ? payload.personalVocabulary : [];
    const vocabList = Array.isArray(payload.vocabulary) ? payload.vocabulary : null;

    const totalVocab = vocabList ? vocabList.length : Math.max(120 + personalVocab.length, progress.length);
    const dailyTarget = Number(settings.dailyNewWordsTarget) || CAT.toeicCenter.defaultDailyTarget;
    const examDate = profile.examDate || CAT.toeicCenter.defaultExamDate;
    const targetScore = Number(profile.targetScore) || 800;
    const currentEstimate = Number(profile.currentLevelEstimate) || 600;

    let learnedCount = 0;
    let masteredCount = 0;
    let familiarCount = 0;
    let weakCount = 0;
    let dueCount = 0;

    for (const p of progress) {
      if (!p) continue;
      if (p.reps > 0 || p.firstLearnedAt || (p.masteryLevel && p.masteryLevel !== 'new')) learnedCount++;
      if (p.masteryLevel === 'mastered') masteredCount++;
      if (p.masteryLevel === 'familiar' || p.masteryLevel === 'mastered') familiarCount++;
      if (p.isWeak || p.masteryLevel === 'unfamiliar') weakCount++;
      if (p.dueAt && new Date(p.dueAt).getTime() <= nowMs && (p.reps > 0 || p.state > 0)) dueCount++;
    }

    const todayAssign = assignments.find(a => a && a.assignmentDate === today);
    const todayCompleted = todayAssign && Array.isArray(todayAssign.completedVocabularyIds)
      ? todayAssign.completedVocabularyIds.length
      : 0;
    const todayTarget = todayAssign ? (Number(todayAssign.targetCount) || dailyTarget) : dailyTarget;

    const weekStart = startOfWeekStr();
    const recent7Start = todayTaipei(-6);
    let weekReviewCount = 0;
    let weekMinutes = 0;
    const activeDates = new Set();
    for (const log of reviewLogs) {
      if (!log) continue;
      const d = log.taipeiDate || (log.reviewedAt ? log.reviewedAt.slice(0, 10) : '');
      if (d) activeDates.add(d);
      if (d >= weekStart) {
        weekReviewCount++;
        weekMinutes += (Number(log.durationMs) || 8000) / 60000;
      }
    }

    const unresolvedMistakes = mistakes.filter(m => m && !m.resolved).length;

    // TOEIC v1.5.0: Grammar Coach (11 chapters, 30-Q diagnostic, SRS, mistake notebook)
    const grammarAttempts = Array.isArray(payload.grammarAttempts) ? payload.grammarAttempts : [];
    const grammarTopicSrs = Array.isArray(payload.grammarTopicSrs) ? payload.grammarTopicSrs : [];
    const grammarMistakes = Array.isArray(payload.grammarMistakes) ? payload.grammarMistakes : [];

    let grammarCorrect = 0;
    const diagQuestionIds = new Set();
    const grammarTopicMap = {};
    for (const a of grammarAttempts) {
      if (!a) continue;
      if (a.isCorrect) grammarCorrect++;
      if (a.mode === 'diagnostic' && a.questionId) diagQuestionIds.add(a.questionId);
      if (a.topicId) {
        grammarTopicMap[a.topicId] = grammarTopicMap[a.topicId] || { attempts: 0, correct: 0, due: false, unresolved: 0 };
        grammarTopicMap[a.topicId].attempts++;
        if (a.isCorrect) grammarTopicMap[a.topicId].correct++;
      }
      const d = a.taipeiDate || (a.attemptedAt ? a.attemptedAt.slice(0, 10) : '');
      if (d) activeDates.add(d);
      if (d >= weekStart) {
        weekMinutes += (Number(a.timeSpentMs) || 20000) / 60000;
      }
    }

    let grammarDueCount = 0;
    for (const srs of grammarTopicSrs) {
      if (!srs || !srs.topicId) continue;
      const isDue = srs.nextReviewAt && new Date(srs.nextReviewAt).getTime() <= nowMs;
      if (isDue) grammarDueCount++;
      grammarTopicMap[srs.topicId] = grammarTopicMap[srs.topicId] || { attempts: 0, correct: 0, due: false, unresolved: 0 };
      grammarTopicMap[srs.topicId].due = Boolean(isDue);
    }

    let grammarUnresolvedMistakes = 0;
    for (const gm of grammarMistakes) {
      if (!gm || gm.resolved) continue;
      grammarUnresolvedMistakes++;
      if (gm.topicId) {
        grammarTopicMap[gm.topicId] = grammarTopicMap[gm.topicId] || { attempts: 0, correct: 0, due: false, unresolved: 0 };
        grammarTopicMap[gm.topicId].unresolved++;
      }
    }

    const grammarAccuracy = grammarAttempts.length
      ? Math.round((grammarCorrect / grammarAttempts.length) * 100)
      : null;

    return {
      examDate,
      daysToExam: Math.max(0, daysBetween(today, examDate)),
      currentEstimate,
      targetScore,
      dailyTarget: todayTarget,
      todayCompleted,
      totalVocab,
      learnedCount,
      familiarCount,
      masteredCount,
      weakCount,
      dueCount,
      materialsCount: materials.length,
      unresolvedMistakes,
      weekReviewCount,
      weekMinutes: Math.round(weekMinutes),
      recentActiveDays: Array.from(activeDates).filter(d => d >= recent7Start).length,
      grammarAttemptsCount: grammarAttempts.length,
      grammarAccuracy,
      diagnosticCount: diagQuestionIds.size,
      grammarDueCount,
      grammarUnresolvedMistakes,
      grammarTopicStats: grammarTopicMap,
      updatedAt: payload.exportedAt || new Date().toISOString()
    };
  }

  function readAllFromStore(db, storeName) {
    return new Promise((resolve) => {
      if (!db.objectStoreNames.contains(storeName)) return resolve([]);
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  async function readToeicSameOriginIDB() {
    if (typeof indexedDB === 'undefined') return { ok: false, reason: 'no_idb' };
    try {
      // Avoid creating an empty ToeicLearningCenterDB if it doesn't already exist
      if (typeof indexedDB.databases === 'function') {
        const dbs = await indexedDB.databases();
        if (!dbs.some(d => d.name === CAT.toeicCenter.idbName)) {
          return { ok: false, reason: 'not_found_same_origin' };
        }
      } else {
        // Fallback: check if TOEIC drive config exists on this origin before opening
        if (!localStorage.getItem(CAT.toeicCenter.driveCfgKey)) {
          return { ok: false, reason: 'not_found_same_origin' };
        }
      }

      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open(CAT.toeicCenter.idbName);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('open failed'));
      });

      try {
        if (!db.objectStoreNames.contains('progress')) {
          return { ok: false, reason: 'empty_schema' };
        }
        const [
          vocabulary, progress, dailyAssignments, reviewLogs,
          profiles, settingsArr, mistakes, studyMaterials,
          grammarAttempts, grammarTopicSrs, grammarMistakes
        ] = await Promise.all([
          readAllFromStore(db, 'vocabulary'),
          readAllFromStore(db, 'progress'),
          readAllFromStore(db, 'dailyAssignments'),
          readAllFromStore(db, 'reviewLogs'),
          readAllFromStore(db, 'profile'),
          readAllFromStore(db, 'settings'),
          readAllFromStore(db, 'mistakes'),
          readAllFromStore(db, 'studyMaterials'),
          readAllFromStore(db, 'grammarAttempts'),
          readAllFromStore(db, 'grammarTopicSrs'),
          readAllFromStore(db, 'grammarMistakes')
        ]);

        const payload = {
          schemaVersion: 1,
          exportedAt: new Date().toISOString(),
          profile: profiles[0] || null,
          settings: settingsArr[0] || null,
          vocabulary,
          progress,
          dailyAssignments,
          reviewLogs,
          mistakes,
          studyMaterials,
          grammarAttempts,
          grammarTopicSrs,
          grammarMistakes
        };
        return {
          ok: true,
          source: 'same-origin-IndexedDB',
          data: parseToeicPayload(payload)
        };
      } finally {
        db.close();
      }
    } catch (err) {
      return { ok: false, reason: String(err) };
    }
  }

  function getInheritedToeicDriveConfig() {
    try {
      const raw = localStorage.getItem(CAT.toeicCenter.driveCfgKey);
      if (!raw) return null;
      const cfg = JSON.parse(raw);
      if (cfg && cfg.appsScriptUrl) {
        return { appsScriptUrl: cfg.appsScriptUrl, appsScriptToken: cfg.appsScriptToken || '' };
      }
    } catch {}
    return null;
  }

  async function pullToeicFromAppsScript(appsScriptUrl, token = '') {
    if (!appsScriptUrl || !appsScriptUrl.trim()) return { ok: false, reason: 'missing_url' };
    const url = new URL(appsScriptUrl.trim());
    if (token && token.trim()) url.searchParams.set('token', token.trim());
    const res = await fetch(url.toString(), { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error(`TOEIC Apps Script HTTP ${res.status}`);
    const json = await res.json();
    if (!json || json.ok === false) throw new Error(json?.error || 'TOEIC Apps Script 同步失敗');
    const dataObj = json.data || json;
    return {
      ok: true,
      source: 'google-drive-apps-script',
      data: parseToeicPayload(dataObj)
    };
  }

  // =========================================================================
  // 3. Extensible External Module Connector (HubModuleSyncPayload v1)
  // =========================================================================
  // Any future platform (Job Hunt, Fitness Tracker, etc.) only needs to expose:
  // {
  //   schema: "felix-hub-module-v1",
  //   moduleId: "job-hunt",
  //   updatedAt: "2026-12-19T00:00:00Z",
  //   progressPercent: 45,
  //   weeklyMinutes: 180,
  //   kpis: [{ label: "已投遞", value: "12 家" }, { label: "面試中", value: "3 家" }],
  //   items: [{ id: "JH01", group: "履歷", title: "...", done: true }]
  // }
  async function syncCustomModule(mod, hubGistToken = '') {
    const adapter = mod.syncAdapter || 'manual';
    const cfg = mod.syncConfig || {};

    if (adapter === 'same-origin-ls' && cfg.storageKey) {
      const raw = localStorage.getItem(cfg.storageKey);
      if (!raw) return { ok: false, reason: '同網域尚未偵測到該平台本機資料' };
      return { ok: true, source: 'same-origin-localStorage', payload: JSON.parse(raw) };
    }

    if ((adapter === 'apps-script' || adapter === 'json-url') && cfg.endpointUrl) {
      const res = await fetch(cfg.endpointUrl.trim(), { cache: 'no-store' });
      if (!res.ok) throw new Error(`端點 HTTP ${res.status}`);
      const json = await res.json();
      return { ok: true, source: adapter, payload: json.data || json };
    }

    if (adapter === 'github-gist' && cfg.gistFilename && hubGistToken) {
      const headers = {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${hubGistToken.trim()}`,
        'X-GitHub-Api-Version': '2022-11-28'
      };
      const listRes = await fetch('https://api.github.com/gists?per_page=50', { headers, cache: 'no-store' });
      if (!listRes.ok) throw new Error(`GitHub API ${listRes.status}`);
      const list = await listRes.json();
      const match = list.find(g => g.files && g.files[cfg.gistFilename]);
      if (!match) return { ok: false, reason: `找不到 Gist 檔案 ${cfg.gistFilename}` };
      const r2 = await fetch(`https://api.github.com/gists/${encodeURIComponent(match.id)}`, { headers, cache: 'no-store' });
      const gist = await r2.json();
      const file = gist.files?.[cfg.gistFilename];
      return { ok: true, source: 'github-gist', payload: JSON.parse(file.content) };
    }

    return { ok: false, reason: 'manual_mode' };
  }

  return {
    todayTaipei,
    startOfWeekStr,
    daysBetween,
    parseEngineeringLabPayload,
    readEngineeringLabSameOrigin,
    writeBackEngineeringLabSameOrigin,
    getInheritedEngineeringLabToken,
    pullEngineeringLabFromGist,
    parseToeicPayload,
    readToeicSameOriginIDB,
    getInheritedToeicDriveConfig,
    pullToeicFromAppsScript,
    syncCustomModule
  };
})();
