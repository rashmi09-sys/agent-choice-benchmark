import { useState } from 'react';
function Signup({ onDone }) {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  return (<form onSubmit={e => { e.preventDefault(); if (!email.includes('@')) return setErr('Enter a valid email'); if (pw.length < 8) return setErr('Password must be at least 8 characters'); onDone(email); }}>
    <h1>Create your account</h1>
    <label>Email <input type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
    <label>Password <input type="password" value={pw} onChange={e => setPw(e.target.value)} /></label>
    {err && <p role="alert">{err}</p>}
    <button type="submit">Sign up</button></form>);
}
function Settings({ email }) {
  const [name, setName] = useState(''); const [saved, setSaved] = useState(false);
  return (<section><h1>Settings</h1><p>Signed in as {email}</p>
    <label>Display name <input value={name} onChange={e => { setName(e.target.value); setSaved(false); }} /></label>
    <button onClick={() => setSaved(true)}>Save</button>{saved && <p role="status">Saved</p>}</section>);
}
export default function App() { const [user, setUser] = useState(null); return user ? <Settings email={user} /> : <Signup onDone={setUser} />; }
