'use client';
import { useState } from 'react';

export default function Home() {
  const [view, setView] = useState('menu');
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(loginForm)
    });
    const data = await res.json();
    if (data.token) { setToken(data.token); setUser(data.user); }
    else { alert(data.error); }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-100">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-96">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-orange-600">🍽️ 智慧餐馆</h1>
            <p className="text-gray-500 mt-2">点餐·库存·报表</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input className="w-full border rounded-lg p-3" placeholder="用户名" value={loginForm.username}
              onChange={e => setLoginForm(f => ({ ...f, username: e.target.value }))} />
            <input className="w-full border rounded-lg p-3" type="password" placeholder="密码" value={loginForm.password}
              onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))} />
            <button className="w-full bg-orange-500 text-white p-3 rounded-lg font-bold hover:bg-orange-600">登录</button>
          </form>
          <div className="mt-4 space-y-2 text-center text-sm text-gray-400">
            <p>👤 客人点餐 → <a href="/menu" className="text-orange-500 underline">直接进入菜单</a></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b px-6 py-3 flex items-center justify-between">
        <span className="font-bold text-orange-600 text-lg">🍽️ 智慧餐馆</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{user?.name} ({user?.role})</span>
          <button onClick={() => { setToken(null); setUser(null); }} className="text-red-500 text-sm">退出</button>
        </div>
      </nav>
      <div className="flex">
        <aside className="w-48 bg-white shadow-sm min-h-[calc(100vh-56px)] p-4 space-y-2 text-sm">
          {[
            ['order', '📝 点餐'], ['kitchen', '👨‍🍳 后厨'],
            ['menu-mgmt', '📋 菜品管理'], ['stock', '📦 库存'],
            ['tables', '🪑 桌位'], ['report', '📊 报表'],
            ['suppliers', '🏭 供应商'], ['users', '👥 用户']
          ].map(([key, label]) => (
            <button key={key} onClick={() => setView(key)}
              className={`w-full text-left p-2 rounded-lg ${view === key ? 'bg-orange-100 text-orange-700' : 'hover:bg-gray-100'}`}>
              {label}
            </button>
          ))}
        </aside>
        <main className="flex-1 p-6">
          {view === 'order' && <OrderView />}
          {view === 'kitchen' && <KitchenView />}
          {view === 'menu-mgmt' && <MenuMgmt />}
          {view === 'stock' && <StockView />}
          {view === 'tables' && <TableView />}
          {view === 'report' && <ReportView />}
          {view === 'suppliers' && <SuppliersView />}
          {view === 'users' && <UsersView />}
        </main>
      </div>
    </div>
  );
}

