// Felix Learning OS — Hub Private GitHub Gist Sync & Smart Merge Engine
// Syncs the Hub's own schedule, reading books, study logs, module registry & snapshots across iMac/iPhone/Android.

window.HubSync = (() => {
  const CFG_KEY = 'felix-learning-hub-sync-cfg-v1';
  const GIST_FILENAME = 'learning-hub-felix-sync.json';
  const GIST_DESC = 'Felix Learning OS — Cross-Device Progress Hub Sync Data';
  const API = 'https://api.github.com';

  let status = 'idle'; // idle | syncing | ok | offline | error
  let statusMsg = '';
  let pushTimer = null;

  function loadCfg() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      // Optionally inherit token from Engineering Lab on same origin if user hasn't entered one yet
      const inheritedEL = window.HubConnectors?.getInheritedEngineeringLabToken?.();
      const inheritedToeic = window.HubConnectors?.getInheritedToeicDriveConfig?.();
      return {
        githubToken: saved.githubToken || inheritedEL?.token || '',
        hubGistId: saved.hubGistId || '',
        elGistId: saved.elGistId || inheritedEL?.gistId || '',
        toeicScriptUrl: saved.toeicScriptUrl || inheritedToeic?.appsScriptUrl || '',
        toeicScriptToken: saved.toeicScriptToken || inheritedToeic?.appsScriptToken || '',
        autoSync: saved.autoSync !== false,
        lastSync: saved.lastSync || ''
      };
    } catch {
      return { githubToken: '', hubGistId: '', elGistId: '', toeicScriptUrl: '', toeicScriptToken: '', autoSync: true, lastSync: '' };
    }
  }

  function saveCfg(cfg) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch {}
  }

  function headers(token) {
    return {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${token.trim()}`,
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }

  function setStatus(s, msg = '') {
    status = s;
    statusMsg = msg;
    if (typeof window.onHubSyncStatusChange === 'function') {
      window.onHubSyncStatusChange(status, statusMsg);
    }
  }

  function mergeByIdUpdatedAt(localArr = [], remoteArr = []) {
    const map = new Map();
    for (const item of localArr) if (item && item.id) map.set(item.id, item);
    for (const item of remoteArr) {
      if (!item || !item.id) continue;
      const ex = map.get(item.id);
      if (!ex || (item.updatedAt || '') > (ex.updatedAt || '')) {
        map.set(item.id, item);
      }
    }
    return Array.from(map.values());
  }

  function mergeHubState(local, remote) {
    if (!remote || typeof remote !== 'object') return local;
    const out = JSON.parse(JSON.stringify(local));
    const remoteNewer = (remote.updatedAt || '') > (local.updatedAt || '');

    // Books: union by id + merge notes by id
    const bookMap = new Map();
    for (const b of (local.books || [])) bookMap.set(b.id, JSON.parse(JSON.stringify(b)));
    for (const rb of (remote.books || [])) {
      const lb = bookMap.get(rb.id);
      if (!lb) {
        bookMap.set(rb.id, rb);
      } else {
        const picked = (rb.updatedAt || '') > (lb.updatedAt || '') ? { ...rb } : { ...lb };
        picked.notes = mergeByIdUpdatedAt(lb.notes || [], rb.notes || []);
        bookMap.set(rb.id, picked);
      }
    }
    out.books = Array.from(bookMap.values());

    // Schedule blocks: merge by id
    out.schedule = mergeByIdUpdatedAt(local.schedule || [], remote.schedule || []);

    // Daily completions (date -> { slotId: true }): union
    out.completions = { ...(local.completions || {}) };
    for (const [date, slots] of Object.entries(remote.completions || {})) {
      out.completions[date] = { ...(out.completions[date] || {}), ...(slots || {}) };
    }

    // Study logs: deduplicate by id
    out.logs = mergeByIdUpdatedAt(local.logs || [], remote.logs || [])
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    // Expansion / custom modules: merge by id
    out.modules = mergeByIdUpdatedAt(local.modules || [], remote.modules || []);

    // Engineering Lab snapshot: merge mastery keys
    const elLocal = local.engineeringLab || {};
    const elRemote = remote.engineeringLab || {};
    const mergedMastery = { ...(elLocal.mastery || {}) };
    for (const [id, m] of Object.entries(elRemote.mastery || {})) {
      mergedMastery[id] = Math.max(Number(mergedMastery[id] || 0), Number(m || 0));
    }
    out.engineeringLab = {
      ...(remoteNewer ? elRemote : elLocal),
      mastery: mergedMastery
    };

    // TOEIC snapshot: newer updatedAt wins, union track progress
    const tLocal = local.toeic || {};
    const tRemote = remote.toeic || {};
    const tBase = (tRemote.updatedAt || '') > (tLocal.updatedAt || '') ? { ...tRemote } : { ...tLocal };
    tBase.tracks = { ...(tLocal.tracks || {}), ...(tRemote.tracks || {}) };
    tBase.mockScores = mergeByIdUpdatedAt(tLocal.mockScores || [], tRemote.mockScores || []);
    out.toeic = tBase;

    out.updatedAt = new Date().toISOString();
    return out;
  }

  async function findHubGist(token) {
    const res = await fetch(`${API}/gists?per_page=50`, { headers: headers(token), cache: 'no-store' });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const list = await res.json();
    const match = list.find(g => g.files && g.files[GIST_FILENAME]);
    return match ? match.id : '';
  }

  async function createHubGist(token, stateObj) {
    const res = await fetch(`${API}/gists`, {
      method: 'POST',
      headers: headers(token),
      body: JSON.stringify({
        description: GIST_DESC,
        public: false,
        files: { [GIST_FILENAME]: { content: JSON.stringify(stateObj, null, 2) } }
      })
    });
    if (!res.ok) throw new Error(`建立 Hub Gist 失敗 (${res.status})`);
    const data = await res.json();
    return data.id;
  }

  async function fetchHubGist(token, gistId) {
    const res = await fetch(`${API}/gists/${encodeURIComponent(gistId)}`, {
      headers: headers(token),
      cache: 'no-store'
    });
    if (!res.ok) throw new Error(`讀取 Hub Gist 失敗 (${res.status})`);
    const data = await res.json();
    const file = data.files?.[GIST_FILENAME] || Object.values(data.files || {})[0];
    if (!file) return null;
    let raw = file.content;
    if (file.truncated && file.raw_url) {
      const r2 = await fetch(file.raw_url, { cache: 'no-store' });
      raw = await r2.text();
    }
    return JSON.parse(raw);
  }

  async function updateHubGist(token, gistId, stateObj) {
    const res = await fetch(`${API}/gists/${encodeURIComponent(gistId)}`, {
      method: 'PATCH',
      headers: headers(token),
      body: JSON.stringify({
        description: GIST_DESC,
        files: { [GIST_FILENAME]: { content: JSON.stringify(stateObj, null, 2) } }
      })
    });
    if (!res.ok) throw new Error(`更新 Hub Gist 失敗 (${res.status})`);
  }

  async function syncHubNow(getState, applyState) {
    const cfg = loadCfg();
    if (!cfg.githubToken) {
      setStatus('idle', '僅本機儲存（可設定 GitHub Gist 雲端同步）');
      return { ok: false, reason: 'not_configured' };
    }
    if (!navigator.onLine) {
      setStatus('offline', '目前離線，恢復連線後將自動同步');
      return { ok: false, reason: 'offline' };
    }

    setStatus('syncing', '正在同步總控平台資料至 GitHub Gist…');
    try {
      let gistId = cfg.hubGistId.trim();
      const localState = getState();
      if (!gistId) gistId = await findHubGist(cfg.githubToken);

      if (!gistId) {
        gistId = await createHubGist(cfg.githubToken, localState);
        cfg.hubGistId = gistId;
        cfg.lastSync = new Date().toISOString();
        saveCfg(cfg);
        setStatus('ok', '已建立私有雲端備份並同步');
        return { ok: true, created: true, gistId };
      }

      const remoteState = await fetchHubGist(cfg.githubToken, gistId);
      const merged = remoteState ? mergeHubState(localState, remoteState) : localState;
      applyState(merged);
      await updateHubGist(cfg.githubToken, gistId, merged);

      cfg.hubGistId = gistId;
      cfg.lastSync = new Date().toISOString();
      saveCfg(cfg);
      setStatus('ok', '雲端已同步');
      return { ok: true, gistId };
    } catch (err) {
      setStatus('error', String(err.message || err));
      return { ok: false, error: String(err.message || err) };
    }
  }

  function scheduleAutoPush(getState, applyState) {
    const cfg = loadCfg();
    if (!cfg.githubToken || !cfg.autoSync) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      syncHubNow(getState, applyState);
    }, 2800);
  }

  return {
    loadCfg,
    saveCfg,
    syncHubNow,
    scheduleAutoPush,
    getStatus: () => ({ status, statusMsg })
  };
})();
