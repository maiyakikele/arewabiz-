const db = window.arewabizSupabase;
const grid = document.getElementById('business-grid');
const statusEl = document.getElementById('status');
const categoryFilter = document.getElementById('category-filter');
const locationFilter = document.getElementById('location-filter');
let allBusinesses = [];

document.getElementById('year').textContent = new Date().getFullYear();

function escapeHtml(value='') {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function normalizePhone(value='') { return String(value).replace(/[^+\d]/g, ''); }
function render(list) {
  grid.innerHTML = '';
  document.getElementById('result-count').textContent = `${list.length} listing${list.length === 1 ? '' : 's'}`;
  if (!list.length) { grid.innerHTML = '<div class="empty">No approved listings match your search yet. Check back soon or add your business.</div>'; return; }
  list.forEach(b => {
    const card = document.createElement('article');
    card.className = 'business-card';
    const phone = normalizePhone(b.whatsapp || b.phone);
    card.innerHTML = `<div class="card-top"><span class="category-tag">${escapeHtml(b.category_name || 'Local business')}</span><span class="verified">Approved</span></div>
      <h3>${escapeHtml(b.business_name)}</h3><p class="muted">${escapeHtml([b.town,b.state].filter(Boolean).join(', '))}</p>
      <p>${escapeHtml((b.description || 'Contact this business to learn more.').slice(0,125))}</p>
      <div class="card-actions"><a href="tel:${escapeHtml(normalizePhone(b.phone))}">Call</a>${phone ? `<a target="_blank" rel="noopener" href="https://wa.me/${phone.replace(/^\+/, '')}">WhatsApp</a>` : ''}</div>`;
    grid.appendChild(card);
  });
}
function applyFilters() {
  const q = document.getElementById('search-input').value.trim().toLowerCase();
  const cat = categoryFilter.value, loc = locationFilter.value;
  render(allBusinesses.filter(b => {
    const hay = [b.business_name,b.description,b.category_name,b.town,b.state].join(' ').toLowerCase();
    return (!q || hay.includes(q)) && (!cat || b.category_name === cat) && (!loc || `${b.town}, ${b.state}` === loc);
  }));
}
async function loadDirectory() {
  statusEl.textContent = 'Loading approved business listings…';
  const {data, error} = await db.from('businesses')
    .select('id,business_name,description,phone,whatsapp,town,state,categories(category_name)')
    .eq('status','approved').order('business_name');
  if (error) {
    statusEl.textContent = 'The directory database is not ready yet. Complete the SQL setup in the project package, then refresh this page.';
    console.error(error); return;
  }
  allBusinesses = (data || []).map(b => ({...b, category_name: b.categories?.category_name || 'Other'}));
  const cats = [...new Set(allBusinesses.map(b => b.category_name))].sort();
  const locs = [...new Set(allBusinesses.map(b => `${b.town}, ${b.state}`))].sort();
  cats.forEach(c => categoryFilter.add(new Option(c,c)));
  locs.forEach(l => locationFilter.add(new Option(l,l)));
  statusEl.textContent = '';
  applyFilters();
}
document.getElementById('search-form').addEventListener('submit', e => {e.preventDefault(); applyFilters();});
document.getElementById('search-input').addEventListener('input', applyFilters);
categoryFilter.addEventListener('change', applyFilters);
locationFilter.addEventListener('change', applyFilters);
loadDirectory();