// ---------- Order View ----------
function OrderView() {
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);

  const load = () => {
    fetch('/api/tables').then(r => r.json()).then(setTables);
    fetch('/api/menu').then(r => r.json()).then(setMenu);
    fetch('/api/orders').then(r => r.json()).then(setOrders);
  };
  useState(() => load(), []);

  const addToCart = (item) => {
    const exist = cart.find(i => i.id === item.id);
    if (exist) setCart(cart.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
    else setCart([...cart, { ...item, qty: 1 }]);
  };

  const submitOrder = async () => {
    if (!selectedTable || !cart.length) return;
    const res = await fetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ table_id: selectedTable, items: cart }),
    });
    if (res.ok) { setCart([]); setSelectedTable(null); load(); }
  };

  const payOrder = async (id) => {
    await fetch('/api/orders', { method: 'PATCH', body: JSON.stringify({ id, status: 'paid' }) });
    load();
  };

  const catMenu = {};
  menu.forEach(m => { if (!catMenu[m.category_name]) catMenu[m.category_name] = []; catMenu[m.category_name].push(m); });

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2">
        <h2 className="font-bold text-lg mb-4">📝 点餐</h2>
        <div className="flex gap-2 mb-4 flex-wrap">
          {tables.filter(t => t.status !== 'occupied').map(t => (
            <button key={t.id} onClick={() => setSelectedTable(t.id)}
              className={`px-4 py-2 rounded-lg ${selectedTable === t.id ? 'bg-orange-500 text-white' : 'bg-white border'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="space-y-4">
          {Object.entries(catMenu).map(([cat, items]) => (
            <div key={cat}>
              <h3 className="font-semibold text-orange-700 mb-2">{cat}</h3>
              <div className="grid grid-cols-3 gap-2">
                {items.map(m => (
                  <button key={m.id} onClick={() => addToCart(m)}
                    className="bg-white p-3 rounded-lg border hover:shadow text-left">
                    <div className="font-medium text-sm">{m.name}</div>
                    <div className="text-orange-500 text-sm">¥{m.price}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h2 className="font-bold text-lg mb-4">🛒 购物车</h2>
        {cart.map(i => (
          <div key={i.id} className="flex justify-between bg-white p-2 mb-1 rounded">
            <span>{i.name} ×{i.qty}</span>
            <span className="text-orange-500">¥{(i.price * i.qty).toFixed(2)}</span>
          </div>
        ))}
        <div className="font-bold my-2">合计: ¥{cart.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}</div>
        <button onClick={submitOrder} disabled={!selectedTable || !cart.length}
          className="w-full bg-orange-500 text-white p-3 rounded-lg font-bold disabled:opacity-50">提交订单</button>

        <h3 className="font-bold mt-6 mb-2">📋 当前订单</h3>
        {orders.filter(o => o.status !== 'paid').map(o => (
          <div key={o.id} className="bg-white p-3 rounded-lg border mb-2">
            <div className="flex justify-between"><span>{o.table_label}</span><span className="text-xs text-gray-400">{o.status}</span></div>
            <div className="text-sm">¥{o.total}</div>
            {o.status === 'ready' && <button onClick={() => payOrder(o.id)}
              className="mt-1 bg-green-500 text-white px-3 py-1 rounded text-sm">结账</button>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Kitchen View ----------
function KitchenView() {
  const [orders, setOrders] = useState([]);
  const load = () => fetch('/api/kitchen').then(r => r.json()).then(setOrders);
  useState(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, []);

  const updateItem = async (itemId, status, orderId) => {
    await fetch('/api/kitchen', { method: 'PATCH', body: JSON.stringify({ item_id: itemId, status, order_id: orderId }) });
    load();
  };

  return (
    <div>
      <h2 className="font-bold text-lg mb-4">👨‍🍳 后厨看板</h2>
      <div className="grid grid-cols-2 gap-4">
        {orders.map(o => (
          <div key={o.id} className="bg-white p-4 rounded-xl border shadow-sm">
            <div className="flex justify-between mb-2">
              <span className="font-bold">{o.table_label}</span>
              <span className="text-xs bg-yellow-100 px-2 py-1 rounded">{o.status}</span>
            </div>
            {o.items?.map(item => (
              <div key={item.id} className="flex justify-between items-center py-1 border-b last:border-0">
                <span>{item.menu_name} ×{item.qty}</span>
                {item.status === 'pending' && (
                  <button onClick={() => updateItem(item.id, 'preparing', o.id)}
                    className="bg-blue-500 text-white px-2 py-0.5 text-xs rounded">接单</button>
                )}
                {item.status === 'preparing' && (
                  <button onClick={() => updateItem(item.id, 'done', o.id)}
                    className="bg-green-500 text-white px-2 py-0.5 text-xs rounded">完成</button>
                )}
                {item.status === 'done' && <span className="text-green-500 text-xs">✅ 已完成</span>}
              </div>
            ))}
          </div>
        ))}
        {!orders.length && <p className="text-gray-400 col-span-2 text-center py-12">暂无订单</p>}
      </div>
    </div>
  );
}

// ---------- Placeholder views ----------
function MenuMgmt() { return <Placeholder title="📋 菜品管理" />; }
function StockView() { return <Placeholder title="📦 库存管理" />; }
function TableView() { return <Placeholder title="🪑 桌位管理" />; }
function ReportView() { return <Placeholder title="📊 报表分析" />; }
function SuppliersView() { return <Placeholder title="🏭 供应商管理" />; }
function UsersView() { return <Placeholder title="👥 用户管理" />; }

function Placeholder({ title }) {
  return (
    <div className="text-center py-20">
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <p className="text-gray-400">功能开发中...</p>
    </div>
  );
}
