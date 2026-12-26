import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiUpload } from 'react-icons/fi';
import { useFetch } from '../../../hooks/useFetch';
import { api, errMsg } from '../../../lib/api';
import { Skeleton, Spinner } from '../../../components/ui';
import { PLACEHOLDER_IMG, UNITS, downscaleImage } from '../../../lib/utils';
import type { Category, Product, Store } from '../../../types';

const empty = { storeName: '', name: '', category: '', description: '', price: '', discountPrice: '', unit: 'kg', stock: '', image: '' };

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });

/** Used for both "Add Product" and "Edit Product" */
export default function AddProduct() {
  const { id } = useParams();
  const editing = Boolean(id);
  const { data: categories } = useFetch<Category[]>('/categories');
  const { data: store } = useFetch<Store>('/manager/store');
  const { data: existing, loading: loadingProduct } = useFetch<Product>(editing ? `/products/${id}` : null);

  if (editing && loadingProduct) return <Skeleton className="h-96" />;

  return (
    <ProductForm
      key={editing ? id : 'new'}
      id={id}
      editing={editing}
      existing={existing}
      categories={categories}
      store={store}
    />
  );
}

function ProductForm({
  id,
  editing,
  existing,
  categories,
  store,
}: {
  id: string | undefined;
  editing: boolean;
  existing: Product | null | undefined;
  categories: Category[] | null | undefined;
  store: Store | null | undefined;
}) {
  const navigate = useNavigate();
  const [formState, setFormState] = useState(() => existing ? {
    storeName: existing.storeName,
    name: existing.name,
    category: existing.category,
    description: existing.description,
    price: String(existing.price),
    discountPrice: existing.discountPrice ? String(existing.discountPrice) : '',
    unit: existing.unit,
    stock: String(existing.stock),
    image: existing.image,
  } : { ...empty, storeName: store?.name ?? '' });
  const form = { ...formState, storeName: formState.storeName || store?.name || '' };
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (k: keyof typeof formState) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setFormState((f) => ({ ...f, [k]: e.target.value }));

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Please choose an image file');
    if (file.size > 10 * 1024 * 1024) return toast.error('Image must be smaller than 10MB');
    setUploading(true);
    try {
      // Resize in the browser first so the base64 body fits Vercel's ~4.5MB limit.
      const prepared = await downscaleImage(file);
      const { data } = await api.post<{ url: string }>('/upload', { image: await toBase64(prepared) });
      setFormState((f) => ({ ...f, image: data.url }));
      toast.success(prepared.size < file.size ? 'Image resized and uploaded' : 'Image uploaded');
    } catch (err) {
      toast.error(errMsg(err, 'Image upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.image) return toast.error('Please upload an image or paste an image URL');
    if (!form.category) return toast.error('Please select a category');
    if (form.discountPrice && Number(form.discountPrice) >= Number(form.price)) return toast.error('Discounted price must be lower than the regular price');
    setBusy(true);
    try {
      if (editing) await api.put(`/products/${id}`, form);
      else await api.post('/products', form);
      toast.success(editing ? 'Product updated successfully' : 'Product added successfully');
      navigate('/dashboard/manager/my-store');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
      <div className="card space-y-4 p-6 lg:col-span-2">
        <h2 className="font-sans text-lg font-bold text-brand-900 dark:text-brand-100">{editing ? 'Edit product' : 'Add a new product'}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="sn">Store Name</label><input id="sn" required readOnly className="input bg-stone-100 dark:bg-neutral-800" value={form.storeName} /></div>
          <div><label className="label" htmlFor="pname">Product Name</label><input id="pname" required className="input" placeholder="e.g. Fresh Tomatoes" value={form.name} onChange={set('name')} /></div>
          <div>
            <label className="label" htmlFor="cat">Category</label>
            <select id="cat" required className="input" value={form.category} onChange={set('category')}>
              <option value="">Select a category</option>
              {categories?.map((c) => <option key={c._id} value={c.name}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="unit">Unit</label>
            <select id="unit" className="input" value={form.unit} onChange={set('unit')}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select>
          </div>
          <div><label className="label" htmlFor="price">Price (৳)</label><input id="price" type="number" min={1} step="0.01" required className="input" value={form.price} onChange={set('price')} /></div>
          <div><label className="label" htmlFor="dp">Discounted Price (৳) <span className="font-normal text-stone-400 dark:text-neutral-500">optional</span></label><input id="dp" type="number" min={0} step="0.01" className="input" value={form.discountPrice} onChange={set('discountPrice')} /></div>
          <div><label className="label" htmlFor="stock">Available Stock</label><input id="stock" type="number" min={0} required className="input" value={form.stock} onChange={set('stock')} /></div>
        </div>
        <div><label className="label" htmlFor="desc">Description</label><textarea id="desc" required rows={4} className="input" placeholder="Describe the product…" value={form.description} onChange={set('description')} /></div>
      </div>

      <div className="card h-fit space-y-4 p-6">
        <h2 className="font-sans text-lg font-bold text-brand-900 dark:text-brand-100">Product image</h2>
        <img src={form.image || PLACEHOLDER_IMG} onError={(e) => ((e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG)} alt="Preview" className="aspect-4/3 w-full rounded-xl border border-stone-200 object-cover dark:border-neutral-800" />
        <label className="btn-outline w-full cursor-pointer">
          {uploading ? <Spinner /> : <FiUpload />} {uploading ? 'Uploading…' : 'Upload image'}
          <input type="file" accept="image/*" className="sr-only" onChange={onFile} disabled={uploading} />
        </label>
        <p className="text-xs text-stone-500 dark:text-neutral-400">Large photos are resized automatically before upload.</p>
        <div><label className="label" htmlFor="iu">…or paste image URL</label><input id="iu" type="url" className="input" placeholder="https://…" value={form.image} onChange={set('image')} /></div>
        <button className="btn-primary w-full py-3" disabled={busy || uploading}>{busy && <Spinner />} {editing ? 'Update Product' : 'Add Product'}</button>
      </div>
    </form>
  );
}