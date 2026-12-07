import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Video,
  Plus,
  Upload,
  Edit,
  Trash2,
  X,
  Film,
  CheckCircle2,
  AlertCircle,
  Play,
} from 'lucide-react';

export interface AdminVideoItem {
  id: string;
  category: 'tour' | 'akses' | 'promo';
  categoryLabel: string;
  metaLabel: string;
  duration: string;
  title: string;
  description: string;
  video_url: string;
  fallbackImage: string;
  modalTitle: string;
  modalDesc: string;
  modalSpecs: string[];
  createdAt?: string;
}

const CATEGORY_OPTIONS: Array<{
  value: AdminVideoItem['category'];
  label: string;
  defaultMeta: string;
  defaultPoster: string;
}> = [
  {
    value: 'tour',
    label: 'House Tour',
    defaultMeta: 'Tipe 33/60 • Ciampea',
    defaultPoster: '/src/assets/images/house_type_30_60_1796268373465.jpg',
  },
  {
    value: 'akses',
    label: 'Lingkungan & Akses',
    defaultMeta: 'Lokasi Strategis • Bogor',
    defaultPoster: '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
  },
  {
    value: 'promo',
    label: 'Promo & Progress',
    defaultMeta: 'Update & Penawaran Eksklusif',
    defaultPoster: '/src/assets/images/house_type_36_72_1796268373990.jpg',
  },
];

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogg)$/i;

function formatDurationSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:45';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function titleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  if (!base) return 'Video Properti Baru';
  return base.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export default function VideoManager() {
  const [videos, setVideos] = useState<AdminVideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isNewMode, setIsNewMode] = useState(true);
  const [editingVideo, setEditingVideo] = useState<AdminVideoItem | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);

  const quickUploadRef = useRef<HTMLInputElement>(null);

  const loadVideos = async () => {
    try {
      setErrorMsg('');
      const res = await fetch('/api/videos', { cache: 'no-store' });
      const result = await res.json();
      if (result && result.success && Array.isArray(result.data)) {
        setVideos(result.data);
      } else {
        setErrorMsg(result?.error || 'Gagal memuat daftar video.');
      }
    } catch {
      setErrorMsg('Gagal terhubung ke server API. Pastikan backend (port 3000) berjalan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadVideos();
  }, []);

  const readVideoDuration = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const tempUrl = URL.createObjectURL(file);
      const vid = document.createElement('video');
      vid.preload = 'metadata';
      const cleanup = () => {
        URL.revokeObjectURL(tempUrl);
      };
      vid.onloadedmetadata = () => {
        const formatted = formatDurationSeconds(vid.duration);
        cleanup();
        resolve(formatted);
      };
      vid.onerror = () => {
        cleanup();
        resolve('00:45');
      };
      vid.src = tempUrl;
    });
  };

  const uploadVideoFileToServer = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/videos/upload', true);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (xhr.status >= 200 && xhr.status < 300 && parsed.success && parsed.data?.url) {
            resolve(parsed.data.url as string);
          } else {
            reject(new Error(parsed.error || 'Gagal mengunggah berkas video.'));
          }
        } catch {
          reject(new Error('Respon server tidak valid saat unggah video.'));
        }
      };

      xhr.onerror = () => {
        reject(new Error('Koneksi ke server terputus saat mengunggah video.'));
      };

      xhr.send(formData);
    });
  };

  const createEmptyVideoDraft = (preset?: Partial<AdminVideoItem>): AdminVideoItem => ({
    id: `vid-${Date.now()}`,
    category: 'tour',
    categoryLabel: 'House Tour',
    metaLabel: 'Tipe 33/60 • Ciampea',
    duration: '00:45',
    title: '',
    description:
      'Saksikan langsung suasana klaster, kualitas bangunan, dan akses strategis Bumi Indah Lestari 2.',
    video_url: '',
    fallbackImage: '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
    modalTitle: '',
    modalDesc: '',
    modalSpecs: [
      'Rumah Subsidi Siap Huni & Dapur Tertutup',
      'Booking Fee Rp 1.850.000 · DP Rp 0',
      '10 Menit ke Kampus IPB Dramaga',
    ],
    ...preset,
  });

  const openAddModal = () => {
    setIsNewMode(true);
    setEditingVideo(createEmptyVideoDraft());
    setUploadProgress(0);
    setShowModal(true);
  };

  const openEditModal = (video: AdminVideoItem) => {
    setIsNewMode(false);
    setEditingVideo({ ...video, modalSpecs: [...(video.modalSpecs || [])] });
    setUploadProgress(0);
    setShowModal(true);
  };

  const closeModal = () => {
    if (uploadingVideo || saving) return;
    setShowModal(false);
    setEditingVideo(null);
    setUploadProgress(0);
  };

  const handleVideoFileSelected = async (file: File | undefined, openModalAfter = false) => {
    if (!file) return;
    if (!file.type.startsWith('video/') && !VIDEO_EXT_RE.test(file.name)) {
      alert('Format file tidak didukung. Pilih file video (.mp4, .webm, .mov, .m4v, .ogg).');
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      alert('Ukuran video maksimal 100 MB.');
      return;
    }

    if (openModalAfter) {
      setIsNewMode(true);
      const suggestedTitle = titleFromFilename(file.name);
      setEditingVideo(
        createEmptyVideoDraft({
          title: suggestedTitle,
          modalTitle: `${suggestedTitle} – Bumi Indah Lestari 2`,
        })
      );
      setShowModal(true);
    }

    setUploadingVideo(true);
    setUploadProgress(0);
    try {
      const [detectedDuration, uploadedUrl] = await Promise.all([
        readVideoDuration(file),
        uploadVideoFileToServer(file),
      ]);

      setEditingVideo((prev) => {
        if (!prev) return prev;
        const nextTitle = prev.title.trim() ? prev.title : titleFromFilename(file.name);
        return {
          ...prev,
          title: nextTitle,
          modalTitle: prev.modalTitle.trim() ? prev.modalTitle : `${nextTitle} – Bumi Indah Lestari 2`,
          duration: detectedDuration,
          video_url: uploadedUrl,
        };
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Gagal mengunggah video.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handlePosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      setEditingVideo((prev) => (prev ? { ...prev, fallbackImage: result } : prev));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = async () => {
    if (!editingVideo) return;
    if (!editingVideo.title.trim()) {
      alert('Judul video wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      const payload: AdminVideoItem = {
        ...editingVideo,
        title: editingVideo.title.trim(),
        modalTitle: editingVideo.modalTitle.trim() || editingVideo.title.trim(),
        modalDesc: editingVideo.modalDesc.trim() || editingVideo.description.trim(),
        modalSpecs: editingVideo.modalSpecs.map((s) => s.trim()).filter(Boolean),
      };

      const url = isNewMode ? '/api/videos' : `/api/videos/${encodeURIComponent(payload.id)}`;
      const method = isNewMode ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (result && result.success) {
        await loadVideos();
        setShowModal(false);
        setEditingVideo(null);
        alert(
          isNewMode
            ? 'Video baru berhasil diunggah dan card baru ditambahkan ke website!'
            : 'Perubahan card video berhasil disimpan!'
        );
      } else {
        alert('Gagal menyimpan card video: ' + (result?.error || 'Terjadi kesalahan.'));
      }
    } catch {
      alert('Gagal menyimpan card video. Pastikan server backend berjalan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AdminVideoItem) => {
    if (!confirm(`Hapus card video "${item.title}" dari website?`)) return;
    try {
      const res = await fetch(`/api/videos/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result && result.success) {
        await loadVideos();
        alert('Card video berhasil dihapus.');
      } else {
        alert('Gagal menghapus: ' + (result?.error || 'Terjadi kesalahan.'));
      }
    } catch {
      alert('Gagal menghapus card video. Pastikan server backend berjalan.');
    }
  };

  const addSpec = () => {
    if (!editingVideo) return;
    setEditingVideo({
      ...editingVideo,
      modalSpecs: [...editingVideo.modalSpecs, 'Keunggulan baru'],
    });
  };

  const updateSpec = (idx: number, val: string) => {
    if (!editingVideo) return;
    const next = [...editingVideo.modalSpecs];
    next[idx] = val;
    setEditingVideo({ ...editingVideo, modalSpecs: next });
  };

  const deleteSpec = (idx: number) => {
    if (!editingVideo) return;
    setEditingVideo({
      ...editingVideo,
      modalSpecs: editingVideo.modalSpecs.filter((_, i) => i !== idx),
    });
  };

  const activeVideosCount = videos.filter((v) => Boolean(v.video_url && v.video_url.trim())).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-[#1a3a2e] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat data video...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
            Video Content Manager
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            Setiap video yang diupload di sini akan langsung menambah card video baru pada website utama.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            ref={quickUploadRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              void handleVideoFileSelected(file, true);
            }}
          />
          <button
            type="button"
            onClick={() => quickUploadRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#b8956a] hover:bg-[#9d7f56] text-white font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload File Video</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#1a3a2e] hover:bg-[#2d5447] text-white font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Card Manual</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
            Total Card Video
          </p>
          <p className="text-3xl font-bold text-gray-900">{videos.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
            Video Terpasang
          </p>
          <p className="text-3xl font-bold text-[#2d5447]">{activeVideosCount}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
            House Tour
          </p>
          <p className="text-3xl font-bold text-[#b8956a]">
            {videos.filter((v) => v.category === 'tour').length}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
            Promo &amp; Akses
          </p>
          <p className="text-3xl font-bold text-gray-700">
            {videos.filter((v) => v.category === 'promo' || v.category === 'akses').length}
          </p>
        </div>
      </div>

      {/* Video Cards List */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {videos.map((item) => {
          const hasVideo = Boolean(item.video_url && item.video_url.trim());
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden flex flex-col"
            >
              <div className="relative aspect-video bg-[#0d1f1a] overflow-hidden">
                {hasVideo ? (
                  <video
                    src={item.video_url}
                    poster={item.fallbackImage}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    preload="metadata"
                  />
                ) : (
                  <img
                    src={item.fallbackImage}
                    alt={item.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#132b23]/85 text-[#f4e4c1] text-[11px] font-bold uppercase tracking-wide border border-[#dfc683]/40">
                    {item.categoryLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/60 text-white font-mono text-xs">
                    {item.duration}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  {hasVideo ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/90 text-white text-[11px] font-semibold">
                      <Play className="w-3 h-3" /> Video Aktif
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/90 text-white text-[11px] font-semibold">
                      <Film className="w-3 h-3" /> Poster Default
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{item.metaLabel}</p>
                  <h3 className="font-bold text-gray-900 text-base leading-snug mb-1.5 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-600 line-clamp-2">{item.description}</p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#f5f0e8] hover:bg-[#ead5a2] text-[#1a3a2e] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit / Ganti Video</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    className="inline-flex items-center justify-center p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                    title="Hapus card video"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showModal && editingVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f0f7f4] text-[#1a3a2e] flex items-center justify-center">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {isNewMode ? 'Tambah & Upload Card Video Baru' : 'Edit Card Video'}
                    </h2>
                    <p className="text-xs text-gray-500">
                      Otomatis muncul di Section 3 halaman publik website
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Video File Upload Box */}
                <div className="p-4 rounded-xl border-2 border-dashed border-[#b8956a]/60 bg-[#fafaf9]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">
                        File Video (.mp4, .webm, .mov — Maks 100 MB)
                      </p>
                      <p className="text-xs text-gray-500">
                        {editingVideo.video_url
                          ? `Terpasang: ${editingVideo.video_url}`
                          : 'Belum ada file video terpasang (opsional bisa diisi URL video)'}
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a3a2e] hover:bg-[#2d5447] text-white text-xs font-semibold cursor-pointer shrink-0">
                      <Upload className="w-4 h-4" />
                      <span>{uploadingVideo ? 'Mengunggah...' : 'Pilih File Video'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        className="hidden"
                        disabled={uploadingVideo}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          void handleVideoFileSelected(f, false);
                        }}
                      />
                    </label>
                  </div>

                  {uploadingVideo && (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Mengunggah ke server...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1a3a2e] transition-all duration-200"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {editingVideo.video_url && !uploadingVideo && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700 font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Video siap diputar di card website!</span>
                    </div>
                  )}
                </div>

                {/* Form Fields */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Judul Card Video *
                    </label>
                    <input
                      type="text"
                      value={editingVideo.title}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, title: e.target.value })
                      }
                      placeholder="Contoh: House Tour Tipe Delima"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Kategori Filter
                    </label>
                    <select
                      value={editingVideo.category}
                      onChange={(e) => {
                        const val = e.target.value as AdminVideoItem['category'];
                        const opt = CATEGORY_OPTIONS.find((c) => c.value === val);
                        setEditingVideo({
                          ...editingVideo,
                          category: val,
                          categoryLabel: opt?.label || editingVideo.categoryLabel,
                        });
                      }}
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Badge Pill di Card
                    </label>
                    <input
                      type="text"
                      value={editingVideo.categoryLabel}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, categoryLabel: e.target.value })
                      }
                      placeholder="Contoh: House Tour / Promo Terbatas"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Label Lokasi / Info Singkat
                    </label>
                    <input
                      type="text"
                      value={editingVideo.metaLabel}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, metaLabel: e.target.value })
                      }
                      placeholder="Contoh: Tipe 33/60 • Ciampea"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Durasi Video (MM:SS)
                    </label>
                    <input
                      type="text"
                      value={editingVideo.duration}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, duration: e.target.value })
                      }
                      placeholder="00:45"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      URL Video (Opsional jika tidak upload file)
                    </label>
                    <input
                      type="text"
                      value={editingVideo.video_url}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, video_url: e.target.value })
                      }
                      placeholder="/uploads/vid_...mp4 atau https://..."
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Deskripsi Singkat Card
                  </label>
                  <textarea
                    rows={2}
                    value={editingVideo.description}
                    onChange={(e) =>
                      setEditingVideo({ ...editingVideo, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                  />
                </div>

                {/* Thumbnail Poster */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Thumbnail / Poster Cover (Opsional)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <input
                      type="text"
                      value={editingVideo.fallbackImage}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, fallbackImage: e.target.value })
                      }
                      className="flex-1 w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <label className="px-3.5 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs font-semibold cursor-pointer shrink-0">
                      Upload Cover
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={handlePosterUpload}
                      />
                    </label>
                  </div>
                </div>

                {/* Cinema Modal Info */}
                <div className="border-t border-gray-200 pt-4 space-y-3">
                  <h3 className="text-sm font-bold text-gray-900">
                    Detail Cinema Lightbox Modal
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Judul di Modal
                    </label>
                    <input
                      type="text"
                      value={editingVideo.modalTitle}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, modalTitle: e.target.value })
                      }
                      placeholder="Sama dengan judul card jika dikosongkan"
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Deskripsi di Modal
                    </label>
                    <textarea
                      rows={2}
                      value={editingVideo.modalDesc}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, modalDesc: e.target.value })
                      }
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-gray-700">
                        Poin Highlight / Spesifikasi
                      </label>
                      <button
                        type="button"
                        onClick={addSpec}
                        className="text-xs font-semibold text-[#1a3a2e] hover:underline cursor-pointer"
                      >
                        + Tambah Poin
                      </button>
                    </div>
                    <div className="space-y-2">
                      {editingVideo.modalSpecs.map((spec, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input
                            type="text"
                            value={spec}
                            onChange={(e) => updateSpec(idx, e.target.value)}
                            className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => deleteSpec(idx)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100"
                          >
                            Hapus
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={uploadingVideo || saving}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={uploadingVideo || saving}
                  className="px-6 py-2.5 rounded-xl bg-[#1a3a2e] hover:bg-[#2d5447] text-white text-sm font-semibold shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {saving
                    ? 'Menyimpan...'
                    : isNewMode
                    ? 'Simpan & Tambah Card Video'
                    : 'Simpan Perubahan'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
