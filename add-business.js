const db = window.arewabizSupabase;
const form = document.getElementById('business-form');
const message = document.getElementById('form-message');
const button = form.querySelector('button[type="submit"]');

document.getElementById('year').textContent = new Date().getFullYear();

async function currentUser() {
  const { data } = await db.auth.getSession();
  return data.session ? data.session.user : null;
}

currentUser().then(user => {
  if (!user) message.textContent = 'Please sign in first (tap "Business login").';
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  message.textContent = 'Submitting…';

  try {
    const user = await currentUser();
    if (!user) {
      message.textContent = 'Please sign in first (tap "Business login").';
      return;
    }

    const value = name => form.elements[name].value.trim();

    const { error } = await db.from('businesses').insert({
      owner_id: user.id,
      business_name: value('business_name'),
      category_name_input: value('category'),
      town: value('town'),
      state: value('state'),
      phone: value('phone'),
      whatsapp: value('whatsapp') || null,
      address: value('address') || null,
      description: value('description') || null,
      status: 'pending'
    });

    if (error) {
      message.textContent = 'Submission failed: ' + error.message;
      return;
    }

    form.reset();
    message.textContent = 'Submitted! Your business will appear after an administrator approves it.';
  } catch (err) {
    message.textContent = err.message || 'Submission failed. Try again.';
  } finally {
    button.disabled = false;
  }
});
