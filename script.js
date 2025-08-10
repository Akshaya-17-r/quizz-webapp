 /* script.js
   Consolidated application script for:
   - index.html (landing)
   - profile.html
   - quiz.html
   - results.html

   Expects quizData to be present (quiz-data.js)
   and optional drawLineChart(canvas, labels, values) from chart.min.js
*/

(function () {
  // ---------- Utilities ----------
  function $(id) { return document.getElementById(id); }
  function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  function shuffle(arr) {
    // Fisher-Yates shuffle (in-place)
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function computeBadge(score, total) {
    const pct = (total === 0) ? 0 : (score / total) * 100;
    if (pct >= 75) return 'GOLD';
    if (pct >= 50) return 'SILVER';
    return 'BRONZE';
  }

  function getHistory() {
    const raw = localStorage.getItem('vquizz_history');
    if (!raw) return [];
    try { return JSON.parse(raw); } catch (e) { return []; }
  }

  function saveToHistory(entry) {
    const h = getHistory();
    h.push(entry);
    localStorage.setItem('vquizz_history', JSON.stringify(h));
  }

  // Feedback popup (reused across pages)
  let fbTimer = null;
  function showFeedback(text, positive = true, ttl = 2200) {
    const fb = $('feedback');
    if (!fb) return;
    fb.textContent = text;
    fb.style.background = positive ? '#2bb673' : 'linear-gradient(90deg,#5b2dbd,#7b57e8)';
    fb.classList.remove('hidden');
    if (fbTimer) clearTimeout(fbTimer);
    fbTimer = setTimeout(() => fb.classList.add('hidden'), ttl);
  }

  // ---------- Landing (index.html) ----------
  function initLanding() {
    const cntEl = $('count');
    const enterBtn = $('enterNow');
    if (!cntEl || !enterBtn) return;

    let seconds = 10;
    cntEl.textContent = seconds.toString();
    const interval = setInterval(() => {
      seconds--;
      cntEl.textContent = String(seconds);
      if (seconds <= 0) {
        clearInterval(interval);
        location.href = 'profile.html';
      }
    }, 1000);

    enterBtn.addEventListener('click', () => {
      clearInterval(interval);
      location.href = 'profile.html';
    });
  }

  // ---------- Profile (profile.html) ----------
  function initProfile() {
    const profileForm = $('profileForm');
    if (!profileForm) return;

    const domainSelect = $('domainSelect');
    const subdomainSelect = $('subdomainSelect');
    const teamField = $('teamField');
    const playerNameInput = $('playerName');
    const teamNameInput = $('teamName');

    // populate domains from quizData
    const domains = Object.keys(window.quizData || {}).sort();
    domains.forEach(d => {
      const o = document.createElement('option'); o.value = d; o.textContent = d;
      domainSelect.appendChild(o);
    });

    function fillSubdomains(domain) {
      subdomainSelect.innerHTML = '';
      const subs = Object.keys(window.quizData[domain] || {}).sort();
      const allOpt = document.createElement('option'); allOpt.value = '__ALL__'; allOpt.textContent = 'All Subdomains';
      subdomainSelect.appendChild(allOpt);
      subs.forEach(s => {
        const o = document.createElement('option'); o.value = s; o.textContent = s;
        subdomainSelect.appendChild(o);
      });
    }

    if (domains.length) fillSubdomains(domains[0]);
    domainSelect.addEventListener('change', () => fillSubdomains(domainSelect.value));

    // team toggle
    qsa('input[name="mode"]', profileForm).forEach(r => {
      r.addEventListener('change', () => {
        teamField.style.display = (r.value === 'team') ? 'block' : 'none';
      });
    });

    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = playerNameInput.value.trim();
      const mode = profileForm.mode.value || 'individual';
      const team = teamNameInput.value.trim();
      const domain = domainSelect.value;
      const subdomain = subdomainSelect.value;
      const qCount = parseInt($('qCount').value, 10) || 50;
      const timePerQ = parseInt($('timePerQ').value, 10) || 20;

      if (!name) { alert('Please enter your name'); playerNameInput.focus(); return; }
      if (mode === 'team' && !team) { alert('Please enter team name'); teamNameInput.focus(); return; }

      sessionStorage.setItem('vq_profile', JSON.stringify({
        playerName: name,
        teamName: team,
        mode: mode,
        domain: domain,
        subdomain: subdomain,
        qCount: qCount,
        timePerQ: timePerQ
      }));

      location.href = 'quiz.html';
    });
  }

  // ---------- Quiz (quiz.html) ----------
  function initQuiz() {
    const profileRaw = sessionStorage.getItem('vq_profile');
    if (!profileRaw) {
      // no profile -> redirect
      location.href = 'profile.html';
      return;
    }
    const profile = JSON.parse(profileRaw);

    // UI refs
    const displayName = $('displayName');
    const displayTeam = $('displayTeam');
    const scoreEl = $('score');
    const coinsEl = $('coins');
    const progressText = $('progressText');
    const progressFill = $('progressFill');
    const questionText = $('questionText');
    const optionsEl = $('options');
    const timerEl = $('timer');
    const prevBtn = $('prevBtn');
    const nextBtn = $('nextBtn');
    const feedbackEl = $('feedback');

    if (!questionText || !optionsEl) return;

    displayName.textContent = profile.playerName;
    displayTeam.textContent = profile.mode === 'team' ? `Team: ${profile.teamName}` : '';

    // Build question pool based on domain/subdomain
    function buildPool(domain, subdomain) {
      let pool = [];
      const domainObj = window.quizData && window.quizData[domain];
      if (!domainObj) return pool;
      if (subdomain === '__ALL__') {
        Object.keys(domainObj).forEach(sd => {
          pool = pool.concat(domainObj[sd].map(q => Object.assign({}, q)));
        });
      } else {
        const arr = domainObj[subdomain] || [];
        pool = arr.map(q => Object.assign({}, q));
      }
      return pool;
    }

    let pool = buildPool(profile.domain, profile.subdomain);
    if (!pool.length) {
      alert('No questions found for your selection. Please choose another domain/subdomain.');
      location.href = 'profile.html';
      return;
    }

    // randomize pool and produce final questions with shuffled options
    pool = shuffle(pool);
    const qCount = Math.min(profile.qCount || 50, pool.length);
    const questions = pool.slice(0, qCount).map(q => {
      const opts = q.options.slice();
      const correctText = q.options[q.answer];
      const shuffled = shuffle(opts.slice());
      const newAnswer = shuffled.indexOf(correctText);
      return { question: q.question, options: shuffled, answer: newAnswer };
    });

    // State
    let current = 0;
    let score = 0;
    let coins = 0;
    let answeredCount = 0;
    let selectedMap = {}; // question index -> selected index or null
    let timer = null;
    let timeLeft = profile.timePerQ || 20;

    function updateProgressUI() {
      progressText.textContent = `${current + 1} / ${questions.length}`;
      const pct = Math.round((current / questions.length) * 100);
      progressFill.style.width = pct + '%';
    }

    function startTimer() {
      stopTimer();
      timeLeft = profile.timePerQ || 20;
      timerEl.textContent = timeLeft;
      timer = setInterval(() => {
        timeLeft--;
        timerEl.textContent = timeLeft;
        if (timeLeft <= 0) {
          stopTimer();
          handleTimeout();
        }
      }, 1000);
    }

    function stopTimer() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    function renderQuestion() {
      stopTimer();
      const q = questions[current];
      questionText.textContent = `Q${current + 1}. ${q.question}`;
      optionsEl.innerHTML = '';
      q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option';
        btn.textContent = opt;
        btn.addEventListener('click', () => selectAnswer(idx, btn));
        optionsEl.appendChild(btn);
      });

      // If previously answered, reflect state and disable buttons
      if (selectedMap.hasOwnProperty(current)) {
        const chosen = selectedMap[current];
        const allBtns = optionsEl.querySelectorAll('.option');
        allBtns.forEach((b, i) => {
          b.classList.add('disabled');
          b.disabled = true;
          if (i === q.answer) b.classList.add('correct');
          if (chosen === i && chosen !== q.answer) b.classList.add('wrong');
        });
        nextBtn.disabled = false;
      } else {
        nextBtn.disabled = true;
        startTimer();
      }

      prevBtn.classList.toggle('hidden', current === 0);
      nextBtn.textContent = (current === questions.length - 1) ? 'Finish' : 'Next';
      updateProgressUI();
      scoreEl.textContent = score;
      coinsEl.textContent = coins;
    }

    function handleTimeout() {
      const q = questions[current];
      const allBtns = optionsEl.querySelectorAll('.option');
      allBtns.forEach((b, i) => {
        b.classList.add('disabled');
        b.disabled = true;
        if (i === q.answer) b.classList.add('correct');
      });
      // record as unanswered (null) if not already answered
      if (!selectedMap.hasOwnProperty(current)) {
        selectedMap[current] = null;
        answeredCount++;
        showFeedback('Time up — no coins', false);
      }
      nextBtn.disabled = false;
    }

    function selectAnswer(idx, btnEl) {
      stopTimer();
      const q = questions[current];
      const allBtns = optionsEl.querySelectorAll('.option');
      allBtns.forEach((b, i) => {
        b.classList.add('disabled');
        b.disabled = true;
        if (i === q.answer) b.classList.add('correct');
      });

      if (!selectedMap.hasOwnProperty(current)) {
        selectedMap[current] = idx;
        answeredCount++;
        if (idx === q.answer) {
          score++;
          coins += 10;
          scoreEl.textContent = score;
          coinsEl.textContent = coins;
          showFeedback('Correct — +10 coins', true);
        } else {
          btnEl.classList.add('wrong');
          showFeedback(`Incorrect — correct: ${q.options[q.answer]}`, false);
        }
      }
      nextBtn.disabled = false;
    }

    // Next / Prev handlers
    prevBtn.addEventListener('click', () => {
      if (current > 0) {
        current--;
        renderQuestion();
      }
    });

    nextBtn.addEventListener('click', () => {
      if (current === questions.length - 1) {
        // finish quiz, prepare result and send to results page
        stopTimer();
        const result = {
          name: profile.playerName,
          team: profile.teamName || '',
          mode: profile.mode,
          domain: profile.domain,
          subdomain: profile.subdomain,
          date: new Date().toISOString(),
          score: score,
          total: questions.length,
          coins: coins,
          answered: answeredCount,
          badge: computeBadge(score, questions.length)
        };
        sessionStorage.setItem('vq_last_result', JSON.stringify(result));
        location.href = 'results.html';
        return;
      }
      current++;
      renderQuestion();
    });

    // initial render
    renderQuestion();
  }

  // ---------- Results (results.html) ----------
  function initResults() {
    const lastRaw = sessionStorage.getItem('vq_last_result');
    const resultSummary = $('resultSummary');
    const saveBtn = $('saveBtn');
    const againBtn = $('againBtn');
    const chartCanvas = $('scoresChart');
    const historyList = $('historyList');

    let last = null;
    if (lastRaw) {
      last = JSON.parse(lastRaw);
      renderLast(last, resultSummary);
    } else {
      if (resultSummary) resultSummary.innerHTML = '<div class="muted">No recent quiz result found. Start a quiz to see the summary here.</div>';
    }

    function renderLast(r, container) {
      if (!container) return;
      container.innerHTML = `
        <div><strong>${r.name}${r.mode==='team'? ' (Team: '+r.team +')':''}</strong></div>
        <div>Domain: ${r.domain} — ${r.subdomain === '__ALL__' ? 'All subdomains' : r.subdomain}</div>
        <div>Score: ${r.score} / ${r.total}</div>
        <div>Coins: ${r.coins}</div>
        <div>Badge: ${r.badge}</div>
        <div>Answered: ${r.answered} / ${r.total}</div>
        <div class="muted">Date: ${new Date(r.date).toLocaleString()}</div>
      `;
    }

    saveBtn && saveBtn.addEventListener('click', () => {
      if (!last) { alert('No recent result to save'); return; }
      saveToHistory(last);
      alert('Saved to history');
      renderHistory();
    });

    againBtn && againBtn.addEventListener('click', () => location.href = 'profile.html');

    function renderHistory() {
      const h = getHistory();
      if (!historyList) return;
      if (!h.length) {
        historyList.innerHTML = '<div class="muted">No history yet.</div>';
        drawHistoryChart([], []);
        return;
      }
      // sort by date ascending
      h.sort((a, b) => new Date(a.date) - new Date(b.date));
      historyList.innerHTML = h.map((it, idx) => `
        <div style="padding:8px 6px;border-bottom:1px dashed #f0f0f5">
          <strong>${idx+1}. ${it.name}${it.mode==='team'? ' (Team: '+it.team +')':''}</strong>
          — ${it.score}/${it.total} — ${it.coins} coins — ${it.badge}
          <div class="muted" style="font-size:12px">${new Date(it.date).toLocaleString()}</div>
        </div>
      `).join('');
      const labels = h.map((_, i) => (i + 1).toString());
      const values = h.map(it => Math.round((it.score / it.total) * 100));
      drawHistoryChart(labels, values);
    }

    function drawHistoryChart(labels, values) {
      if (!chartCanvas) return;
      if (typeof window.drawLineChart === 'function') {
        window.drawLineChart(chartCanvas, labels, values);
      } else {
        // fallback simple chart
        const ctx = chartCanvas.getContext('2d');
        ctx.clearRect(0, 0, chartCanvas.width, chartCanvas.height);
        if (!values || !values.length) {
          ctx.fillStyle = '#666';
          ctx.font = '12px Inter, Arial';
          ctx.fillText('No history data to display', 20, 20);
          return;
        }
        // draw minimal line chart (very lightweight)
        const w = chartCanvas.clientWidth;
        const h = chartCanvas.clientHeight;
        const pad = 36;
        const plotW = w - pad * 2;
        const plotH = h - pad * 2;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#eee';
        ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, pad + plotH); ctx.lineTo(pad + plotW, pad + plotH); ctx.stroke();
        const maxVal = 100;
        const stepX = plotW / Math.max(1, values.length - 1);
        ctx.strokeStyle = 'rgba(91,45,189,0.95)'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < values.length; i++) {
          const x = pad + i * stepX;
          const y = pad + plotH - (values[i] / maxVal) * plotH;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // initial render
    renderHistory();
  }

  // ---------- Auto-detect page and init ----------
  document.addEventListener('DOMContentLoaded', () => {
    // landing page
    if ($('count') && $('enterNow')) initLanding();

    // profile page
    if ($('profileForm')) initProfile();

    // quiz page
    if ($('questionText') && $('options')) initQuiz();

    // results page
    if ($('resultSummary') || $('scoresChart')) initResults();
  });

  // expose some helpers (optional)
  window.vq = {
    shuffle, computeBadge, getHistory, saveToHistory, showFeedback
  };

})();

