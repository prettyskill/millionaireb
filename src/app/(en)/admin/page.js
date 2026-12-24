'use client';

import { useState, useEffect, useCallback, Fragment } from 'react';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Plus, Pencil, X, Check } from 'lucide-react';

// Everything the affiliate card + /go redirect + JSON-LD can use.
// Legacy entries only have name/description/url — they still load, missing fields render as ''.
const EMPTY_RESOURCE = {
  slug: '',
  name: '',
  description: '',
  url: '',
  affiliate_url: '',
  network: '',
  commission: '',
  price_from: '',
  rating: '',
  rating_count: '',
  coupon: '',
  best_for: '',
  pros: '',     // textarea, one per line
  cons: '',     // textarea, one per line
  category: '',
  review_slug: '',
  updated_at: '',
  featured: false,
};

const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const toDraft = (resource) => ({
  ...EMPTY_RESOURCE,
  ...resource,
  pros: Array.isArray(resource.pros) ? resource.pros.join('\n') : resource.pros || '',
  cons: Array.isArray(resource.cons) ? resource.cons.join('\n') : resource.cons || '',
  rating: resource.rating ?? '',
  rating_count: resource.rating_count ?? '',
  featured: !!resource.featured,
});

const toResource = (draft) => {
  const lines = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const out = { ...draft };
  out.slug = (draft.slug || '').trim() || slugify(draft.name);
  out.pros = lines(draft.pros);
  out.cons = lines(draft.cons);
  out.rating = draft.rating === '' ? undefined : Number(draft.rating);
  out.rating_count = draft.rating_count === '' ? undefined : Number(draft.rating_count);
  out.featured = !!draft.featured;
  if (!out.updated_at) out.updated_at = new Date().toISOString().slice(0, 10);
  // Drop empty optional fields so the JSON stays clean
  Object.keys(out).forEach((k) => {
    if (out[k] === '' || out[k] === undefined || out[k] === null) delete out[k];
  });
  if (Array.isArray(out.pros) && out.pros.length === 0) delete out.pros;
  if (Array.isArray(out.cons) && out.cons.length === 0) delete out.cons;
  return out;
};

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-gray-600 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-gray-400 mt-1">{hint}</span>}
    </label>
  );
}

