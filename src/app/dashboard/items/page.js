'use client';

import { useEffect, useState } from 'react';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

export default function ItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({ title: '', category: '', genre: '', meta1: '', meta2: '', status: 'available', notes: '' });
  const [search, setSearch] = useState('');

  useEffect(() => { loadItems(); }, []);

  async function loadItems() {
    const { user } = await getCurrentUser();
    const orgId = user?.user_metadata?.organization_id;
    const { data } = await supabase.from('items').select('*').eq('organization_id', orgId);
    setItems(data || []);
    setLoading(false);
  }

  async function saveItem() {
    const { user } = await getCurrentUser();
    const orgId = user?.user_metadata?.organization_id;
    if (editingItem) {
      await supabase.from('items').update(form).eq('id', editingItem.id);
    } else {
      await supabase.from('items').insert([{ ...form, organization_id: orgId }]);
    }
    setShowModal(false);
    loadItems();
  }

  async function deleteItem(id) {
    if (confirm('Delete this item?')) await supabase.from('items').delete().eq('id', id);
    loadItems();
  }

  const filtered = items.filter(i => i.title?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex justify-between items-center mb-6"><h1 className="text-2xl font-bold">Items</h1><button onClick={() => { setEditingItem(null); setForm({ title: '', category: '', genre: '', meta1: '', meta2: '', status: 'available', notes: '' }); setShowModal(true); }} className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus className="w-4 h-4" /> Add Item</button></div>
      <div className="mb-4 relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg" /></div>
      <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900"><tr><th className="px-6 py-3 text-left text-xs font-medium uppercase">Title</th><th className="px-6 py-3 text-left text-xs font-medium uppercase">Category</th><th className="px-6 py-3 text-left text-xs font-medium uppercase">Status</th><th className="px-6 py-3 text-right text-xs font-medium uppercase">Actions</th></tr></thead>
          <tbody className="divide-y">
            {filtered.map(item => (<tr key={item.id}><td className="px-6 py-4 text-sm">{item.title}</td><td className="px-6 py-4 text-sm">{item.category}</td><td className="px-6 py-4"><span className={`inline-flex px-2 py-1 text-xs rounded-full ${item.status === 'available' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>{item.status}</span></td><td className="px-6 py-4 text-right space-x-2"><button onClick={() => { setEditingItem(item); setForm(item); setShowModal(true); }} className="text-blue-600"><Edit2 className="w-4 h-4" /></button><button onClick={() => deleteItem(item.id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button></td></tr>))}
          </tbody>
        </table>
      </div>
      {showModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"><div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-6"><h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit Item' : 'Add Item'}</h2><div className="space-y-3"><input placeholder="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /><input placeholder="Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /><input placeholder="Genre" value={form.genre} onChange={e => setForm({...form, genre: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /><input placeholder="Meta1 (e.g., Author)" value={form.meta1} onChange={e => setForm({...form, meta1: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /><input placeholder="Meta2 (e.g., ISBN)" value={form.meta2} onChange={e => setForm({...form, meta2: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="available">Available</option><option value="borrowed">Borrowed</option><option value="maintenance">Maintenance</option></select><textarea placeholder="Notes" rows="2" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full px-3 py-2 border rounded-lg"></textarea></div><div className="flex gap-3 mt-6"><button onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded-lg">Cancel</button><button onClick={saveItem} className="flex-1 bg-red-600 text-white py-2 rounded-lg">Save</button></div></div></div>)}
    </div>
  );
}