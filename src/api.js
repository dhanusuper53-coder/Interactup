const get = () => { try { return localStorage.getItem('iu-token') || ''; } catch { return ''; } };
let token = get();
export const setToken = t => { token = t; try { localStorage.setItem('iu-token', t); } catch {} };
export async function api(url, method = 'GET', body) {
  const res = await fetch('/api' + url, {
    method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
