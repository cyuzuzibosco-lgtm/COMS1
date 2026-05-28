import React, { useState, useEffect } from 'react';
import API from '../api.js';

const empty = { OrderID: '', PaymentAmount: '', PaymentMethod: '', PaymentDate: '' };
const methods = ['Cash', 'Mobile Money', 'Bank Transfer', 'Cheque'];

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchAll = () => {
    API.get('/payments').then(res => setPayments(res.data));
    API.get('/orders').then(res => setOrders(res.data));
  };

  useEffect(() => { fetchAll(); }, []);

  const notify = (m, isError = false) => {
    isError ? setError(m) : setMsg(m);
    setTimeout(() => { setMsg(''); setError(''); }, 3000);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editId) {
        await API.put(`/payments/${editId}`, form);
        notify('Payment updated successfully');
        setEditId(null);
      } else {
        await API.post('/payments', form);
        notify('Payment recorded successfully');
      }
      setForm(empty);
      fetchAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Error saving payment', true);
    }
  };

  const handleEdit = p => {
    setEditId(p.PaymentID);
    setForm({
      OrderID: p.OrderID,
      PaymentAmount: p.PaymentAmount,
      PaymentMethod: p.PaymentMethod,
      PaymentDate: p.PaymentDate?.split('T')[0] || '',
    });
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this payment?')) return;
    await API.delete(`/payments/${id}`);
    notify('Payment deleted');
    fetchAll();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-orange-400 mb-6">Payments</h2>

      {msg && <div className="mb-4 p-3 bg-green-900 border border-green-500 text-green-300 rounded-lg">{msg}</div>}
      {error && <div className="mb-4 p-3 bg-red-900 border border-red-500 text-red-300 rounded-lg">{error}</div>}

      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-orange-400 mb-4">
          {editId ? 'Edit Payment' : 'Record New Payment'}
        </h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Order</label>
            <select required value={form.OrderID}
              onChange={e => setForm({ ...form, OrderID: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500">
              <option value="">-- Select Order --</option>
              {orders.map(o => (
                <option key={o.OrderID} value={o.OrderID}>
                  #{o.OrderID} - {o.CustomerName} | {o.ProductName} | {Number(o.TotalAmount).toLocaleString()} RWF
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Payment Amount (RWF)</label>
            <input type="number" min="0" step="0.01" required value={form.PaymentAmount}
              onChange={e => setForm({ ...form, PaymentAmount: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
              placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Payment Method</label>
            <select required value={form.PaymentMethod}
              onChange={e => setForm({ ...form, PaymentMethod: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500">
              <option value="">-- Select Method --</option>
              {methods.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Payment Date</label>
            <input type="date" required value={form.PaymentDate}
              onChange={e => setForm({ ...form, PaymentDate: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
          </div>
          <div className="md:col-span-2 flex gap-3">
            <button type="submit"
              className="bg-orange-500 hover:bg-orange-400 text-black px-6 py-2 rounded-lg font-medium transition-colors">
              {editId ? 'Update Payment' : 'Record Payment'}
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
              <th className="px-4 py-3 text-left text-orange-400">Customer</th>
              <th className="px-4 py-3 text-left text-orange-400">Product</th>
              <th className="px-4 py-3 text-left text-orange-400">Order Total</th>
              <th className="px-4 py-3 text-left text-orange-400">Paid Amount</th>
              <th className="px-4 py-3 text-left text-orange-400">Method</th>
              <th className="px-4 py-3 text-left text-orange-400">Date</th>
              <th className="px-4 py-3 text-left text-orange-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr><td colSpan="8" className="text-center py-6 text-gray-500">No payments found</td></tr>
            ) : payments.map((p, i) => (
              <tr key={p.PaymentID} className={i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-800'}>
                <td className="px-4 py-3 text-gray-300">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-white">{p.CustomerName}</td>
                <td className="px-4 py-3 text-gray-300">{p.ProductName}</td>
                <td className="px-4 py-3 text-gray-300">{Number(p.TotalAmount).toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold text-green-400">{Number(p.PaymentAmount).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className="bg-orange-900 text-orange-300 px-2 py-0.5 rounded-full text-xs font-medium">
                    {p.PaymentMethod}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-300">{p.PaymentDate?.split('T')[0]}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleEdit(p)}
                    className="bg-yellow-500 hover:bg-yellow-400 text-black px-3 py-1 rounded text-xs font-medium">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(p.PaymentID)}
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
