import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface GalleryImage {
  id: number;
  category: string;
  url: string;
  alt: string;
  uploadedAt: string;
}

export default function GalleryManager() {
  const [images, setImages] = useState<GalleryImage[]>([
    {
      id: 1,
      category: 'hero',
      url: '/src/assets/images/hero_bumi_indah_lestari_1796268373131.jpg',
      alt: 'Hero Image',
      uploadedAt: '2026-12-01',
    },
    {
      id: 2,
      category: 'house_types',
      url: '/src/assets/images/house_type_30_60_1796268373465.jpg',
      alt: 'House Type 30/60',
      uploadedAt: '2026-12-01',
    },
    {
      id: 3,
      category: 'house_types',
      url: '/src/assets/images/house_type_36_72_1796268373990.jpg',
      alt: 'House Type 36/72',
      uploadedAt: '2026-12-01',
    },
    {
      id: 4,
      category: 'kitchen',
      url: '/src/assets/images/kitchen_before_standard_1796268374907.jpg',
      alt: 'Kitchen Before',
      uploadedAt: '2026-12-01',
    },
    {
      id: 5,
      category: 'kitchen',
      url: '/src/assets/images/kitchen_after_ready_1796268375041.jpg',
      alt: 'Kitchen After',
      uploadedAt: '2026-12-01',
    },
  ]);

  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    category: 'hero',
    alt: '',
    file: null as File | null,
  });

  const categories = [
    { value: 'all', label: 'Semua Kategori' },
    { value: 'hero', label: 'Hero' },
    { value: 'house_types', label: 'Tipe Rumah' },
    { value: 'kitchen', label: 'Dapur' },
    { value: 'facilities', label: 'Fasilitas' },
    { value: 'location', label: 'Lokasi' },
  ];

  const filteredImages = filterCategory === 'all' 
    ? images 
    : images.filter(img => img.category === filterCategory);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadForm({ ...uploadForm, file });
    }
  };

  const handleUpload = () => {
    if (!uploadForm.file || !uploadForm.alt) {
      alert('Mohon lengkapi semua field!');
      return;
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(uploadForm.file);

    const newImage: GalleryImage = {
      id: images.length + 1,
      category: uploadForm.category,
      url: previewUrl,
      alt: uploadForm.alt,
      uploadedAt: new Date().toISOString().split('T')[0],
    };

    setImages([newImage, ...images]);
    
    // TODO: Upload to server
    alert('Gambar berhasil diupload!');
    
    setShowUploadModal(false);
    setUploadForm({ category: 'hero', alt: '', file: null });
  };

  const deleteImage = (id: number) => {
    if (confirm('Hapus gambar ini?')) {
      setImages(images.filter(img => img.id !== id));
      // TODO: Delete from server
      alert('Gambar berhasil dihapus!');
    }
  };

  const getCategoryLabel = (value: string) => {
    return categories.find(c => c.value === value)?.label || value;
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Gallery Manager</h1>
        <p className="text-gray-600">Kelola semua gambar dan media</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="text-sm text-gray-600 mb-1">Total Gambar</div>
          <div className="text-3xl font-bold text-gray-900">{images.length}</div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="text-sm text-gray-600 mb-1">Hero Images</div>
          <div className="text-3xl font-bold text-[#b8956a]">
            {images.filter(i => i.category === 'hero').length}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="text-sm text-gray-600 mb-1">House Types</div>
          <div className="text-3xl font-bold text-green-600">
            {images.filter(i => i.category === 'house_types').length}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="text-sm text-gray-600 mb-1">Kitchen</div>
          <div className="text-3xl font-bold text-purple-600">
            {images.filter(i => i.category === 'kitchen').length}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
          >
            {categories.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>

          <button
            onClick={() => setShowUploadModal(true)}
            className="px-6 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors"
          >
            📤 Upload Gambar
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredImages.map((image) => (
          <motion.div
            key={image.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 group"
          >
            <div className="relative aspect-video overflow-hidden bg-gray-100">
              <img
                src={image.url}
                alt={image.alt}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center">
                <button
                  onClick={() => deleteImage(image.id)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                >
                  🗑️ Hapus
                </button>
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="px-3 py-1 bg-[#1a3a2e] bg-opacity-10 text-[#1a3a2e] rounded-full text-xs font-semibold">
                  {getCategoryLabel(image.category)}
                </span>
                <span className="text-xs text-gray-500">{image.uploadedAt}</span>
              </div>
              <p className="text-sm text-gray-700 font-medium">{image.alt}</p>
              <p className="text-xs text-gray-500 mt-1 truncate">{image.url}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredImages.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-6xl mb-4">🖼️</div>
          <p>Tidak ada gambar dalam kategori ini</p>
        </div>
      )}

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={() => setShowUploadModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
            >
              <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900">Upload Gambar</h2>
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kategori
                    </label>
                    <select
                      value={uploadForm.category}
                      onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                    >
                      {categories.filter(c => c.value !== 'all').map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alt Text / Deskripsi
                    </label>
                    <input
                      type="text"
                      value={uploadForm.alt}
                      onChange={(e) => setUploadForm({ ...uploadForm, alt: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                      placeholder="Contoh: Hero Image BUMI INDAH LESTARI 2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      File Gambar
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#1a3a2e] transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                        id="file-upload"
                      />
                      <label
                        htmlFor="file-upload"
                        className="cursor-pointer"
                      >
                        <div className="text-4xl mb-2">📁</div>
                        {uploadForm.file ? (
                          <p className="text-sm text-gray-700 font-medium">{uploadForm.file.name}</p>
                        ) : (
                          <>
                            <p className="text-sm text-gray-600">Klik untuk pilih gambar</p>
                            <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF hingga 10MB</p>
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-gray-200 flex justify-end gap-4">
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleUpload}
                    className="px-6 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors"
                  >
                    Upload
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
