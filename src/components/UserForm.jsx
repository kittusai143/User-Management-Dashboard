import React, { useState, useEffect } from 'react';

export default function UserForm({ initial, onCancel, onSave }) {
const [form, setForm] = useState({ firstName: '', lastName: '', email: '', department: '' });
const [errors, setErrors] = useState({});


useEffect(() => { 
    if (initial) setForm(initial); 
    else setForm({ firstName: '', lastName: '', email: '', department: '' }); 
}, [initial]);


function validate() {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.department.trim()) e.department = 'Department is required';
    setErrors(e);
    return Object.keys(e).length === 0;
}


function handleChange(e) {
    const { name, value } = e.target;
    setForm(s => ({ ...s, [name]: value }));
}


function submit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSave(form);
}


return (
<form className="user-form" onSubmit={submit}>
    <div className="form-row">
        <label>First Name</label>
        <input name="firstName" value={form.firstName} onChange={handleChange} />
        {errors.firstName && <small className="error">{errors.firstName}</small>}
    </div>
    <div className="form-row">
        <label>Last Name</label>
        <input name="lastName" value={form.lastName} onChange={handleChange} />
        {errors.lastName && <small className="error">{errors.lastName}</small>}
    </div>
    <div className="form-row">
        <label>Email</label>
        <input name="email" value={form.email} onChange={handleChange} />
        {errors.email && <small className="error">{errors.email}</small>}
    </div>
    <div className="form-row">
        <label>Department</label>
        <input name="department" value={form.department} onChange={handleChange} />
        {errors.department && <small className="error">{errors.department}</small>}
    </div>
    <div className="form-actions">
        <button type="button" className="btn secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn primary">Save</button>
    </div>
</form>
);
}