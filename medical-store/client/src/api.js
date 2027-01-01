export const labels = { name: 'Store name', owner: 'Owner name', about: 'Owner description', dl: 'Drug licence no.', valid: 'Licence valid until', gst: 'GSTIN', pharm: 'Pharmacist name', reg: 'Pharmacist registration no.', contact: 'Address, phone and timings' };

export async function api(url, method = 'GET', body) {
  const res = await fetch('/api' + url, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sessionStorage.getItem('token') } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed. Try again later.'), { status: res.status });
  return data;
}
