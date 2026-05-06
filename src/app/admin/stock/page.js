'use client';
import { useState, useEffect } from 'react';

export default function StockPage() {
  const [ingredients, setIngredients] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState({ ingredient_id: '', type: 'in', qty: '', note: '' });

  const load = () => {
    fetch('/api/stock').then(r => r.json()).then(d => { setIngredients(d.ingredients || []); setAlerts(d.alerts || []); });
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch('/api/stock', { method: 'POST', body: JSON.stringify(form) });
    setForm({ ingredient_id: '', type: 'in', qty: '', note: '' });
    load();
  };

  return (
    <div>
      <h2 className="font-bold text-lg mb-4">📦 库存管理</h2>
      {alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 p-3 rounded-lg mb-4">
          <span className="text-red-600 font-bold">⚠️ 库存不足警告：</span>
          {alerts.map(a => <span key={a.name} className="text-red-500 text-sm ml-2">{a.name}({a.stock_qty}/{a.alert_threshold})</span>)}
        </div>
      )}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="col-span-2">
          <table className="w-full bg-white rounded-lg shadow-sm">
            <thead className="bg-gray-50"><tr>
              <th className="p-2 text-left">食材</th><th className="p-2 text-left">库存</th><th className="p-2 text-left">单位</th>
              <th className="p-2 text-left">预警线</th><th className="p-2 text-left">供应商</th>
            </tr></thead>
            <tbody>
              {ingredients.map(i => (
                <tr key={i.id} className={`border-t ${i.stock_qty < i.alert_threshold ? 'bg-red-50' : ''}`}>
                  <td className="p-2">{i.name}</td>
                  <td className={`p-2 font-bold ${i.stock_qty < i.alert_threshold ? 'text-red-600' : ''}`}>{i.stock_qty}</td>
                  <td className="p-2">{i.unit}</td>
                  <td className="p-2">{i.alert_threshold}</td>
                  <td className="p-2 text-sm text-gray-500">{i.supplier_name || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg shadow-sm space-y-3">
          <h3 className="font-bold">记录出入库</h3>
          <select className="w-full border rounded p-2" value={form.ingredient_id} onChange={e => setForm(f => ({ ...f, ingredient_id: e.target.value }))} required>
            <option value="">选择食材</option>
            {ingredients.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <select className="w-full border rounded p-2" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            <option value="in">入库</option><option value="out">出库</option><option value="waste">报损</option>
          </select>
          <input className="w-full border rounded p-2" type="number" placeholder="数量" value={form.qty} onChange={e => setForm(f => ({ ...f, qty: e.target.value }))} required />
          <input className="w-full border rounded p-2" placeholder="备注" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
          <button className="w-full bg-orange-500 text-white p-2 rounded-lg font-bold">提交</button>
        </form>
      </div>
    </div>
  );
}
