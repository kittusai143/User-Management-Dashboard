const BASE = 'https://jsonplaceholder.typicode.com';


export async function fetchUsers() {
const res = await fetch(`${BASE}/users`);
if (!res.ok) throw new Error('Failed to fetch users');
const data = await res.json();
// JSONPlaceholder returns full user structure; map to our fields
return data.map(u => ({
id: u.id,
firstName: u.name.split(' ')[0] || '',
lastName: u.name.split(' ').slice(1).join(' ') || '',
email: u.email || '',
department: (u.company && u.company.name) || 'General'
}));
}


export async function addUser(payload) {
const res = await fetch(`${BASE}/users`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
});
if (!res.ok) throw new Error('Failed to add user');
return res.json();
}


export async function updateUser(id, payload) {
const res = await fetch(`${BASE}/users/${id}`, {
method: 'PUT',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
});
if (!res.ok) throw new Error('Failed to update user');
return res.json();
}


export async function deleteUser(id) {
const res = await fetch(`${BASE}/users/${id}`, { method: 'DELETE' });
if (!res.ok) throw new Error('Failed to delete user');
return true;
}