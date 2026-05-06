'use client';
import { useState, useEffect } from 'react';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  useEffect(() => { fetch('/api/suppliers').then(r => r.json()).then(setSuppliers); }, []);

  return (
    <div>
      <h2 className="font-bold text-lg mb-4">🏭 供应商管理</h2>
      <table className="w-full bg-white rounded-lg shadow-sm">
        <thead className="bg-gray-50"><tr><th className="p-3 text-left">名称</th><th className="p-3 text-left">联系人</th><th className="p-3 text-left">电话</th></tr></thead>
        <tbody>
          {suppliers.map(s => (
            <tr key={s.id} className="border-t"><td className="p-3">{s.name}</td><td className="p-3">{s.contact || '-'}</td><td className="p-3">{s.phone || '-'}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
