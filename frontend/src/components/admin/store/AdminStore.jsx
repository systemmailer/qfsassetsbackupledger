import React, { useState, useRef } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import { CircularProgress } from '@mui/material';
import {
  AddOutlined, EditOutlined, DeleteOutlined, StorefrontOutlined,
  CloseOutlined, CloudUploadOutlined, InventoryOutlined,
} from '@mui/icons-material';
import useFetch from '../../../hooks/useFetch';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import useAuth from '../../../hooks/useAuth';
import baseURL from '../../../shared/baseURL';
import { toast, ToastContainer } from 'react-toastify';

const CATEGORIES = ['card', 'bundle', 'accessory', 'other'];

const emptyForm = { name: '', description: '', price: '', stock: '', category: 'card', image: '', isActive: true };

function ProductModal({ product, onClose, onSave }) {
  const axiosPrivate = useAxiosPrivate();
  const fileRef = useRef(null);
  const [form, setForm] = useState(product ? {
    name: product.name,
    description: product.description || '',
    price: product.price,
    stock: product.stock,
    category: product.category,
    image: product.image || '',
    isActive: product.isActive,
  } : { ...emptyForm });
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleImageFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await axiosPrivate.post(`${baseURL}upload/admin`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set('image', res.data.url);
      toast.success('Image uploaded');
    } catch {
      toast.error('Image upload failed');
    } finally { setUploading(false); }
  };

  const save = async () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    setLoading(true);
    try {
      if (product) {
        await axiosPrivate.put(`${baseURL}store/${product._id}`, { ...form, price: Number(form.price), stock: Number(form.stock) });
        toast.success('Product updated');
      } else {
        await axiosPrivate.post(`${baseURL}store`, { ...form, price: Number(form.price), stock: Number(form.stock) });
        toast.success('Product created');
      }
      onSave();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Save failed');
    } finally { setLoading(false); }
  };

  const inputCls = 'w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{product ? 'Edit Product' : 'Create Product'}</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:text-gray-700 dark:hover:text-white transition-colors">
            <CloseOutlined style={{ fontSize: 14 }} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Product Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} className={inputCls} placeholder="e.g. QFS Gold Membership" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Price (USD) *</label>
              <input type="number" value={form.price} onChange={e => set('price', e.target.value)} className={inputCls} placeholder="99.00" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Stock</label>
              <input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} className={inputCls} placeholder="100" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)} className={`${inputCls} capitalize`}>
              {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
            </select>
          </div>

          {/* ── Image upload zone ── */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
              Product Image
            </label>
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={e => handleImageFile(e.target.files[0])} />

            {form.image ? (
              <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600">
                <img src={form.image} alt="preview" className="w-full h-40 object-cover" />
                <button type="button"
                  onClick={() => set('image', '')}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-500/90 flex items-center justify-center text-white hover:bg-red-600 transition-colors">
                  <CloseOutlined style={{ fontSize: 14 }} />
                </button>
                <button type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute bottom-2 right-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/60 text-white text-xs font-semibold hover:bg-black/80 transition-colors">
                  <CloudUploadOutlined style={{ fontSize: 14 }} /> Replace
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); handleImageFile(e.dataTransfer.files[0]); }}
                className="rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-all duration-200 cursor-pointer min-h-[120px] flex flex-col items-center justify-center gap-2 p-4"
              >
                {uploading
                  ? <CircularProgress size={28} />
                  : <>
                      <CloudUploadOutlined style={{ fontSize: 32, color: '#6b7280' }} />
                      <p className="text-sm text-gray-500 dark:text-gray-400">Drop image here or click to browse</p>
                      <p className="text-xs text-gray-400">PNG, JPG, WEBP — uploaded to Cloudinary</p>
                    </>
                }
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">Description / Features</label>
            <textarea rows={4} value={form.description} onChange={e => set('description', e.target.value)} className={`${inputCls} resize-none`}
              placeholder="Enter features one per line:&#10;Quantum encrypted backup&#10;24/7 priority support&#10;Multi-chain coverage" />
            <p className="text-xs text-gray-400 mt-1">Each line will display as a feature bullet on the store card.</p>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-blue-600" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Active (visible in store)</span>
            </label>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
          <button onClick={save} disabled={loading || uploading} className="flex-1 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {(loading || uploading) && <CircularProgress size={14} style={{ color: '#fff' }} />}
            {uploading ? 'Uploading…' : product ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ product, onClose, onSave }) {
  const axiosPrivate = useAxiosPrivate();
  const [loading, setLoading] = useState(false);

  const confirm = async () => {
    setLoading(true);
    try {
      await axiosPrivate.delete(`${baseURL}store/${product._id}`);
      toast.success('Product deleted');
      onSave();
      onClose();
    } catch { toast.error('Delete failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-sm p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Delete Product</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
          Are you sure you want to delete <span className="font-semibold text-gray-900 dark:text-white">"{product.name}"</span>? This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
          <button onClick={confirm} disabled={loading} className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading && <CircularProgress size={14} style={{ color: '#fff' }} />} Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminStore() {
  const fetch = useFetch();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [filter, setFilter] = useState('all');

  const { data, isLoading } = useQuery(
    ['admin-store'],
    async () => (await fetch(`${baseURL}store/all`, auth.accessToken)).data,
    { staleTime: 10000, refetchOnMount: 'always', enabled: !!auth.accessToken }
  );

  const products = data?.products || [];
  const filtered = filter === 'all' ? products : filter === 'active' ? products.filter(p => p.isActive) : products.filter(p => !p.isActive);
  const refetch = () => queryClient.invalidateQueries(['admin-store']);

  const totalValue = products.reduce((s, p) => s + (p.price * p.stock), 0);

  return (
    <div className="w-full">
      <ToastContainer />

      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Store Management</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Create and manage QFS membership cards for sale</p>
        </div>
        <button onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors">
          <AddOutlined style={{ fontSize: 18 }} /> Create Product
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Products', val: products.length },
          { label: 'Active', val: products.filter(p => p.isActive).length },
          { label: 'Total Stock', val: products.reduce((s, p) => s + p.stock, 0) },
          { label: 'Inventory Value', val: `$${totalValue.toLocaleString()}` },
        ].map(s => (
          <div key={s.label} className="p-5 card">
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {['all', 'active', 'inactive'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Products grid */}
      {isLoading ? (
        <div className="flex justify-center py-16"><CircularProgress /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500">
          <StorefrontOutlined style={{ fontSize: 48, marginBottom: 12 }} />
          <p className="text-sm">No products found</p>
          <button onClick={() => setCreateOpen(true)} className="mt-4 px-4 py-2 text-sm font-semibold text-blue-600 border border-blue-300 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
            Create your first product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(product => (
            <div key={product._id} className="card overflow-hidden group">
              {/* Image / preview */}
              <div className="relative h-32 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
                {product.image ? (
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <StorefrontOutlined style={{ fontSize: 36, color: '#9ca3af' }} />
                )}
                <div className="absolute top-2 left-2 flex gap-1.5">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${product.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 capitalize">{product.category}</span>
                </div>
              </div>

              <div className="p-4">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1 truncate">{product.name}</h3>
                {product.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{product.description}</p>
                )}
                <div className="flex items-center justify-between mb-3">
                  <p className="text-lg font-black text-blue-600 dark:text-blue-400">${product.price?.toLocaleString()}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                    <InventoryOutlined style={{ fontSize: 13 }} />
                    {product.stock} in stock
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setEditItem(product)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                    <EditOutlined style={{ fontSize: 13 }} /> Edit
                  </button>
                  <button onClick={() => setDeleteItem(product)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                    <DeleteOutlined style={{ fontSize: 13 }} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {createOpen && <ProductModal onClose={() => setCreateOpen(false)} onSave={refetch} />}
      {editItem && <ProductModal product={editItem} onClose={() => setEditItem(null)} onSave={refetch} />}
      {deleteItem && <DeleteModal product={deleteItem} onClose={() => setDeleteItem(null)} onSave={refetch} />}
    </div>
  );
}
