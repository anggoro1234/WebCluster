import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Newspaper,
  Plus,
  Edit,
  Trash2,
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
  Calendar,
  MapPin,
  Sparkles,
  Image as ImageIcon,
  Search,
  User,
} from 'lucide-react';

export interface AdminArticleItem {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  readTime: string;
  location: string;
  author: string;
  image_url: string;
  gallery_images: string[];
  highlights: string[];
  featured: boolean;
  createdAt?: string;
}

const PRESET_CATEGORIES = [
  'Akad Kredit',
  'Progres Lapangan',
  'Serah Terima',
  'Event & Survei',
  'Promo & Info',
];

const DEFAULT_COVER = '/FotoTampilan/PerumahanModerndiLembahBerkabut.png';
const IMAGE_MIME_RE = /^data:image\/(png|jpe?g|webp|gif);base64,/i;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error(`Ukuran file "${file.name}" melebihi batas maksimal 8 MB.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      if (!IMAGE_MIME_RE.test(res)) {
        reject(new Error(`Format gambar "${file.name}" harus PNG, JPG, WEBP, atau GIF.`));
        return;
      }
      resolve(res);
    };
    reader.onerror = () => reject(new Error(`Gagal membaca file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

function createEmptyDraft(): Omit<AdminArticleItem, 'id'> {
  return {
    category: 'Progres Lapangan',
    title: '',
    excerpt: '',
    content: '',
    date: new Date().toISOString().slice(0, 10),
    readTime: '',
    location: 'Bumi Indah Lestari 2, Ciampea',
    author: 'Tim Pangestu Properti',
    image_url: DEFAULT_COVER,
    gallery_images: [DEFAULT_COVER],
    highlights: ['Dokumentasi resmi lapangan Pangestu Properti'],
    featured: false,
  };
}

export default function ArticleManager() {
  const [articles, setArticles] = useState<AdminArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<AdminArticleItem, 'id'>>(createEmptyDraft);
  const [newHighlight, setNewHighlight] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const loadArticles = async () => {
    try {
      setErrorMsg('');
      const res = await fetch('/api/articles', { cache: 'no-store' });
      const result = await res.json();
      if (result && result.success && Array.isArray(result.data)) {
        setArticles(result.data);
      } else {
        setErrorMsg(result?.error || 'Gagal memuat daftar artikel kegiatan.');
      }
    } catch {
      setErrorMsg('Gagal terhubung ke server API. Pastikan backend (port 3000) berjalan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadArticles();
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      const cat = (a.category || 'Kegiatan').trim();
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries());
  }, [articles]);

  useEffect(() => {
    if (filterCategory !== 'all' && !categories.some(([cat]) => cat === filterCategory)) {
      setFilterCategory('all');
    }
  }, [filterCategory, categories]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      if (filterCategory !== 'all' && (a.category || 'Kegiatan').trim() !== filterCategory) {
        return false;
      }
      if (!q) return true;
      return `${a.title} ${a.excerpt} ${a.category} ${a.location} ${a.author}`
        .toLowerCase()
        .includes(q);
    });
  }, [articles, filterCategory, searchQuery]);

  const totalGalleryCount = useMemo(() => {
    return articles.reduce(
      (sum, item) => sum + Math.max(1, Array.isArray(item.gallery_images) ? item.gallery_images.length : 0),
      0
    );
  }, [articles]);

  const openCreateModal = () => {
    setEditingId(null);
    setDraft(createEmptyDraft());
    setNewHighlight('');
    setErrorMsg('');
    setShowModal(true);
  };

  const openEditModal = (article: AdminArticleItem) => {
    setEditingId(article.id);
    setDraft({
      category: article.category || 'Progres Lapangan',
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      date: article.date || new Date().toISOString().slice(0, 10),
      readTime: article.readTime || '',
      location: article.location || 'Bumi Indah Lestari 2, Ciampea',
      author: article.author || 'Tim Pangestu Properti',
      image_url: article.image_url || DEFAULT_COVER,
      gallery_images:
        Array.isArray(article.gallery_images) && article.gallery_images.length > 0
          ? [...article.gallery_images]
          : [article.image_url || DEFAULT_COVER],
      highlights: Array.isArray(article.highlights) ? [...article.highlights] : [],
      featured: Boolean(article.featured),
    });
    setNewHighlight('');
    setErrorMsg('');
    setShowModal(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setDraft((prev) => ({
        ...prev,
        image_url: dataUrl,
        gallery_images: [
          dataUrl,
          ...prev.gallery_images.filter((g) => g !== dataUrl),
        ].slice(0, 8),
      }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca foto cover.');
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    try {
      const urls = await Promise.all(files.slice(0, 8).map((f) => readFileAsDataUrl(f)));
      setDraft((prev) => {
        const merged = [...prev.gallery_images];
        for (const u of urls) {
          if (!merged.includes(u) && merged.length < 8) {
            merged.push(u);
          }
        }
        return { ...prev, gallery_images: merged };
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca foto galeri.');
    }
  };

  const addHighlightItem = () => {
    const clean = newHighlight.trim();
    if (!clean) return;
    setDraft((prev) => ({
      ...prev,
      highlights: [...prev.highlights, clean].slice(0, 12),
    }));
    setNewHighlight('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setErrorMsg('Judul artikel kegiatan wajib diisi.');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      const isEdit = editingId !== null;
      const endpoint = isEdit ? `/api/articles/${encodeURIComponent(editingId)}` : '/api/articles';
      const res = await fetch(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const result = await res.json();
      if (!res.ok || !result?.success) {
        setErrorMsg(result?.error || 'Gagal menyimpan artikel kegiatan.');
        return;
      }

      const saved = result.data as AdminArticleItem;
      setArticles((prev) =>
        isEdit ? prev.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...prev]
      );
      setStatusMsg(isEdit ? `Artikel "${saved.title}" diperbarui.` : `Artikel "${saved.title}" dipublikasikan.`);
      setShowModal(false);
    } catch {
      setErrorMsg('Gagal menyimpan ke server. Periksa koneksi backend Anda.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg('');
    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (!res.ok || !result?.success) {
        setErrorMsg(result?.error || 'Gagal menghapus artikel.');
        return;
      }
      setArticles((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      setStatusMsg('Artikel kegiatan berhasil dihapus.');
    } catch {
      setErrorMsg('Gagal terhubung ke server saat menghapus artikel.');
    }
  };

  const toggleFeatured = async (article: AdminArticleItem) => {
    setErrorMsg('');
    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(article.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...article, featured: !article.featured }),
      });
      const result = await res.json();
      if (res.ok && result?.success) {
        const updated = result.data as AdminArticleItem;
        setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      }
    } catch {
      setErrorMsg('Gagal mengubah status Sorotan Utama.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[var(--color-primary-200)] border-t-[var(--color-primary-700)] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-[var(--color-text-secondary)]">Memuat artikel kegiatan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[var(--color-border-light)] shadow-sm">
        <div>
          <h3 className="text-2xl font-serif font-bold text-[var(--color-primary-900)]">
            Manajemen Artikel &amp; Kegiatan
          </h3>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Kelola liputan akad kredit, progres konstruksi, serah terima kunci, dan event survei di situs publik.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[var(--color-primary-800)] hover:bg-[var(--color-primary-900)] text-white font-semibold rounded-xl shadow-md transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Artikel Kegiatan</span>
        </button>
      </div>

      {/* Feedback Alerts */}
      {errorMsg && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="flex-1">{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} className="p-1 hover:bg-red-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {statusMsg && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="flex-1">{statusMsg}</span>
          <button type="button" onClick={() => setStatusMsg('')} className="p-1 hover:bg-emerald-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[var(--color-border-light)] shadow-sm">
          <p className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">
            Total Artikel
          </p>
          <p className="text-3xl font-mono font-bold text-[var(--color-primary-900)] mt-1">
            {articles.length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[var(--color-border-light)] shadow-sm">
          <p className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">
            Sorotan Utama
          </p>
          <p className="text-3xl font-mono font-bold text-amber-700 mt-1">
            {articles.filter((a) => a.featured).length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[var(--color-border-light)] shadow-sm">
          <p className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">
            Kategori Aktif
          </p>
          <p className="text-3xl font-mono font-bold text-emerald-700 mt-1">
            {categories.length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[var(--color-border-light)] shadow-sm">
          <p className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">
            Total Dokumentasi Foto
          </p>
          <p className="text-3xl font-mono font-bold text-[var(--color-primary-700)] mt-1">
            {totalGalleryCount}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[var(--color-border-light)] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filterCategory === 'all'
                ? 'bg-[var(--color-primary-800)] text-white'
                : 'bg-[var(--color-neutral-100)] text-[var(--color-text-secondary)] hover:bg-[var(--color-neutral-200)]'
            }`}
          >
            Semua ({articles.length})
          </button>
          {categories.map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filterCategory === cat
                  ? 'bg-[var(--color-primary-800)] text-white'
                  : 'bg-[var(--color-neutral-100)] text-[var(--color-text-secondary)] hover:bg-[var(--color-neutral-200)]'
              }`}
            >
              {cat} ({count})
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, lokasi, kategori..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--color-border-light)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-600)]"
          />
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[var(--color-border-light)] p-12 text-center">
          <Newspaper className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h4 className="text-lg font-serif font-bold text-[var(--color-text-primary)]">
            Belum ada artikel yang sesuai
          </h4>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Klik "Tambah Artikel Kegiatan" untuk mulai mempublikasikan berita &amp; dokumentasi terbaru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <motion.div
              key={article.id}
              layout
              className="bg-white rounded-2xl border border-[var(--color-border-light)] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                <img
                  src={article.image_url || DEFAULT_COVER}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[var(--color-primary-900)]/90 text-white text-xs font-semibold">
                    {article.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleFeatured(article)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm transition-all ${
                      article.featured
                        ? 'bg-amber-400 text-amber-950'
                        : 'bg-white/90 text-gray-700 hover:bg-amber-100'
                    }`}
                    title="Tandai sebagai Sorotan Utama di section publik"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{article.featured ? 'Sorotan' : 'Jadikan Sorotan'}</span>
                  </button>
                </div>
                {Array.isArray(article.gallery_images) && article.gallery_images.length > 1 && (
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs font-mono">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{article.gallery_images.length}</span>
                  </span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-secondary)] mb-2">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-amber-700" />
                      {article.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      {article.location}
                    </span>
                  </div>

                  <h4 className="font-serif font-bold text-lg text-[var(--color-primary-900)] line-clamp-2">
                    {article.title}
                  </h4>
                  <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2 mt-2">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--color-border-light)] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500 truncate">
                    <User className="w-3.5 h-3.5" />
                    {article.author}
                  </span>

                  {confirmDeleteId === article.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleDelete(article.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(article)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--color-primary-50)] hover:bg-[var(--color-primary-100)] text-[var(--color-primary-800)] text-xs font-semibold"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(article.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="px-6 py-4 border-b border-[var(--color-border-light)] flex items-center justify-between bg-[var(--color-neutral-50)]">
                <div>
                  <h4 className="text-xl font-serif font-bold text-[var(--color-primary-900)]">
                    {editingId ? 'Edit Artikel Kegiatan' : 'Tambah Artikel Kegiatan Baru'}
                  </h4>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Perubahan langsung tersinkron ke Section Jurnal &amp; Dokumentasi di website utama.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={(e) => void handleSave(e)} className="p-6 overflow-y-auto space-y-5">
                {/* Category Presets + Input */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Kategori Kegiatan
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {PRESET_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, category: cat }))}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                          draft.category === cat
                            ? 'bg-[var(--color-primary-800)] border-[var(--color-primary-800)] text-white'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    value={draft.category}
                    onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
                    placeholder="Contoh: Akad Kredit, Serah Terima, Progres Lapangan"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                  />
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Judul Artikel *
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.title}
                    onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="Contoh: Akad Massal Tahap 3 Berjalan Lancar Bersama Mitra Bank"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm font-medium"
                  />
                </div>

                {/* Date, ReadTime, Location, Author */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Tanggal Kegiatan
                    </label>
                    <input
                      type="date"
                      value={draft.date}
                      onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Estimasi Baca (opsional)
                    </label>
                    <input
                      type="text"
                      value={draft.readTime}
                      onChange={(e) => setDraft((prev) => ({ ...prev, readTime: e.target.value }))}
                      placeholder="Kosongkan untuk hitung otomatis"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Lokasi
                    </label>
                    <input
                      type="text"
                      value={draft.location}
                      onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Penulis / Tim Lapangan
                    </label>
                    <input
                      type="text"
                      value={draft.author}
                      onChange={(e) => setDraft((prev) => ({ ...prev, author: e.target.value }))}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                    />
                  </div>
                </div>

                {/* Excerpt & Content */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Ringkasan Singkat (Card Preview)
                  </label>
                  <textarea
                    rows={2}
                    value={draft.excerpt}
                    onChange={(e) => setDraft((prev) => ({ ...prev, excerpt: e.target.value }))}
                    placeholder="Ringkasan 1-2 kalimat yang tampil pada kartu artikel..."
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Isi Artikel Lengkap (Pisahkan paragraf dengan Enter 2x)
                  </label>
                  <textarea
                    rows={5}
                    value={draft.content}
                    onChange={(e) => setDraft((prev) => ({ ...prev, content: e.target.value }))}
                    placeholder="Ceritakan detail kegiatan lapangan secara lengkap dan informatif..."
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                  />
                </div>

                {/* Cover Photo */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                      Foto Sampul Utama
                    </label>
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-primary-800)] text-white text-xs font-semibold hover:bg-[var(--color-primary-900)]"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Foto Sampul</span>
                    </button>
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => void handleCoverUpload(e)}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <img
                      src={draft.image_url || DEFAULT_COVER}
                      alt="Cover preview"
                      className="w-28 h-20 object-cover rounded-xl border border-gray-200 bg-white shrink-0"
                    />
                    <input
                      type="text"
                      value={draft.image_url}
                      onChange={(e) => setDraft((prev) => ({ ...prev, image_url: e.target.value }))}
                      placeholder="/FotoTampilan/... atau https://..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-mono bg-white"
                    />
                  </div>
                </div>

                {/* Gallery Photos */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                      Galeri Foto Dokumentasi ({draft.gallery_images.length}/8)
                    </label>
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-gray-800 text-xs font-semibold hover:bg-gray-100"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>+ Tambah Foto Galeri</span>
                    </button>
                    <input
                      ref={galleryInputRef}
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={(e) => void handleGalleryUpload(e)}
                    />
                  </div>

                  {draft.gallery_images.length > 0 && (
                    <div className="flex flex-wrap gap-2.5">
                      {draft.gallery_images.map((imgUrl, idx) => (
                        <div key={idx} className="relative group w-24 h-16 rounded-lg overflow-hidden border border-gray-300 bg-white">
                          <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                gallery_images: prev.gallery_images.filter((_, i) => i !== idx),
                              }))
                            }
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center opacity-90 hover:opacity-100"
                            title="Hapus foto dari galeri"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Highlights Checklist */}
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    Poin Penting Kegiatan
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newHighlight}
                      onChange={(e) => setNewHighlight(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addHighlightItem();
                        }
                      }}
                      placeholder="Tambahkan poin penting lalu tekan Tambah..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-xl text-sm bg-white"
                    />
                    <button
                      type="button"
                      onClick={addHighlightItem}
                      className="px-4 py-2 rounded-xl bg-[var(--color-primary-700)] text-white text-xs font-semibold"
                    >
                      Tambah
                    </button>
                  </div>
                  {draft.highlights.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {draft.highlights.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 text-xs"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                highlights: prev.highlights.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Featured Checkbox */}
                <label className="flex items-center gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) => setDraft((prev) => ({ ...prev, featured: e.target.checked }))}
                    className="w-4 h-4 accent-amber-700"
                  />
                  <div>
                    <p className="text-sm font-semibold text-amber-950">
                      Tampilkan sebagai Sorotan Utama
                    </p>
                    <p className="text-xs text-amber-800">
                      Jika artikel tampil berjumlah 4 atau lebih, artikel sorotan tampil besar penuh di posisi teratas.
                    </p>
                  </div>
                </label>

                {/* Modal Submit Footer */}
                <div className="pt-4 border-t border-[var(--color-border-light)] flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2.5 rounded-xl bg-[var(--color-primary-800)] hover:bg-[var(--color-primary-900)] text-white text-sm font-semibold shadow-sm disabled:opacity-60"
                  >
                    {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Publikasikan Artikel'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
