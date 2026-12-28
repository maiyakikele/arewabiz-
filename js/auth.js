const db = window.arewabizSupabase;
const form = document.getElementById('auth-form');
const message = document.getElementById('auth-message');
async function signUp() {
  const email = form.email.value.trim(), password = form.password.value;
  message.textContent = 'Creating account…';
  const {error} = await db.auth.signUp({email, password});
  message.textContent = error ? error.message : 'Account created. Check your email if confirmation is enabled, then sign in.';
}
document.getElementById('signup-button').addEventListener('click', signUp);
form.addEventListener('submit', async e => {
  e.preventDefault(); message.textContent = 'Signing in…';
  const {data,error} = await db.auth.signInWithPassword({email:form.email.value.trim(),password:form.password.value});
  message.textContent = error ? error.message : `Signed in as ${data.user.email}. You can now submit a business listing.`;
});
