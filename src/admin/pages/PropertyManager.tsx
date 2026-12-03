import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import bundledData from '../../../data.json';

interface ProjectData {
  name: string;
  tagline: string;
  description: string;
  whatsapp: string;
}

interface PricingData {
  starting_price: number;
  dp_percentage: number;
  booking_fee: number;
  installment_period: number;
}

interface Benefit {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export default function PropertyManager() {
  const [activeTab, setActiveTab] = useState<'project' | 'pricing' | 'benefits'>('project');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [projectForm, setProjectForm] = useState<ProjectData>({
    name: '',
    tagline: '',
    description: '',
    whatsapp: '',
  });

  const [pricingForm, setPricingForm] = useState<PricingData>({
    starting_price: 0,
    dp_percentage: 0,
    booking_fee: 0,
    installment_period: 0,
  });

  const [benefits, setBenefits] = useState<Benefit[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const applyData = (jsonData: any) => {
      setData(jsonData);
      setProjectForm({
        name: jsonData.project?.name || '',
        tagline: jsonData.project?.tagline || '',
        description: jsonData.project?.description || jsonData.project?.hero_subtitle || '',
        whatsapp: jsonData.project?.whatsapp || jsonData.project?.whatsapp_number || '',
      });

      setPricingForm({
        starting_price:
          jsonData.pricing?.starting_price ?? jsonData.pricing?.subsidi_ceiling_price ?? 0,
        dp_percentage: jsonData.pricing?.dp_percentage ?? jsonData.pricing?.dp_amount ?? 0,
        booking_fee: jsonData.pricing?.booking_fee ?? 0,
        installment_period:
          jsonData.pricing?.installment_period ?? jsonData.pricing?.installment_max_months ?? 0,
      });

      const rawBenefits = Array.isArray(jsonData.benefits) ? jsonData.benefits : [];
      setBenefits(
        rawBenefits.map((b: any, idx: number) => ({
          id: typeof b.id === 'number' ? b.id : idx + 1,
          title: b.title || '',
          description: b.description || b.detail || '',
          icon: b.icon || '✓',
        }))
      );
    };

    try {
      const response = await fetch('/data.json');
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const jsonData = await response.json();
      applyData(jsonData);
    } catch {
      applyData(bundledData);
    } finally {
      setLoading(false);
    }
  };

  const saveProject = async () => {
    setSaving(true);
    // TODO: Implement API call to save data
    setTimeout(() => {
      alert('Data project berhasil disimpan!');
      setSaving(false);
    }, 1000);
  };

  const savePricing = async () => {
    setSaving(true);
    // TODO: Implement API call to save data
    setTimeout(() => {
      alert('Data pricing berhasil disimpan!');
      setSaving(false);
    }, 1000);
  };

  const saveBenefits = async () => {
    setSaving(true);
    // TODO: Implement API call to save data
    setTimeout(() => {
      alert('Data benefits berhasil disimpan!');
      setSaving(false);
    }, 1000);
  };

  const addBenefit = () => {
    const newBenefit: Benefit = {
      id: benefits.length + 1,
      title: 'Benefit Baru',
      description: 'Deskripsi benefit',
      icon: '✨',
    };
    setBenefits([...benefits, newBenefit]);
  };

  const updateBenefit = (id: number, field: keyof Benefit, value: string) => {
    setBenefits(benefits.map(b => 
      b.id === id ? { ...b, [field]: value } : b
    ));
  };

  const deleteBenefit = (id: number) => {
    if (confirm('Hapus benefit ini?')) {
      setBenefits(benefits.filter(b => b.id !== id));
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Property Manager</h1>
        <p className="text-gray-600">Kelola informasi project, pricing, dan benefits</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b border-gray-200">
        {[
          { id: 'project', label: 'Project Info' },
          { id: 'pricing', label: 'Pricing' },
          { id: 'benefits', label: 'Benefits' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-3 font-medium transition-colors relative ${
              activeTab === tab.id
                ? 'text-[#1a3a2e]'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1a3a2e]"
              />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100">
        {activeTab === 'project' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Project
              </label>
              <input
                type="text"
                value={projectForm.name}
                onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tagline
              </label>
              <input
                type="text"
                value={projectForm.tagline}
                onChange={(e) => setProjectForm({ ...projectForm, tagline: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi
              </label>
              <textarea
                value={projectForm.description}
                onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={projectForm.whatsapp}
                onChange={(e) => setProjectForm({ ...projectForm, whatsapp: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                placeholder="6283806901299"
              />
            </div>

            <button
              onClick={saveProject}
              disabled={saving}
              className="px-8 py-3 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Project Info'}
            </button>
          </motion.div>
        )}

        {activeTab === 'pricing' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Starting Price (Rp)
                </label>
                <input
                  type="number"
                  value={pricingForm.starting_price}
                  onChange={(e) => setPricingForm({ ...pricingForm, starting_price: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  DP Percentage (%)
                </label>
                <input
                  type="number"
                  value={pricingForm.dp_percentage}
                  onChange={(e) => setPricingForm({ ...pricingForm, dp_percentage: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Booking Fee (Rp)
                </label>
                <input
                  type="number"
                  value={pricingForm.booking_fee}
                  onChange={(e) => setPricingForm({ ...pricingForm, booking_fee: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Installment Period (bulan)
                </label>
                <input
                  type="number"
                  value={pricingForm.installment_period}
                  onChange={(e) => setPricingForm({ ...pricingForm, installment_period: Number(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                />
              </div>
            </div>

            <button
              onClick={savePricing}
              disabled={saving}
              className="px-8 py-3 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Pricing'}
            </button>
          </motion.div>
        )}

        {activeTab === 'benefits' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Daftar Benefits</h3>
              <button
                onClick={addBenefit}
                className="px-4 py-2 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors text-sm"
              >
                + Tambah Benefit
              </button>
            </div>

            <div className="space-y-4">
              {benefits.map((benefit) => (
                <div key={benefit.id} className="p-6 border border-gray-200 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Icon (emoji)
                      </label>
                      <input
                        type="text"
                        value={benefit.icon}
                        onChange={(e) => updateBenefit(benefit.id, 'icon', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title
                      </label>
                      <input
                        type="text"
                        value={benefit.title}
                        onChange={(e) => updateBenefit(benefit.id, 'title', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={benefit.description}
                        onChange={(e) => updateBenefit(benefit.id, 'description', e.target.value)}
                        rows={2}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1a3a2e] focus:border-transparent"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => deleteBenefit(benefit.id)}
                    className="mt-4 px-4 py-2 text-red-600 hover:text-red-800 text-sm"
                  >
                    🗑️ Hapus
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={saveBenefits}
              disabled={saving}
              className="px-8 py-3 bg-[#1a3a2e] text-white rounded-lg hover:bg-[#2d5a46] transition-colors disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Benefits'}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
