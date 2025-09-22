import React from 'react';


function SortIcon({ dir }) {
    if (!dir) return <span className="sort">↕</span>;
    return <span className="sort">{dir === 'asc' ? '↑' : '↓'}</span>;
}


export default function UserTable({ users, onEdit, onDelete, onSort, sortBy }) {
return (
<div className="table-wrap">
    <table className="user-table">
        <thead>
            <tr>
                <th onClick={() => onSort('id')}>ID <SortIcon dir={sortBy.field === 'id' ? sortBy.dir : null} /></th>
                <th onClick={() => onSort('firstName')}>First Name <SortIcon dir={sortBy.field === 'firstName' ? sortBy.dir : null} /></th>
                <th onClick={() => onSort('lastName')}>Last Name <SortIcon dir={sortBy.field === 'lastName' ? sortBy.dir : null} /></th>
                <th onClick={() => onSort('email')}>Email <SortIcon dir={sortBy.field === 'email' ? sortBy.dir : null} /></th>
                <th onClick={() => onSort('department')}>Department <SortIcon dir={sortBy.field === 'department' ? sortBy.dir : null} /></th>
                <th>Actions</th>
            </tr>
        </thead>
    <tbody>
        {users.length === 0 && (
            <tr><td colSpan={6} style={{ textAlign: 'center' }}>No records</td></tr>
        )}
        {users.map(u => (
        <tr key={u._localId || u.id}>
        <td>{u.id}</td>
        <td>{u.firstName}</td>
        <td>{u.lastName}</td>
        <td>{u.email}</td>
        <td>{u.department}</td>
        <td>
        <button className="btn small" onClick={() => onEdit(u)}>Edit</button>
        <button className="btn small danger" onClick={() => onDelete(u)}>Delete</button>
        </td>
        </tr>
        ))}
    </tbody>
    </table>
</div>
);
}