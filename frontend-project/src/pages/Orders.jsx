import React, { useState, useEffect } from 'react';
import API from '../api.js';

const empty = { CustomerID: '', ProductName: '', OrderedQuantity: '', UnitPrice: '', OrderDate: '' };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchAll = () => {
    API.get('/orders').then(res => setOrders(res.data));
    API.get('/customers').then(res => setCustomers(res.data));
  };

  useEffect(() => { fetchAll(); }, []);

  const notify = (m, isError = false) => {
    isError ? setError(m) : setMsg(m);
    setTimeout(() => { setMsg(''); setError(''); }, 3000);
  };

  const total = form.OrderedQuantity && form.UnitPrice
    ? (parseFloat(form.OrderedQuantity) * parseFloat(form.UnitPrice)).toFixed(2)
    : '0.00';

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editId) {
        await API.put(`/orders/${editId}`, form);
        notify('Order updated successfully');
        setEditId(null);
      } else {
        await API.post('/orders', form);
        notify('Order added successfully');
      }
      setForm(empty);
      fetchAll();
    } catch (err) {
      notify(err.response?.data?.message || 'Error saving order', true);
    }
  };

  const handleEdit = o => {
    setEditId(o.OrderID);
    setForm({
      CustomerID: o.CustomerID,
      ProductName: o.ProductName,
      OrderedQuantity: o.OrderedQuantity,
      UnitPrice: o.UnitPrice,
      OrderDate: o.OrderDate?.split('T')[0] || '',
    });
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this order?')) return;
    await API.delete(`/orders/${id}`);
    notify('Order deleted');
    fetchAll();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-orange-400 mb-6">Orders</h2>

      {msg && <div className="mb-4 p-3 bg-green-900 border border-green-500 text-green-300 rounded-lg">{msg}</div>}
      {error && <div className="mb-4 p-3 bg-red-900 border border-red-500 text-red-300 rounded-lg">{error}</div>}

      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-orange-400 mb-4">
          {editId ? 'Edit Order' : 'Add New Order'}
        </h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Customer</label>
            <select required value={form.CustomerID}
              onChange={e => setForm({ ...form, CustomerID: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500">
              <option value="">-- Select Customer --</option>
              {customers.map(c => (
                <option key={c.CustomerID} value={c.CustomerID}>{c.CustomerName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Product Name</label>
            <input type="text" required value={form.ProductName}
              onChange={e => setForm({ ...form, ProductName: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
              placeholder="Product name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Ordered Quantity</label>
            <input type="number" min="1" required value={form.OrderedQuantity}
              onChange={e => setForm({ ...form, OrderedQuantity: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
              placeholder="Qty" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Unit Price (RWF)</label>
            <input type="number" min="0" step="0.01" required value={form.UnitPrice}
              onChange={e => setForm({ ...form, UnitPrice: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
              placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Order Date</label>
            <input type="date" required value={form.OrderDate}
              onChange={e => setForm({ ...form, OrderDate: e.target.value })}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Total Amount (RWF)</label>
            <input type="text" readOnly value={total}
              className="w-full bg-gray-700 border border-gray-600 text-orange-400 font-semibold rounded-lg px-3 py-2" />
          </div>
          <div className="md:col-span-3 flex gap-3">
            <button type="submit"
              className="bg-orange-500 hover:bg-orange-400 text-black px-6 py-2 rounded-lg font-medium transition-colors">
              {editId ? 'Update Order' : 'Add Order'}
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
              <th className="px-4 py-3 text-left text-orange-400">Qty</th>
              <th className="px-4 py-3 text-left text-orange-400">Unit Price</th>
              <th className="px-4 py-3 text-left text-orange-400">Total</th>
              <th className="px-4 py-3 text-left text-orange-400">Date</th>
              <th className="px-4 py-3 text-left text-orange-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan="8" className="text-center py-6 text-gray-500">No orders found</td></tr>
            ) : orders.map((o, i) => (
              <tr key={o.OrderID} className={i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-800'}>
                <td className="px-4 py-3 text-gray-300">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-white">{o.CustomerName}</td>
                <td className="px-4 py-3 text-gray-300">{o.ProductName}</td>
                <td className="px-4 py-3 text-gray-300">{o.OrderedQuantity}</td>
                <td className="px-4 py-3 text-gray-300">{Number(o.UnitPrice).toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold text-orange-400">{Number(o.TotalAmount).toLocaleString()}</td>
                <td className="px-4 py-3 text-gray-300">{o.OrderDate?.split('T')[0]}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleEdit(o)}
                    className="bg-yellow-500 hover:bg-yellow-400 text-black px-3 py-1 rounded text-xs font-medium">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(o.OrderID)}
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
