'use client';
import { useState, useEffect } from 'react';

export default function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => { fetch('/api/menu').then(r => r.json()).then(setMenu); }, []);

  const add = (item) => {
    setCart(c => { const e = c.find(i => i.id === item.id); return e ? c.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { ...item, qty: 1 }]; });
  };

  const submit = async () => {
    if (!cart.length) return;
    await fetch('/api/orders', { method: 'POST', body: JSON.stringify({ table_id: 1, items: cart }) });
    setCart([]); alert('下单成功！');
  };

  const catMenu = {};
  menu.forEach(m => { if (!catMenu[m.category_name]) catMenu[m.category_name] = []; catMenu[m.category_name].push(m); });

  return (
    <div className="max-w-lg mx-auto p-4">
      <h1 className="text-2xl font-bold text-orange-600 mb-4">🍽️ 扫码点餐</h1>
      {Object.entries(catMenu).map(([cat, items]) => (
        <div key={cat} className="mb-4">
          <h3 className="font-semibold text-gray-700 mb-2">{cat}</h3>
          <div className="space-y-2">
            {items.map(m => (
              <div key={m.id} onClick={() => add(m)}
                className="flex justify-between bg-white p-3 rounded-lg border items-center cursor-pointer active:bg-orange-50">
                <div><div className="font-medium">{m.name}</div><div className="text-xs text-gray-400">{m.description}</div></div>
                <div className="text-orange-500 font-bold">¥{m.price}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 max-w-lg mx-auto">
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold">{cart.reduce((s, i) => s + i.qty, 0)} 件菜品</span>
            <span className="text-orange-500 font-bold">¥{cart.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}</span>
          </div>
          <button onClick={submit} className="w-full bg-orange-500 text-white p-3 rounded-lg font-bold">提交订单</button>
        </div>
      )}
    </div>
  );
}
