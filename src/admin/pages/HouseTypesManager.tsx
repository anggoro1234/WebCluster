import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Upload, X, Edit, Trash2 } from 'lucide-react';

interface HouseType {
  id: string;
  name: string;
  category: string;
  tagline: string;
  building_area: string;
  land_area: string;
  dimensions: string;
  bedrooms: number;
  bathrooms: number;
  image_url: string;
  before_image_url: string;
  after_image_url: string;
  before_caption: string;
  after_caption: string;
  specs: string[];
  benefits: string[];
}

export default function HouseTypesManager() {
  const [houseTypes, setHouseTypes] = useState<HouseType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingType, setEditingType] = useState<HouseType | null>(null);
  const [imagePreview, setImagePreview] = useState<{
    main?: string;
    before?: string;
    after?: string;
  }>({});

  useEffect(() => {
    loadHouseTypes();
  }, []);

  const loadHouseTypes = async () => {
    try {
      const response = await fetch('/api/house-types');
      const result = await response.json();
      if (result.success) {
        setHouseTypes(result.data || []);
      } else {
        console.error('Failed to load house types:', result.error);
        alert('Gagal memuat data tipe rumah: ' + result.error);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to load house types:', error);
      alert('Gagal memuat data tipe rumah. Pastikan server berjalan.');
      setLoading(false);
    }
  };

  const openAddModal = () => {
    const newType: HouseType = {
      id: `type-${Date.now()}`,
      name: 'Tipe Baru',
      category: 'KPR Subsidi FLPP',
      tagline: 'Rumah subsidi siap huni',
      building_area: '30 m²',
      land_area: '60 m²',
      dimensions: '6m × 10m',
      bedrooms: 2,
      bathrooms: 1,
      image_url: '',
      before_image_url: '',
      after_image_url: '',
      before_caption: 'Kondisi Standar',
      after_caption: 'Sudah Upgrade',
      specs: ['Pondasi batu kali', 'Dinding hebel/bata merah', 'Rangka atap baja ringan'],
      benefits: ['DP Rp 0', 'Gratis biaya KPR', 'Dapur tertutup'],
    };
    setEditingType(newType);
    setImagePreview({});
    setShowModal(true);
  };

  const openEditModal = (type: HouseType) => {
    setEditingType({ ...type });
    setImagePreview({
      main: type.image_url,
      before: type.before_image_url,
      after: type.after_image_url,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingType(null);
    setImagePreview({});
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'main' | 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(prev => ({ ...prev, [type]: result }));
        
        if (editingType) {
          if (type === 'main') {
            setEditingType({ ...editingType, image_url: result });
          } else if (type === 'before') {
            setEditingType({ ...editingType, before_image_url: result });
          } else {
            setEditingType({ ...editingType, after_image_url: result });
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const saveHouseType = async () => {
    if (!editingType) return;

    try {
      const existingIndex = houseTypes.findIndex(t => t.id === editingType.id);
      
      let response;
      if (existingIndex >= 0) {
        // Update existing
        response = await fetch(`/api/house-types/${editingType.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingType),
        });
      } else {
        // Create new
        response = await fetch('/api/house-types', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingType),
        });
      }

      const result = await response.json();
      
      if (result.success) {
        // Reload data from server
        await loadHouseTypes();
        
        if (existingIndex >= 0) {
          alert('Tipe rumah berhasil diupdate!');
        } else {
          alert('Tipe rumah baru berhasil ditambahkan!');
        }
        closeModal();
      } else {
        alert('Gagal menyimpan: ' + result.error);
      }
    } catch (error) {
      console.error('Error saving house type:', error);
      alert('Gagal menyimpan tipe rumah. Pastikan server berjalan.');
    }
  };

  const deleteHouseType = async (id: string) => {
    if (!confirm('Hapus tipe rumah ini? Unit yang menggunakan tipe ini akan terpengaruh.')) {
      return;
    }

    try {
      const response = await fetch(`/api/house-types/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        // Reload data from server
        await loadHouseTypes();
        alert('Tipe rumah berhasil dihapus!');
      } else {
        alert('Gagal menghapus: ' + result.error);
      }
    } catch (error) {
      console.error('Error deleting house type:', error);
      alert('Gagal menghapus tipe rumah. Pastikan server berjalan.');
    }
  };

  const addSpec = () => {
    if (editingType) {
      setEditingType({
        ...editingType,
        specs: [...editingType.specs, 'Spesifikasi baru'],
      });
    }
  };

  const updateSpec = (index: number, value: string) => {
    if (editingType) {
      const newSpecs = [...editingType.specs];
      newSpecs[index] = value;
      setEditingType({ ...editingType, specs: newSpecs });
    }
  };

  const deleteSpec = (index: number) => {
    if (editingType) {
      setEditingType({
        ...editingType,
        specs: editingType.specs.filter((_, i) => i !== index),
      });
    }
  };

  const addBenefit = () => {
    if (editingType) {
      setEditingType({
        ...editingType,
        benefits: [...editingType.benefits, 'Keuntungan baru'],
      });
    }
  };

  const updateBenefit = (index: number, value: string) => {
    if (editingType) {
      const newBenefits = [...editingType.benefits];
      newBenefits[index] = value;
      setEditingType({ ...editingType, benefits: newBenefits });
    }
  };

  const deleteBenefit = (index: number) => {
    if (editingType) {
      setEditingType({
        ...editingType,
        benefits: editingType.benefits.filter((_, i) => i !== index),
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#1a3a2e] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">House Types Manager</h1>
            <p className="text-gray-600">Kelola tipe rumah dan spesifikasinya</p>
          </div>
          {/* Hidden: Add button not needed - house types are fixed (Strategis, Standar, Kios) */}
          {/* <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-6 py-3 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors"
          >
            <Plus className="w-5 h-5" />
            Tambah Tipe Rumah
          </button> */}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Tipe</p>
              <p className="text-3xl font-bold text-gray-900">{houseTypes.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Home className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* House Types Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {houseTypes.map((type) => (
          <motion.div
            key={type.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow"
          >
            {/* Image */}
            <div className="relative aspect-video bg-gray-200">
              {type.image_url ? (
                <img
                  src={type.image_url}
                  alt={type.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <Home className="w-16 h-16" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="mb-4">
                <span className="px-3 py-1 bg-[#1a3a2e] bg-opacity-10 text-[#1a3a2e] rounded-full text-xs font-semibold">
                  {type.category}
                </span>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{type.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{type.tagline}</p>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-gray-500">Luas Bangunan</p>
                  <p className="font-semibold text-gray-900">{type.building_area}</p>
                </div>
                <div>
                  <p className="text-gray-500">Luas Tanah</p>
                  <p className="font-semibold text-gray-900">{type.land_area}</p>
                </div>
                <div>
                  <p className="text-gray-500">Dimensi</p>
                  <p className="font-semibold text-gray-900">{type.dimensions}</p>
                </div>
                <div>
                  <p className="text-gray-500">Kamar</p>
                  <p className="font-semibold text-gray-900">{type.bedrooms} Kamar Tidur · {type.bathrooms} Kamar Mandi</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(type)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                {/* Hidden: Delete button not needed - house types should not be deleted */}
                {/* <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteHouseType(type.id);
                  }}
                  className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button> */}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {houseTypes.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-gray-300">
          <Home className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Belum ada tipe rumah. Silakan generate data dari console.</p>
          {/* Hidden: Add button not needed - house types should be generated programmatically */}
          {/* <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors"
          >
            <Plus className="w-5 h-5" />
            Tambah Tipe Rumah Pertama
          </button> */}
        </div>
      )}

      {/* Edit/Add Modal */}
      <AnimatePresence>
        {showModal && editingType && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={closeModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div 
                className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sticky top-0 bg-white p-6 border-b border-gray-200 z-10">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {houseTypes.find(t => t.id === editingType.id) ? 'Edit Tipe Rumah' : 'Tambah Tipe Rumah Baru'}
                    </h2>
                    <button
                      type="button"
                      onClick={closeModal}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-8">
                  {/* Basic Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Informasi Dasar</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nama Tipe
                        </label>
                        <input
                          type="text"
                          value={editingType.name}
                          onChange={(e) => setEditingType({ ...editingType, name: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          placeholder="Tipe 30/60 Subsidi Siap Huni"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Kategori
                        </label>
                        <input
                          type="text"
                          value={editingType.category}
                          onChange={(e) => setEditingType({ ...editingType, category: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          placeholder="KPR Subsidi FLPP"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tagline
                        </label>
                        <input
                          type="text"
                          value={editingType.tagline}
                          onChange={(e) => setEditingType({ ...editingType, tagline: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          placeholder="Rumah subsidi siap huni"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Luas Bangunan
                        </label>
                        <input
                          type="text"
                          value={editingType.building_area}
                          onChange={(e) => setEditingType({ ...editingType, building_area: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          placeholder="30 m²"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Luas Tanah
                        </label>
                        <input
                          type="text"
                          value={editingType.land_area}
                          onChange={(e) => setEditingType({ ...editingType, land_area: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          placeholder="60 m²"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Dimensi
                        </label>
                        <input
                          type="text"
                          value={editingType.dimensions}
                          onChange={(e) => setEditingType({ ...editingType, dimensions: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          placeholder="6m × 10m"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Kamar Tidur
                        </label>
                        <input
                          type="number"
                          value={editingType.bedrooms}
                          onChange={(e) => setEditingType({ ...editingType, bedrooms: Number(e.target.value) })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          min="1"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Kamar Mandi
                        </label>
                        <input
                          type="number"
                          value={editingType.bathrooms}
                          onChange={(e) => setEditingType({ ...editingType, bathrooms: Number(e.target.value) })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          min="1"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Images */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Foto Tipe Rumah</h3>
                    
                    {/* Main Image */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Foto Utama
                      </label>
                      {imagePreview.main ? (
                        <div className="relative border-2 border-gray-300 rounded-lg p-4">
                          <img
                            src={imagePreview.main}
                            alt="Preview"
                            className="max-h-64 mx-auto rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setImagePreview(prev => ({ ...prev, main: undefined }));
                              setEditingType({ ...editingType, image_url: '' });
                            }}
                            className="absolute top-6 right-6 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#1a3a2e] transition-colors">
                          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600 mb-2">Klik tombol di bawah untuk upload foto utama</p>
                          <p className="text-xs text-gray-500 mb-4">PNG, JPG hingga 10MB</p>
                          <label className="inline-block px-6 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] cursor-pointer transition-colors">
                            Pilih Foto
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, 'main')}
                              className="hidden"
                            />
                          </label>
                        </div>
                      )}
                    </div>

                    {/* Before/After Images */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Foto Sebelum Upgrade
                        </label>
                        {imagePreview.before ? (
                          <div className="relative border-2 border-gray-300 rounded-lg p-4">
                            <img src={imagePreview.before} alt="Before" className="max-h-32 mx-auto rounded" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setImagePreview(prev => ({ ...prev, before: undefined }));
                                setEditingType({ ...editingType, before_image_url: '' });
                              }}
                              className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-[#1a3a2e] transition-colors">
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <label className="inline-block px-4 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] cursor-pointer text-xs transition-colors">
                              Pilih Foto
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload(e, 'before')}
                                className="hidden"
                              />
                            </label>
                          </div>
                        )}
                        <input
                          type="text"
                          value={editingType.before_caption}
                          onChange={(e) => setEditingType({ ...editingType, before_caption: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg mt-2 text-sm focus:ring-2 focus:ring-[#1a3a2e] focus:outline-none"
                          placeholder="Caption foto sebelum"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Foto Sesudah Upgrade
                        </label>
                        {imagePreview.after ? (
                          <div className="relative border-2 border-gray-300 rounded-lg p-4">
                            <img src={imagePreview.after} alt="After" className="max-h-32 mx-auto rounded" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setImagePreview(prev => ({ ...prev, after: undefined }));
                                setEditingType({ ...editingType, after_image_url: '' });
                              }}
                              className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-[#1a3a2e] transition-colors">
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <label className="inline-block px-4 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] cursor-pointer text-xs transition-colors">
                              Pilih Foto
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload(e, 'after')}
                                className="hidden"
                              />
                            </label>
                          </div>
                        )}
                        <input
                          type="text"
                          value={editingType.after_caption}
                          onChange={(e) => setEditingType({ ...editingType, after_caption: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg mt-2 text-sm focus:ring-2 focus:ring-[#1a3a2e] focus:outline-none"
                          placeholder="Caption foto sesudah"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Specs */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Spesifikasi Bangunan</h3>
                      <button
                        type="button"
                        onClick={addSpec}
                        className="px-4 py-2 text-sm bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46]"
                      >
                        + Tambah
                      </button>
                    </div>
                    <div className="space-y-2">
                      {editingType.specs.map((spec, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={spec}
                            onChange={(e) => updateSpec(index, e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSpec(index);
                            }}
                            className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Benefits */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Keuntungan Pembeli</h3>
                      <button
                        type="button"
                        onClick={addBenefit}
                        className="px-4 py-2 text-sm bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46]"
                      >
                        + Tambah
                      </button>
                    </div>
                    <div className="space-y-2">
                      {editingType.benefits.map((benefit, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={benefit}
                            onChange={(e) => updateBenefit(index, e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteBenefit(index);
                            }}
                            className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-white p-6 border-t border-gray-200 flex justify-end gap-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={saveHouseType}
                    className="px-6 py-3 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors"
                  >
                    Simpan Tipe Rumah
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
