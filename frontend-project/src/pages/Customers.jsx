import React, { useState, useEffect } from 'react';
import API from '../api.js';

const empty = { CustomerName: '', PhoneNumber: '', Address: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchCustomers = () =>
    API.get('/customers').then(res => setCustomers(res.data));

  useEffect(() => { fetchCustomers(); }, []);

  const notify = (m, isError = false) => {
    isError ? setError(m) : setMsg(m);
    setTimeout(() => { setMsg(''); setError(''); }, 3000);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editId) {
        await API.put(`/customers/${editId}`, form);
        notify('Customer updated successfully');
        setEditId(null);
      } else {
        await API.post('/customers', form);
        notify('Customer added successfully');
      }
      setForm(empty);
      fetchCustomers();
    } catch (err) {
      notify(err.response?.data?.message || 'Error saving customer', true);
    }
  };

  const handleEdit = c => {
    setEditId(c.CustomerID);
    setForm({ CustomerName: c.CustomerName, PhoneNumber: c.PhoneNumber, Address: c.Address });
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this customer?')) return;
    await API.delete(`/customers/${id}`);
    notify('Customer deleted');
    fetchCustomers();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-orange-400 mb-6">Customers</h2>

      {msg && <div className="mb-4 p-3 bg-green-900 border border-green-500 text-green-300 rounded-lg">{msg}</div>}
      {error && <div className="mb-4 p-3 bg-red-900 border border-red-500 text-red-300 rounded-lg">{error}</div>}

      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-orange-400 mb-4">
          {editId ? 'Edit Customer' : 'Add New Customer'}
        </h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Customer Name</label>
            <input
              type="text" required
              value={form.CustomerName}
              onChange={e => setForm({ ...form, CustomerName: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
              placeholder="Full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Phone Number</label>
            <input
              type="text" required
              value={form.PhoneNumber}
              onChange={e => setForm({ ...form, PhoneNumber: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
              placeholder="e.g. 0788000000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
            <input
              type="text" required
              value={form.Address}
              onChange={e => setForm({ ...form, Address: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
              placeholder="City / District"
            />
          </div>
          <div className="md:col-span-3 flex gap-3">
            <button type="submit"
              className="bg-orange-500 hover:bg-orange-400 text-black px-6 py-2 rounded-lg font-medium transition-colors">
              {editId ? 'Update Customer' : 'Add Customer'}
            </button>
            {editId && (
              <button type="button" onClick={() => { setEditId(null); setForm(empty); }}
                className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-black border-b border-orange-500">
            <tr>
              <th className="px-4 py-3 text-left text-orange-400">#</th>
              <th className="px-4 py-3 text-left text-orange-400">Customer Name</th>
              <th className="px-4 py-3 text-left text-orange-400">Phone Number</th>
              <th className="px-4 py-3 text-left text-orange-400">Address</th>
              <th className="px-4 py-3 text-left text-orange-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr><td colSpan="5" className="text-center py-6 text-gray-500">No customers found</td></tr>
            ) : customers.map((c, i) => (
              <tr key={c.CustomerID} className={i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-800'}>
                <td className="px-4 py-3 text-gray-300">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-white">{c.CustomerName}</td>
                <td className="px-4 py-3 text-gray-300">{c.PhoneNumber}</td>
                <td className="px-4 py-3 text-gray-300">{c.Address}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleEdit(c)}
                    className="bg-orange-500 hover:bg-orange-400 text-black px-3 py-1 rounded text-xs font-medium">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(c.CustomerID)}
                    className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded text-xs font-medium">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
