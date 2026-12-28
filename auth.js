const db = window.arewabizSupabase;
const form = document.getElementById('auth-form');
const message = document.getElementById('auth-message');
const submitButton = form.querySelector('button[type="submit"]');

if (!db) {
  message.textContent = 'Connection error. Please refresh the page.';
} else {
  async function signUp() {
    if (!form.reportValidity()) return;

    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;

    message.textContent = 'Creating account…';

    try {
      const { error } = await db.auth.signUp({ email, password });

      message.textContent = error
        ? error.message
        : 'Account created. Check your email if confirmation is required.';
    } catch (err) {
      message.textContent = err.message || 'Registration failed.';
    }
  }

  document.getElementById('signup-button')
    .addEventListener('click', signUp);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;

    message.textContent = 'Signing in…';
    submitButton.disabled = true;

    try {
      const { error } = await db.auth.signInWithPassword({ email, password });

      if (error) {
        message.textContent = error.message;
        return;
      }

      // Admins go to the dashboard, everyone else to the business form.
      const { data: isAdmin, error: adminError } =
        await db.rpc('is_arewabiz_admin');

      if (adminError) console.error('Admin check failed:', adminError);

      message.textContent = 'Login successful. Redirecting…';
      window.location.href =
        isAdmin === true ? '/admin.html' : '/add-business.html';

    } catch (err) {
      message.textContent = err.message || 'Unable to sign in. Try again.';
    } finally {
      submitButton.disabled = false;
    }
  });
}
