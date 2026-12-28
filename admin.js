
const db = window.arewabizSupabase;

const message = document.getElementById('dashboard-message');
const businessList = document.getElementById('business-list');
const searchInput = document.getElementById('search-input');

let businesses = [];
let activeFilter = 'all';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function showMessage(text) {
  message.textContent = text;
}

function updateCounts() {
  document.getElementById('total-count').textContent = businesses.length;
  document.getElementById('pending-count').textContent =
    businesses.filter(b => b.status === 'pending').length;
  document.getElementById('approved-count').textContent =
    businesses.filter(b => b.status === 'approved').length;
  document.getElementById('rejected-count').textContent =
    businesses.filter(b => b.status === 'rejected').length;
}

function renderBusinesses() {
  const search = searchInput.value.trim().toLowerCase();

  const filtered = businesses.filter(b => {
    const matchesStatus =
      activeFilter === 'all' || b.status === activeFilter;

    const searchable = [
      b.business_name,
      b.category_name_input,
      b.town,
      b.state,
      b.phone
    ].join(' ').toLowerCase();

    return matchesStatus && searchable.includes(search);
  });

  if (!filtered.length) {
    businessList.innerHTML =
      '<div class="empty">No business listings found.</div>';
    return;
  }

  businessList.innerHTML = filtered.map(b => {
    const status = ['pending', 'approved', 'rejected'].includes(b.status)
      ? b.status
      : 'pending';

    const location = [b.town, b.state].filter(Boolean).join(', ');
    const created = b.created_at
      ? new Date(b.created_at).toLocaleString()
      : 'Date unavailable';

    const payment = [].concat(b.business_payments || [])[0];
    const paidUntil = b.paid_until
      ? new Date(b.paid_until).toLocaleDateString('en-GB')
      : 'Not yet';
    const expired = b.paid_until && new Date(b.paid_until) < new Date();

    return `
      <article class="business-card">
        <div class="business-top">
          <div>
            <h3>${escapeHtml(b.business_name)}</h3>
            <p>${escapeHtml(b.category_name_input || 'Uncategorised')}</p>
          </div>
          <span class="status ${status}">${status}</span>
        </div>

        <p><strong>Location:</strong> ${escapeHtml(location || 'Not provided')}</p>
        <p><strong>Phone:</strong> ${escapeHtml(b.phone || 'Not provided')}</p>
        <p><strong>WhatsApp:</strong> ${escapeHtml(b.whatsapp || 'Not provided')}</p>
        <p><strong>Address:</strong> ${escapeHtml(b.address || 'Not provided')}</p>
        <p><strong>Description:</strong> ${escapeHtml(b.description || 'No description')}</p>
        <p><strong>Sender:</strong> ${escapeHtml(payment?.payer_name || 'No payment details')}</p>
        <p><strong>Reference:</strong> ${escapeHtml(payment?.payment_reference || 'None')}</p>
        <p><strong>Paid until:</strong> ${escapeHtml(paidUntil)}${expired ? ' (expired)' : ''}</p>
        <p><strong>Submitted:</strong> ${escapeHtml(created)}</p>

        <div class="card-actions">
          ${status !== 'approved' ? `
            <button class="approve-button"
              data-action="approve" data-id="${escapeHtml(b.id)}">
              Approve
            </button>` : ''}

          ${status === 'approved' ? `
            <button class="approve-button"
              data-action="renew" data-id="${escapeHtml(b.id)}">
              Renew 1 year
            </button>` : ''}

          ${status !== 'rejected' ? `
            <button class="reject-button"
              data-action="reject" data-id="${escapeHtml(b.id)}">
              Reject
            </button>` : ''}

          <button class="delete-button"
            data-action="delete" data-id="${escapeHtml(b.id)}">
            Delete
          </button>
        </div>
      </article>
    `;
  }).join('');
}

async function loadBusinesses() {
  showMessage('Loading business listings...');

  const { data, error } = await db
    .from('businesses')
    .select(`
      id,
      business_name,
      description,
      category_name_input,
      phone,
      whatsapp,
      address,
      town,
      state,
      status,
      created_at,
      paid_until,
      business_payments(payer_name, payment_reference)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    showMessage('Could not load listings: ' + error.message);
    return;
  }

  businesses = data || [];
  updateCounts();
  renderBusinesses();
  showMessage(`${businesses.length} business listing(s) loaded.`);
}

async function manageBusiness(id, action) {
  const business = businesses.find(b => b.id === id);
  if (!business) return;

  if (action === 'delete') {
    if (!confirm(`Permanently delete "${business.business_name}"?`)) {
      return;
    }

    const { error } = await db
      .from('businesses')
      .delete()
      .eq('id', id);

    if (error) {
      showMessage('Delete failed: ' + error.message);
      return;
    }

    showMessage('Business listing deleted.');
  } else {
    const newStatus = action === 'reject' ? 'rejected' : 'approved';
    const changes = { status: newStatus };

    if (newStatus === 'approved') {
      if (!confirm('Have you seen the ₦2,000 in your Moniepoint account?')) {
        return;
      }
      const current = business.paid_until ? new Date(business.paid_until) : null;
      const active = current && current > new Date();
      // A new year starts today, or is added on when renewing early
      if (action === 'renew' || !active) {
        const next = active ? current : new Date();
        next.setFullYear(next.getFullYear() + 1);
        changes.paid_until = next.toISOString();
      }
    }

    const { error } = await db
      .from('businesses')
      .update(changes)
      .eq('id', id);

    if (error) {
      showMessage('Status update failed: ' + error.message);
      return;
    }

    showMessage(`Business listing ${newStatus}.`);
  }

  await loadBusinesses();
}

async function startDashboard() {
  if (!db) {
    showMessage('Supabase is not initialized. Check js/config.js.');
    return;
  }

  const { data: userData, error: userError } = await db.auth.getUser();

  if (userError || !userData.user) {
    window.location.href = '/login.html';
    return;
  }

  const { data: isAdmin, error: adminError } =
    await db.rpc('is_arewabiz_admin');

  if (adminError || isAdmin !== true) {
    showMessage('Access denied. This account is not an administrator.');
    return;
  }

  await loadBusinesses();
}

document.getElementById('refresh-button')
  .addEventListener('click', loadBusinesses);

document.getElementById('logout-button')
  .addEventListener('click', async () => {
    const { error } = await db.auth.signOut();

    if (error) {
      showMessage('Sign-out failed: ' + error.message);
      return;
    }

    window.location.href = '/login.html';
  });

searchInput.addEventListener('input', renderBusinesses);

document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;

    document.querySelectorAll('.filter').forEach(item => {
      item.classList.toggle('active', item === button);
    });

    renderBusinesses();
  });
});

businessList.addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  button.disabled = true;

  try {
    await manageBusiness(button.dataset.id, button.dataset.action);
  } finally {
    button.disabled = false;
  }
});

startDashboard();
