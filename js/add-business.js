const db = window.arewabizSupabase;
const form = document.getElementById('business-form');
const message = document.getElementById('form-message');
document.getElementById('year').textContent = new Date().getFullYear();
form.addEventListener('submit', async e => {
  e.preventDefault(); message.textContent = 'Checking your sign-in…';
  const {data:{user}} = await db.auth.getUser();
  if (!user) { message.textContent = 'Please sign in first, then return to this form.'; return; }
  const f = new FormData(form);
  message.textContent = 'Submitting listing…';
  const {error} = await db.from('businesses').insert({
    owner_id:user.id, business_name:f.get('business_name').trim(),
    category_name_input:f.get('category').trim(), town:f.get('town').trim(),
    state:f.get('state').trim(), phone:f.get('phone').trim(),
    whatsapp:f.get('whatsapp').trim() || null, address:f.get('address').trim() || null,
    description:f.get('description').trim() || null
  });
  message.textContent = error ? error.message : 'Submitted successfully. Your listing is pending administrator approval.';
  if (!error) form.reset();
});
