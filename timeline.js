// timeline.js
// Consultation timeline: list view + calendar view

(function(){
  const containerList = () => document.getElementById('list-view');
  const containerCalendar = () => document.getElementById('calendar-view');

  const state = {
    consultations: [],
    user: null,
    month: null,
    year: null
  };

  const init = () => {
    // Require login
    if (typeof requireLogin === 'function') {
      if (!requireLogin()) return;
    } else if (typeof isUserLoggedIn === 'function') {
      if (!isUserLoggedIn()) { redirect('login.html'); return; }
    }

    state.user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    if (!state.user) { redirect('login.html'); return; }

    // Load and render consultations
    reloadConsultations();

    // Setup month/year
    const today = new Date();
    state.month = today.getMonth();
    state.year = today.getFullYear();

    // Setup view toggles
    const btnList = document.getElementById('view-list');
    const btnCal = document.getElementById('view-calendar');
    if (btnList) btnList.addEventListener('click', () => showView('list'));
    if (btnCal) btnCal.addEventListener('click', () => showView('calendar'));

    render();
  };

  // Reload consultations from storage and re-render
  const reloadConsultations = () => {
    const all = getFromStorage('consultations') || [];
    state.consultations = all.filter(c => c.userId === state.user.id).map(c => ({
      ...c,
      datetime: parseDateTime(c.date, c.time)
    })).sort((a,b) => a.datetime - b.datetime);

    // Re-render both views to keep calendar and list in sync
    try { renderList(); } catch (e) {}
    try { renderCalendar(); } catch (e) {}
  };

  // Expose globally so other scripts (booking flow) can trigger a reload
  window.reloadConsultations = reloadConsultations;

  const parseDateTime = (dateStr, timeStr) => {
    // dateStr: YYYY-MM-DD, timeStr: HH:MM
    if (!dateStr) return new Date(0);
    const [y,m,d] = dateStr.split('-').map(Number);
    let hours = 0, mins = 0;
    if (timeStr) {
      const parts = timeStr.split(':').map(Number);
      hours = parts[0] || 0; mins = parts[1] || 0;
    }
    return new Date(y, m-1, d, hours, mins);
  };

  const daysBetween = (d1, d2) => {
    // floor difference in days (local)
    const a = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate());
    const b = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate());
    const diff = Math.round((a - b) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const statusLabel = (consult, now) => {
    if (!consult || !consult.datetime) return 'Scheduled';
    const diff = daysBetween(consult.datetime, now);
    if (consult.status === 'Cancelled') return 'Cancelled';
    if (diff === 0) return 'Today';
    if (diff > 0) return `${diff} days left`;
    return 'Completed';
  };

  const showView = (view) => {
    const lv = containerList();
    const cv = containerCalendar();
    if (!lv || !cv) return;
    // Always reload data when switching views to keep in sync
    if (typeof reloadConsultations === 'function') reloadConsultations();
    if (view === 'calendar') {
      lv.style.display = 'none';
      cv.style.display = 'block';
      renderCalendar();
    } else {
      lv.style.display = 'block';
      cv.style.display = 'none';
      renderList();
    }
  };

  const render = () => {
    if (!state.consultations || state.consultations.length === 0) {
      containerList().innerHTML = '<p>No consultations scheduled yet.</p>';
      containerCalendar().innerHTML = '<p>No consultations scheduled yet.</p>';
      return;
    }
    renderList();
    renderCalendar();
  };

  const renderList = () => {
    const now = new Date();
    const upcoming = state.consultations.filter(c => daysBetween(c.datetime, now) >= 0 && c.status !== 'Cancelled');
    const past = state.consultations.filter(c => daysBetween(c.datetime, now) < 0 || c.status === 'Completed' || c.status === 'Cancelled');

    let html = '';
    html += '<h3>Upcoming Consultations</h3>';
    if (upcoming.length === 0) html += '<p class="muted">No upcoming consultations.</p>';
    upcoming.forEach(c => { html += consultationCardHtml(c, now); });

    html += '<h3 style="margin-top:18px">Past Consultations</h3>';
    if (past.length === 0) html += '<p class="muted">No past consultations.</p>';
    past.forEach(c => { html += consultationCardHtml(c, now); });

    containerList().innerHTML = html;

    // Wire action buttons
    containerList().querySelectorAll('[data-action="view"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        const c = state.consultations.find(x => x.id === id);
        if (c) showDetailsModal(c);
      });
    });
    containerList().querySelectorAll('[data-action="cancel"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        cancelConsultation(id);
      });
    });
  };

  const consultationCardHtml = (c, now) => {
    const days = statusLabel(c, now);
    return `
      <article class="list-card" style="margin-bottom:12px;" data-id="${c.id}">
        <div class="card-body">
          <h3>${c.type} <span class="muted">• ${c.advisor || '—'}</span></h3>
          <div class="small-meta muted">${formatDate(c.datetime)}</div>
          <p>Status: <strong>${c.status || 'Scheduled'}</strong> • ${days}</p>
          <div class="form-actions">
            <button class="btn btn-secondary" data-action="view" data-id="${c.id}">View Details</button>
            <button class="btn btn-secondary" data-action="cancel" data-id="${c.id}">Cancel Consultation</button>
          </div>
        </div>
      </article>
    `;
  };

  const cancelConsultation = (id) => {
    // Update storage and reload from source of truth
    const all = getFromStorage('consultations') || [];
    const globalIdx = all.findIndex(c => c.id === id);
    if (globalIdx === -1) return;
    all[globalIdx].status = 'Cancelled';
    saveToStorage('consultations', all);

    showSuccess('Consultation cancelled');
    // Reload and re-render to reflect changes
    if (typeof reloadConsultations === 'function') reloadConsultations();
  };

  /* ---------- Calendar ---------- */
  const renderCalendar = () => {
    const root = containerCalendar();
    if (!root) return;
    root.innerHTML = '';

    // Header
    const header = document.createElement('div');
    header.className = 'calendar-header';
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';
    header.style.marginBottom = '8px';

    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const title = document.createElement('div');
    title.innerHTML = `<strong>${monthNames[state.month]} ${state.year}</strong>`;

    const nav = document.createElement('div');
    nav.innerHTML = `
      <button id="cal-prev" class="btn btn-secondary">◀</button>
      <button id="cal-today" class="btn btn-secondary">Today</button>
      <button id="cal-next" class="btn btn-secondary">▶</button>
    `;

    header.appendChild(title);
    header.appendChild(nav);
    root.appendChild(header);

    // Weekday row
    const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(7, 1fr)';
    grid.style.gap = '6px';

    weekdays.forEach(w => {
      const cell = document.createElement('div');
      cell.className = 'calendar-weekday muted';
      cell.style.textAlign = 'center';
      cell.textContent = w;
      grid.appendChild(cell);
    });

    // Dates
    const firstDay = new Date(state.year, state.month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(state.year, state.month + 1, 0).getDate();

    // Fill blanks
    for (let i=0;i<startOffset;i++){
      const blank = document.createElement('div');
      blank.className = 'calendar-cell empty';
      grid.appendChild(blank);
    }

    const today = new Date();
    for (let d=1; d<=daysInMonth; d++){
      const date = new Date(state.year, state.month, d);
      const cell = document.createElement('div');
      cell.className = 'calendar-cell';
      cell.style.border = '1px solid var(--muted)';
      cell.style.padding = '8px';
      cell.style.minHeight = '80px';
      const headerDay = document.createElement('div');
      headerDay.style.display = 'flex';
      headerDay.style.justifyContent = 'space-between';
      headerDay.style.alignItems = 'center';
      headerDay.innerHTML = `<div><strong>${d}</strong></div>`;

      // mark today
      if (daysBetween(date, today) === 0) {
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = 'Today';
        headerDay.appendChild(badge);
      }

      cell.appendChild(headerDay);

      // Consultations for this date
      const list = document.createElement('div');
      list.className = 'calendar-day-list';
      const items = state.consultations.filter(c => {
        return c.datetime.getFullYear() === date.getFullYear() && c.datetime.getMonth() === date.getMonth() && c.datetime.getDate() === date.getDate();
      });

      if (items.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'muted';
        empty.style.fontSize = '13px';
        empty.textContent = '';
        list.appendChild(empty);
      } else {
        items.forEach(it => {
          const itEl = document.createElement('div');
          itEl.style.marginTop = '6px';
          itEl.innerHTML = `<div><strong>${it.type}</strong> • ${it.advisor || ''} <div class="muted" style="font-size:12px">${it.time} • ${it.status}</div></div>`;
          list.appendChild(itEl);
        });
        // highlight cell border
        cell.style.boxShadow = '0 0 0 2px rgba(0,123,255,0.06)';
      }

      cell.appendChild(list);

      // click to view details
      cell.addEventListener('click', () => {
        const itemsOnDate = state.consultations.filter(c => c.datetime.getFullYear() === date.getFullYear() && c.datetime.getMonth() === date.getMonth() && c.datetime.getDate() === date.getDate());
        if (itemsOnDate.length === 0) return;
        if (itemsOnDate.length === 1) showDetailsModal(itemsOnDate[0]);
        else showDetailsModal({ group: itemsOnDate });
      });

      grid.appendChild(cell);
    }

    root.appendChild(grid);

    // Wire nav
    document.getElementById('cal-prev').addEventListener('click', () => { changeMonth(-1); });
    document.getElementById('cal-next').addEventListener('click', () => { changeMonth(1); });
    document.getElementById('cal-today').addEventListener('click', () => { const t = new Date(); state.month = t.getMonth(); state.year = t.getFullYear(); renderCalendar(); });
  };

  const changeMonth = (offset) => {
    state.month += offset;
    if (state.month < 0) { state.month = 11; state.year -= 1; }
    if (state.month > 11) { state.month = 0; state.year += 1; }
    renderCalendar();
  };

  /* Modal for details */
  const showDetailsModal = (consult) => {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.style.position = 'fixed';
    modal.style.left = '0'; modal.style.top = '0'; modal.style.right = '0'; modal.style.bottom = '0';
    modal.style.background = 'rgba(0,0,0,0.4)'; modal.style.zIndex = '10000';
    modal.style.display = 'flex'; modal.style.alignItems = 'center'; modal.style.justifyContent = 'center';

    const dialog = document.createElement('section');
    dialog.className = 'dialog dialog-large';
    dialog.style.maxWidth = '720px';
    dialog.innerHTML = generateModalContent(consult);

    modal.appendChild(dialog);
    document.body.appendChild(modal);

    // Close on overlay click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    // Wire close and actions
    const closeBtn = dialog.querySelector('[data-action="close"]');
    if (closeBtn) closeBtn.addEventListener('click', () => modal.remove());
    dialog.querySelectorAll('[data-action="cancel"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        cancelConsultation(id);
        modal.remove();
      });
    });
  };

  const generateModalContent = (consult) => {
    if (consult.group) {
      // multiple items
      const itemsHtml = consult.group.map(c => `
        <article class="list-card" style="margin-bottom:8px;">
          <div class="card-body">
            <h3>${c.type} <span class="muted">• ${c.advisor || ''}</span></h3>
            <div class="muted">${formatDate(c.datetime)} • ${c.time}</div>
            <p>Status: <strong>${c.status}</strong></p>
            <div class="form-actions"><button class="btn btn-secondary" data-action="cancel" data-id="${c.id}">Cancel Consultation</button></div>
          </div>
        </article>
      `).join('');

      return `
        <header><h2>Consultations</h2></header>
        <main>${itemsHtml}</main>
        <footer class="form-actions"><button data-action="close" class="btn btn-primary">Close</button></footer>
      `;
    }

    const c = consult;
    return `
      <header><h2>${c.type} with ${c.advisor || '—'}</h2></header>
      <main>
        <p class="muted">${formatDate(c.datetime)}</p>
        <p>Status: <strong>${c.status}</strong></p>
        <p>Days left: ${statusLabel(c, new Date())}</p>
        <p>Notes: ${c.notes || '—'}</p>
      </main>
      <footer class="form-actions">
        <button data-action="cancel" data-id="${c.id}" class="btn btn-secondary">Cancel Consultation</button>
        <button data-action="close" class="btn btn-primary">Close</button>
      </footer>
    `;
  };

  // Init
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

})();
