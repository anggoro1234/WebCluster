/**
 * Simple API Server for CRUD operations on data.json
 */
import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';

const app = express();
const PORT = 3000;
const DATA_FILE = path.resolve('./data.json');

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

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

interface PropertyData {
  project: Record<string, any>;
  pricing: Record<string, any>;
  benefits: any[];
  buyer_journey: any[];
  proximity: any[];
  house_types: HouseType[];
  units: any[];
}

function loadData(): PropertyData {
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

function saveData(data: PropertyData): void {
  const tmpFile = DATA_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

// GET all house types
app.get('/api/house-types', (_req, res) => {
  try {
    const data = loadData();
    res.json({ success: true, data: data.house_types });
  } catch (error) {
    console.error('Error loading house types:', error);
    res.status(500).json({ success: false, error: 'Failed to load house types' });
  }
});

// CREATE new house type
app.post('/api/house-types', (req, res) => {
  try {
    const data = loadData();
    const newHouseType: HouseType = req.body;
    
    if (!newHouseType.name || !newHouseType.id) {
      res.status(400).json({ success: false, error: 'Name and ID are required' });
      return;
    }
    
    if (data.house_types.some(ht => ht.id === newHouseType.id)) {
      res.status(409).json({ success: false, error: 'House type with this ID already exists' });
      return;
    }
    
    data.house_types.push(newHouseType);
    saveData(data);
    
    console.log(`✅ Created house type: ${newHouseType.name}`);
    res.json({ success: true, data: newHouseType });
  } catch (error) {
    console.error('Error creating house type:', error);
    res.status(500).json({ success: false, error: 'Failed to create house type' });
  }
});

// UPDATE existing house type
app.put('/api/house-types/:id', (req, res) => {
  try {
    const data = loadData();
    const houseTypeId = req.params.id;
    const updatedHouseType: HouseType = req.body;
    
    const index = data.house_types.findIndex(ht => ht.id === houseTypeId);
    
    if (index === -1) {
      res.status(404).json({ success: false, error: 'House type not found' });
      return;
    }
    
    data.house_types[index] = { ...data.house_types[index], ...updatedHouseType, id: houseTypeId };
    saveData(data);
    
    console.log(`✅ Updated house type: ${data.house_types[index].name}`);
    res.json({ success: true, data: data.house_types[index] });
  } catch (error) {
    console.error('Error updating house type:', error);
    res.status(500).json({ success: false, error: 'Failed to update house type' });
  }
});

// DELETE house type
app.delete('/api/house-types/:id', (req, res) => {
  try {
    const data = loadData();
    const houseTypeId = req.params.id;
    
    const index = data.house_types.findIndex(ht => ht.id === houseTypeId);
    
    if (index === -1) {
      res.status(404).json({ success: false, error: 'House type not found' });
      return;
    }
    
    const deleted = data.house_types.splice(index, 1)[0];
    saveData(data);
    
    console.log(`🗑️  Deleted house type: ${deleted.name}`);
    res.json({ success: true, data: deleted });
  } catch (error) {
    console.error('Error deleting house type:', error);
    res.status(500).json({ success: false, error: 'Failed to delete house type' });
  }
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API Server is running' });
});

// Serve data.json for compatibility
app.get('/data.json', (_req, res) => {
  try {
    const data = loadData();
    res.json(data);
  } catch (error) {
    console.error('Error loading data.json:', error);
    res.status(500).json({ error: 'Failed to load data' });
  }
});

// ============ UNITS API ============

// GET all units
app.get('/api/units', (_req, res) => {
  try {
    const data = loadData();
    res.json({ success: true, data: data.units });
  } catch (error) {
    console.error('Error loading units:', error);
    res.status(500).json({ success: false, error: 'Failed to load units' });
  }
});

// CREATE new unit
app.post('/api/units', (req, res) => {
  try {
    const data = loadData();
    const newUnit = req.body;
    
    if (!newUnit.block || !newUnit.number || !newUnit.id) {
      res.status(400).json({ success: false, error: 'Block, number, and ID are required' });
      return;
    }
    
    if (data.units.some(u => u.id === newUnit.id)) {
      res.status(409).json({ success: false, error: 'Unit with this ID already exists' });
      return;
    }
    
    data.units.push(newUnit);
    saveData(data);
    
    console.log(`✅ Created unit: ${newUnit.block}-${newUnit.number}`);
    res.json({ success: true, data: newUnit });
  } catch (error) {
    console.error('Error creating unit:', error);
    res.status(500).json({ success: false, error: 'Failed to create unit' });
  }
});

// UPDATE existing unit
app.put('/api/units/:id', (req, res) => {
  try {
    const data = loadData();
    const unitId = req.params.id;
    const updatedUnit = req.body;
    
    const index = data.units.findIndex(u => u.id === unitId);
    
    if (index === -1) {
      res.status(404).json({ success: false, error: 'Unit not found' });
      return;
    }
    
    data.units[index] = { ...data.units[index], ...updatedUnit, id: unitId };
    saveData(data);
    
    console.log(`✅ Updated unit: ${data.units[index].block}-${data.units[index].number}`);
    res.json({ success: true, data: data.units[index] });
  } catch (error) {
    console.error('Error updating unit:', error);
    res.status(500).json({ success: false, error: 'Failed to update unit' });
  }
});

// DELETE unit
app.delete('/api/units/:id', (req, res) => {
  try {
    const data = loadData();
    const unitId = req.params.id;
    
    const index = data.units.findIndex(u => u.id === unitId);
    
    if (index === -1) {
      res.status(404).json({ success: false, error: 'Unit not found' });
      return;
    }
    
    const deleted = data.units.splice(index, 1)[0];
    saveData(data);
    
    console.log(`🗑️  Deleted unit: ${deleted.block}-${deleted.number}`);
    res.json({ success: true, data: deleted });
  } catch (error) {
    console.error('Error deleting unit:', error);
    res.status(500).json({ success: false, error: 'Failed to delete unit' });
  }
});

app.listen(PORT, () => {
  console.log('\n🚀 API Server Ready!\n');
  console.log(`   API Endpoint: http://localhost:${PORT}/api`);
  console.log(`   Health Check: http://localhost:${PORT}/api/health`);
  console.log(`   House Types:  http://localhost:${PORT}/api/house-types\n`);
  console.log('   Press Ctrl+C to stop\n');
});
