import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Unit {
  id: string;
  block: string;
  number: string;
  house_type_id: string;
  house_type_name: string;
  dimensions: string;
  position: string;
  status: 'Available' | 'Booked' | 'Sold';
  // Optional fields for editing
  land_area?: number;
  building_area?: number;
  price?: number;
  facing?: string;
}

export default function UnitManager() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [houseTypes, setHouseTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterBlock, setFilterBlock] = useState<string>('all');
  const [filterHouseType, setFilterHouseType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);

  useEffect(() => {
    loadUnits();
    loadHouseTypes();
  }, []);

  const loadUnits = async () => {
    try {
      const response = await fetch('/api/units');
      const result = await response.json();
      if (result.success) {
        setUnits(result.data || []);
      } else {
        console.error('Failed to load units:', result.error);
        alert('Gagal memuat data unit: ' + result.error);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to load units:', error);
      alert('Gagal memuat data unit. Pastikan server berjalan.');
      setLoading(false);
    }
  };

  const loadHouseTypes = async () => {
    try {
      const response = await fetch('/api/house-types');
      const result = await response.json();
      if (result.success) {
        setHouseTypes(result.data || []);
      }
    } catch (error) {
      console.error('Failed to load house types:', error);
    }
  };

  const statusCounts = {
    available: units.filter(u => u.status === 'Available').length,
    booked: units.filter(u => u.status === 'Booked').length,
    sold: units.filter(u => u.status === 'Sold').length,
  };

  // Get unique block values from units for filter dropdown
  const uniqueBlocks = [...new Set(units.map(u => u.block))].sort();

  const filteredUnits = units.filter((unit) => {
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'available' && unit.status === 'Available') ||
      (filterStatus === 'booked' && unit.status === 'Booked') ||
      (filterStatus === 'sold' && unit.status === 'Sold');
    const matchesBlock = filterBlock === 'all' || unit.block === filterBlock;
    const matchesHouseType = filterHouseType === 'all' || unit.house_type_id === filterHouseType;
    const matchesSearch = unit.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         unit.block.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesBlock && matchesHouseType && matchesSearch;
  });

  const openEditModal = (unit: Unit) => {
    setEditingUnit({ ...unit });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUnit(null);
  };

  const saveUnit = async () => {
    if (!editingUnit) return;

    try {
      // Check if this is existing unit (not new)
      const isExisting = !editingUnit.id.startsWith('unit-new-');
      
      let response;
      if (isExisting) {
        // Update existing
        response = await fetch(`/api/units/${editingUnit.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editingUnit),
        });
      } else {
        // Create new - generate proper ID
        const unitToCreate = {
          ...editingUnit,
          id: `unit-${editingUnit.block}-${editingUnit.number}-${Date.now()}`
        };
        
        response = await fetch('/api/units', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(unitToCreate),
        });
      }

      const result = await response.json();
      
      if (result.success) {
        // Reload data from server
        await loadUnits();
        
        alert(isExisting ? 'Unit berhasil diupdate!' : 'Unit baru berhasil ditambahkan!');
        closeModal();
      } else {
        alert('Gagal menyimpan: ' + result.error);
      }
    } catch (error) {
      console.error('Error saving unit:', error);
      alert('Gagal menyimpan unit. Pastikan server berjalan.');
    }
  };

  const addNewUnit = () => {
    const newUnit: Unit = {
      id: `unit-new-${Date.now()}`,
      block: uniqueBlocks.length > 0 ? uniqueBlocks[0] : 'A2',
      number: `A-${units.length + 1}`,
      house_type_id: 'type-30-60',
      house_type_name: 'Tipe 30/60 Subsidi Siap Huni',
      dimensions: '6m × 10m',
      position: 'Hadap Timur',
      status: 'Available',
    };
    setEditingUnit(newUnit);
    setShowModal(true);
  };

  const deleteUnit = async (id: string) => {
    if (!confirm('Hapus unit ini?')) {
      return;
    }

    try {
      const response = await fetch(`/api/units/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        // Reload data from server
        await loadUnits();
        alert('Unit berhasil dihapus!');
      } else {
        alert('Gagal menghapus: ' + result.error);
      }
    } catch (error) {
      console.error('Error deleting unit:', error);
      alert('Gagal menghapus unit. Pastikan server berjalan.');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Available: 'bg-green-100 text-green-800',
      Booked: 'bg-yellow-100 text-yellow-800',
      Sold: 'bg-purple-100 text-purple-800',
    };
    const labels = {
      Available: 'Tersedia',
      Booked: 'Dipesan',
      Sold: 'Terjual',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Unit Manager</h1>
        <p className="text-gray-600">Kelola semua unit properti</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Unit Tersedia</p>
              <p className="text-3xl font-bold text-green-600">{statusCounts.available}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl">
              ✅
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Unit Dipesan</p>
              <p className="text-3xl font-bold text-yellow-600">{statusCounts.booked}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center text-2xl">
              📋
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Unit Terjual</p>
              <p className="text-3xl font-bold text-purple-600">{statusCounts.sold}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-2xl">
              🎉
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Cari unit..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
          >
            <option value="all">Semua Status</option>
            <option value="available">Tersedia</option>
            <option value="booked">Dipesan</option>
            <option value="sold">Terjual</option>
          </select>

          <select
            value={filterBlock}
            onChange={(e) => setFilterBlock(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
          >
            <option value="all">Semua Blok</option>
            {uniqueBlocks.map((block) => (
              <option key={block} value={block}>
                {block}
              </option>
            ))}
          </select>

          <select
            value={filterHouseType}
            onChange={(e) => setFilterHouseType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
          >
            <option value="all">Semua Tipe Rumah</option>
            {houseTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>

          {/* Hidden: Add button not needed - units should match siteplan blocks */}
          {/* <button
            onClick={addNewUnit}
            className="px-6 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors"
          >
            + Tambah Unit
          </button> */}
        </div>
      </div>

      {/* Units Table */}
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Unit</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tipe Rumah</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Dimensi</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Posisi</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUnits.map((unit) => (
                <motion.tr
                  key={unit.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900">{unit.number}</div>
                    <div className="text-sm text-gray-500">{unit.block}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{unit.house_type_name}</td>
                  <td className="px-6 py-4">
                    <div className="text-gray-700">{unit.dimensions}</div>
                    <div className="text-xs text-gray-500">Dimensi</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-gray-700">{unit.position}</div>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(unit.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(unit)}
                        className="px-3 py-1 text-sm text-[#1a3a2e] hover:text-[#2d5a46] font-medium"
                      >
                        Edit
                      </button>
                      {/* Hidden: Delete button not needed - units match siteplan structure */}
                      {/* <button
                        onClick={() => deleteUnit(unit.id)}
                        className="px-3 py-1 text-sm text-red-600 hover:text-red-800 font-medium"
                      >
                        Hapus
                      </button> */}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUnits.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Tidak ada unit yang ditemukan
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {showModal && editingUnit && (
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
            >
              <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingUnit.id ? 'Edit Unit' : 'Tambah Unit Baru'}
                  </h2>
                </div>

                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Blok
                      </label>
                      <select
                        value={editingUnit.block}
                        onChange={(e) => setEditingUnit({ ...editingUnit, block: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                      >
                        <option value="all">Pilih Blok</option>
                        {uniqueBlocks.map((block) => (
                          <option key={block} value={block}>
                            {block}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nomor Unit
                      </label>
                      <input
                        type="text"
                        value={editingUnit.number}
                        onChange={(e) => setEditingUnit({ ...editingUnit, number: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                        placeholder="A-01"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tipe Rumah
                      </label>
                      <select
                        value={editingUnit.house_type_id}
                        onChange={(e) => {
                          const selectedType = houseTypes.find(t => t.id === e.target.value);
                          if (selectedType) {
                            setEditingUnit({
                              ...editingUnit,
                              house_type_id: selectedType.id,
                              house_type_name: selectedType.name,
                            });
                          }
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                      >
                        <option value="">Pilih Tipe Rumah</option>
                        {houseTypes.map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.name}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">
                        Kelola tipe rumah di menu "House Types"
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Dimensi
                      </label>
                      <input
                        type="text"
                        value={editingUnit.dimensions}
                        onChange={(e) => setEditingUnit({ ...editingUnit, dimensions: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                        placeholder="6m × 10m"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Status
                      </label>
                      <select
                        value={editingUnit.status}
                        onChange={(e) => setEditingUnit({ ...editingUnit, status: e.target.value as any })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                      >
                        <option value="Available">Tersedia</option>
                        <option value="Booked">Dipesan</option>
                        <option value="Sold">Terjual</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Posisi / Deskripsi
                      </label>
                      <input
                        type="text"
                        value={editingUnit.position}
                        onChange={(e) => setEditingUnit({ ...editingUnit, position: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e]"
                        placeholder="Hadap Timur · Jalan Utama 6m"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-gray-200 flex justify-end gap-4">
                  <button
                    onClick={closeModal}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={saveUnit}
                    className="px-6 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors"
                  >
                    Simpan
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