function ResourceForm({ draft, onChange, categories }) {
  return (
    <div className="border rounded-lg p-4 bg-gray-50 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Name *">
          <Input name="name" value={draft.name} onChange={onChange} placeholder="Jasper" />
        </Field>
        <Field label="Slug (used by /go/<slug>)" hint="留空 = 用 Name 自动生成；必须唯一">
          <Input name="slug" value={draft.slug} onChange={onChange} placeholder="jasper" />
        </Field>
      </div>

      <Field label="Description">
        <Textarea name="description" rows={2} value={draft.description} onChange={onChange} placeholder="一句话卖点" />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Official URL *" hint="指向厂商官网（不带给你的 aff 参数）">
          <Input name="url" value={draft.url} onChange={onChange} placeholder="https://www.jasper.ai/" />
        </Field>
        <Field label="Affiliate URL" hint="带你的追踪参数的链接；留空则 /go/ 退回到 Official URL">
          <Input name="affiliate_url" value={draft.affiliate_url} onChange={onChange} placeholder="https://www.jasper.ai/?fpr=你的ID" />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Network">
          <Input name="network" value={draft.network} onChange={onChange} placeholder="PartnerStack / Impact / Direct" />
        </Field>
        <Field label="Commission" hint="内部字段，卡片上小字显示">
          <Input name="commission" value={draft.commission} onChange={onChange} placeholder="25% recurring" />
        </Field>
        <Field label="Price from">
          <Input name="price_from" value={draft.price_from} onChange={onChange} placeholder="$39/mo" />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Field label="Rating (0–5)">
          <Input name="rating" type="number" step="0.1" min="0" max="5" value={draft.rating} onChange={onChange} placeholder="4.5" />
        </Field>
        <Field label="Rating count">
          <Input name="rating_count" type="number" min="0" value={draft.rating_count} onChange={onChange} placeholder="1820" />
        </Field>
        <Field label="Coupon">
          <Input name="coupon" value={draft.coupon} onChange={onChange} placeholder="JASPER20" />
        </Field>
        <Field label="Updated at" hint="核验日期，空=今天">
          <Input name="updated_at" type="date" value={draft.updated_at} onChange={onChange} />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Best for">
          <Input name="best_for" value={draft.best_for} onChange={onChange} placeholder="Marketing teams …" />
        </Field>
        <Field label="Category">
          <select name="category" value={draft.category} onChange={onChange} className="w-full border rounded px-2 py-2 bg-white">
            <option value="">No Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Pros (每行一条)">
          <Textarea name="pros" rows={3} value={draft.pros} onChange={onChange} placeholder={"Strong brand-voice controls\nLong-form editor"} />
        </Field>
        <Field label="Cons (每行一条)">
          <Textarea name="cons" rows={3} value={draft.cons} onChange={onChange} placeholder={"Pricier than single-purpose writers"} />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
        <Field label="Review slug" hint="对应 data/md/<slug>.md，没有就留空">
          <Input name="review_slug" value={draft.review_slug} onChange={onChange} placeholder="best-ai-writing-tools" />
        </Field>
        <label className="inline-flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            name="featured"
            checked={!!draft.featured}
            onChange={(e) => onChange({ target: { name: 'featured', value: e.target.checked } })}
            className="h-4 w-4"
          />
          Featured（编辑推荐角标 + 默认排序靠前）
        </label>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newResource, setNewResource] = useState({ ...EMPTY_RESOURCE });
  const [showAdd, setShowAdd] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingDraft, setEditingDraft] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch('/api/categories?type=resource');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  }, []);

  const fetchResources = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/resources?source=github');
      if (!response.ok) {
        throw new Error('Failed to fetch resources');
      }
      const data = await response.json();
      setResources(data);
    } catch (error) {
      console.error('Error fetching resources:', error);
      setError('Failed to fetch resources. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResources();
    fetchCategories();
  }, [fetchResources, fetchCategories]);

  const handleNewChange = (e) => {
    const { name, value } = e.target;
    setNewResource({ ...newResource, [name]: value });
  };

  const handleDraftChange = (e) => {
    const { name, value } = e.target;
    setEditingDraft({ ...editingDraft, [name]: value });
  };

  const persist = async (updatedResources) => {
    const response = await fetch('/api/resources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedResources),
    });
    if (!response.ok) {
      throw new Error('Failed to save resources');
    }
    await fetchResources();
  };

  const validate = (draft, replacingIndex = null) => {
    if (!draft.name?.trim()) return 'Name 必填';
    if (!draft.url?.trim()) return 'Official URL 必填';
    const slug = (draft.slug || '').trim() || slugify(draft.name);
    const clash = resources.findIndex((r, i) => i !== replacingIndex && (r.slug || slugify(r.name)) === slug);
    if (clash !== -1) return `slug "${slug}" 已被 ${resources[clash].name} 占用`;
    return null;
  };

  const handleAdd = async () => {
    const problem = validate(newResource);
    if (problem) return setError(problem);
    try {
      const updated = [...resources, toResource(newResource)];
      await persist(updated);
      setNewResource({ ...EMPTY_RESOURCE });
      setShowAdd(false);
      setError(null);
    } catch (error) {
      console.error('Error adding resource:', error);
      setError('Failed to save resources. Please try again.');
    }
  };

  const handleEdit = (index) => {
    setEditingIndex(index);
    setEditingDraft(toDraft(resources[index]));
  };

  const handleSaveEdit = async () => {
    const problem = validate(editingDraft, editingIndex);
    if (problem) return setError(problem);
    try {
      const updated = [...resources];
      updated[editingIndex] = toResource(editingDraft);
      await persist(updated);
      setEditingIndex(null);
      setEditingDraft(null);
      setError(null);
    } catch (error) {
      console.error('Error saving resources:', error);
      setError('Failed to save resources. Please try again.');
    }
  };

  const handleDelete = useCallback(async (index) => {
    if (!confirm('确定要将此资源移至垃圾箱吗？')) {
      return;
    }

    try {
      const response = await fetch(`/api/resources?index=${index}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete resource');
      }

      await fetchResources();
      alert('资源已移至垃圾箱');
    } catch (error) {
      console.error('Error deleting resource:', error);
      alert('删除失败');
    }
  }, [fetchResources]);

  if (isLoading) {
    return <div className="container mx-auto p-4">Loading...</div>;
  }

  if (error && resources.length === 0) {
    return <div className="container mx-auto p-4">Error: {error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      <div className="mb-4 flex gap-2">
        <Link href="/admin/articles">
          <Button>Manage Articles</Button>
        </Link>
        <Link href="/admin/trash">
          <Button variant="outline">
            <Trash2 className="h-4 w-4 mr-2" />
            垃圾箱
          </Button>
        </Link>
        <Link href="/admin/ai-dev">
          <Button variant="outline">AI 功能开发中心</Button>
        </Link>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Resource Management <span className="text-sm font-normal text-gray-500">({resources.length})</span></h2>
        <Button onClick={() => setShowAdd((v) => !v)}>
          {showAdd ? <X className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
          {showAdd ? '取消' : '新增产品'}
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>
      )}

      {showAdd && (
        <div className="mb-6">
          <ResourceForm draft={newResource} onChange={handleNewChange} categories={categories} />
          <div className="mt-3 flex gap-2">
            <Button onClick={handleAdd}>
              <Check className="h-4 w-4 mr-2" />
              保存新产品
            </Button>
            <Button variant="outline" onClick={() => { setNewResource({ ...EMPTY_RESOURCE }); setShowAdd(false); }}>
              取消
            </Button>
          </div>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Affiliate</TableHead>
            <TableHead>Updated</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resources.map((resource, index) => (
            <Fragment key={index}>
              <TableRow>
                <TableCell className="font-medium">
                  {resource.name}
                  {resource.featured ? <span className="ml-2 text-xs text-amber-700">★ featured</span> : null}
                </TableCell>
                <TableCell className="text-xs text-gray-500">/go/{resource.slug || slugify(resource.name)}</TableCell>
                <TableCell>{categories.find(c => c.id === resource.category)?.name || '-'}</TableCell>
                <TableCell>{resource.rating ? `${resource.rating}${resource.rating_count ? ` (${resource.rating_count})` : ''}` : '-'}</TableCell>
                <TableCell className="text-xs">
                  {resource.affiliate_url ? <span className="text-green-700">已配链接</span> : <span className="text-gray-400">退回官网 URL</span>}
                </TableCell>
                <TableCell className="text-xs text-gray-500">{resource.updated_at || '-'}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {editingIndex === index ? (
                      <>
                        <Button onClick={handleSaveEdit}>Save</Button>
                        <Button variant="outline" onClick={() => { setEditingIndex(null); setEditingDraft(null); }}>Cancel</Button>
                      </>
                    ) : (
                      <Button variant="outline" onClick={() => handleEdit(index)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              {editingIndex === index && editingDraft && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <ResourceForm draft={editingDraft} onChange={handleDraftChange} categories={categories} />
                  </TableCell>
                </TableRow>
              )}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
