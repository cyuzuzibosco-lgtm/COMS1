import React, { useState, useEffect } from 'react';
import API from '../api.js';

export default function DailyOrderReport() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [report, setReport] = useState({ date: today, orders: [] });
  const [loading, setLoading] = useState(false);

  const fetchReport = async (d) => {
    setLoading(true);
    try {
      const res = await API.get(`/reports/daily-orders?date=${d}`);
      setReport(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(today); }, []);

  const handleSearch = e => {
    e.preventDefault();
    fetchReport(date);
  };

  const totalRevenue = report.orders.reduce((sum, o) => sum + Number(o.TotalAmount), 0);

  return (
    <div>
      <h2 className="text-2xl font-bold text-orange-400 mb-6">Daily Customer Order Report</h2>

      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow p-6 mb-6">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Select Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
          </div>
          <button type="submit"
            className="bg-orange-500 hover:bg-orange-400 text-black px-6 py-2 rounded-lg font-medium transition-colors">
            Generate Report
          </button>
        </form>
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow p-6 mb-4">
        <div className="flex flex-wrap justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-300">
              Orders for: <span className="text-orange-400">{report.date}</span>
            </h3>
            <p className="text-sm text-gray-500">{report.orders.length} order(s) found</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Total Revenue</p>
            <p className="text-2xl font-bold text-green-400">{totalRevenue.toLocaleString()} RWF</p>
          </div>
        </div>

        {loading ? (
          <p className="text-center py-6 text-orange-400">Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-black border-b border-orange-500">
                <tr>
                  <th className="px-4 py-3 text-left text-orange-400">#</th>
                  <th className="px-4 py-3 text-left text-orange-400">Customer Name</th>
                  <th className="px-4 py-3 text-left text-orange-400">Phone</th>
                  <th className="px-4 py-3 text-left text-orange-400">Address</th>
                  <th className="px-4 py-3 text-left text-orange-400">Product</th>
                  <th className="px-4 py-3 text-left text-orange-400">Qty</th>
                  <th className="px-4 py-3 text-left text-orange-400">Unit Price</th>
                  <th className="px-4 py-3 text-left text-orange-400">Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {report.orders.length === 0 ? (
                  <tr><td colSpan="8" className="text-center py-6 text-gray-500">No orders for this date</td></tr>
                ) : report.orders.map((o, i) => (
                  <tr key={o.OrderID} className={i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-800'}>
                    <td className="px-4 py-3 text-gray-300">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-white">{o.CustomerName}</td>
                    <td className="px-4 py-3 text-gray-300">{o.PhoneNumber}</td>
                    <td className="px-4 py-3 text-gray-300">{o.Address}</td>
                    <td className="px-4 py-3 text-gray-300">{o.ProductName}</td>
                    <td className="px-4 py-3 text-gray-300">{o.OrderedQuantity}</td>
                    <td className="px-4 py-3 text-gray-300">{Number(o.UnitPrice).toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-orange-400">{Number(o.TotalAmount).toLocaleString()}</td>
                  </tr>
                ))}
                {report.orders.length > 0 && (
                  <tr className="bg-gray-950 font-bold border-t border-gray-700">
                    <td colSpan="7" className="px-4 py-3 text-right text-gray-400">Grand Total:</td>
                    <td className="px-4 py-3 text-green-400">{totalRevenue.toLocaleString()} RWF</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
