import React, { useState, useEffect } from 'react';
import API from '../api.js';

export default function PaymentStatusReport() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.get('/reports/payment-status')
      .then(res => setPayments(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = payments.filter(p =>
    p.CustomerName.toLowerCase().includes(search.toLowerCase()) ||
    p.ProductName.toLowerCase().includes(search.toLowerCase())
  );

  const totalPaid = filtered.reduce((sum, p) => sum + Number(p.PaymentAmount), 0);

  return (
    <div>
      <h2 className="text-2xl font-bold text-orange-400 mb-6">Payment Status Report</h2>

      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow p-6 mb-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <input
            type="text"
            placeholder="Search by customer or product..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-gray-800 border border-gray-600 text-white rounded-lg px-4 py-2 w-full md:w-80 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-500"
          />
          <div className="text-right">
            <p className="text-sm text-gray-500">Total Payments</p>
            <p className="text-2xl font-bold text-green-400">{totalPaid.toLocaleString()} RWF</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow overflow-x-auto">
        {loading ? (
          <p className="text-center py-6 text-orange-400">Loading...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-black border-b border-orange-500">
              <tr>
                <th className="px-4 py-3 text-left text-orange-400">#</th>
                <th className="px-4 py-3 text-left text-orange-400">Customer Name</th>
                <th className="px-4 py-3 text-left text-orange-400">Product Name</th>
                <th className="px-4 py-3 text-left text-orange-400">Payment Amount</th>
                <th className="px-4 py-3 text-left text-orange-400">Payment Method</th>
                <th className="px-4 py-3 text-left text-orange-400">Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-6 text-gray-500">No payment records found</td></tr>
              ) : filtered.map((p, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-800'}>
                  <td className="px-4 py-3 text-gray-300">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-white">{p.CustomerName}</td>
                  <td className="px-4 py-3 text-gray-300">{p.ProductName}</td>
                  <td className="px-4 py-3 font-semibold text-green-400">
                    {Number(p.PaymentAmount).toLocaleString()} RWF
                  </td>
                  <td className="px-4 py-3">
                    <span className="bg-orange-900 text-orange-300 px-2 py-0.5 rounded-full text-xs font-medium">
                      {p.PaymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-300">{p.PaymentDate?.split('T')[0]}</td>
                </tr>
              ))}
              {filtered.length > 0 && (
                <tr className="bg-gray-950 font-bold border-t border-gray-700">
                  <td colSpan="3" className="px-4 py-3 text-right text-gray-400">Total Paid:</td>
                  <td className="px-4 py-3 text-green-400">{totalPaid.toLocaleString()} RWF</td>
                  <td colSpan="2"></td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
