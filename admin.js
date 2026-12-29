(() => {
  const db = window.arewabizSupabase;
  const message = document.getElementById('page-message');
  const content = document.getElementById('dashboard-content');
  const rows = document.getElementById('business-rows');
  const filter = document.getElementById('status-filter');
  let businesses = [];

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[ch]);

  function showMessage(text, error = false) {
    message.textContent = text;
    message.classList.toggle('error', error);
    message.hidden = false;
  }

  function renderStats() {
    document.getElementById('total-count').textContent = businesses.length;
    document.getElementById('pending-count').textContent = businesses.filter(x => x.status === 'pending').length;
    document.getElementById('approved-count').textContent = businesses.filter(x => x.status === 'approved').length;
    document.getElementById('rejected-count').textContent = businesses.filter(x => x.status === 'rejected').length;
  }

  function renderRows() {
    const selected = filter.value;
    const shown = selected === 'all' ? businesses : businesses.filter(x => x.status === selected);
    if (!shown.length) {
      rows.innerHTML = '<tr><td colspan="6" class="empty">No registrations found in this view.</td></tr>';
      return;
    }
    rows.innerHTML = shown.map(b => {
      const location = [b.town, b.state].filter(Boolean).join(', ') || '—';
      const category = b.category_name_input || b.category_name || 'Uncategorised';
      const date = b.created_at ? new Date(b.created_at).toLocaleDateString() : '—';
      const actions = b.status === 'pending'
        ? `<div class="actions"><button class="button" data-id="${esc(b.id)}" data-status="approved">Approve</button><button class="button reject" data-id="${esc(b.id)}" data-status="rejected">Reject</button></div>`
        : '—';
      return `<tr>
        <td><strong>${esc(b.business_name || 'Unnamed business')}</strong><span class="muted">${esc(b.phone || '')}</span></td>
        <td>${esc(category)}</td><td>${esc(location)}</td>
        <td><span class="status ${esc(b.status || 'pending')}">${esc(b.status || 'pending')}</span></td>
        <td>${esc(date)}</td><td>${actions}</td>
      </tr>`;
    }).join('');
  }

  async function loadBusinesses() {
    showMessage('Loading business registrations…');
    const { data, error } = await db.from('businesses')
      .select('id,business_name,category_name_input,town,state,phone,status,created_at')
      .order('created_at', { ascending: false });
    if (error) {
      showMessage('Could not load businesses: ' + error.message + '. Check that the administrator SQL policies have been applied.', true);
      return;
    }
    businesses = data || [];
    renderStats();
    renderRows();
    showMessage('Dashboard data loaded.');
  }

  async function checkAdmin() {
    if (!db) {
      showMessage('Supabase did not initialise. Check that config.js loads before admin.js.', true);
      return;
    }
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError || !user) {
      location.replace('login.html?next=admin.html');
      return;
    }
    const { data: profile, error: profileError } = await db
      .from('profiles').select('role').eq('id', user.id).single();
    if (profileError || profile?.role !== 'admin') {
      showMessage('Access denied. This account is not assigned the administrator role.', true);
      return;
    }
    document.getElementById('admin-email').textContent = user.email || 'Administrator';
    content.hidden = false;
    await loadBusinesses();
  }

  rows.addEventListener('click', async event => {
    const button = event.target.closest('button[data-id][data-status]');
    if (!button) return;
    const id = button.dataset.id;
    const status = button.dataset.status;
    if (!confirm(`Are you sure you want to mark this business as ${status}?`)) return;
    button.disabled = true;
    const { error } = await db.from('businesses').update({ status }).eq('id', id);
    if (error) {
      showMessage('Update failed: ' + error.message, true);
      button.disabled = false;
      return;
    }
    businesses = businesses.map(b => b.id === id ? { ...b, status } : b);
    renderStats();
    renderRows();
    showMessage(`Business ${status}.`);
  });

  filter.addEventListener('change', renderRows);
  document.getElementById('refresh-button').addEventListener('click', loadBusinesses);
  document.getElementById('signout-button').addEventListener('click', async () => {
    await db.auth.signOut();
    location.replace('login.html');
  });
  checkAdmin();
})();
