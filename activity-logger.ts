import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ACTIVITY_LOG_FILE = path.resolve(__dirname, 'activity-logs.json');
const PUBLIC_ACTIVITY_LOG = path.resolve(__dirname, 'public', 'activity-logs.json');
const MAX_LOGS = 50; // Keep last 50 activities

export interface ActivityLog {
  id: string;
  type:
    | 'unit_update'
    | 'unit_create'
    | 'house_type_update'
    | 'booking'
    | 'sold'
    | 'video_create'
    | 'video_update'
    | 'video_delete'
    | 'article_create'
    | 'article_update'
    | 'article_delete';
  message: string;
  details: {
    unitNumber?: string;
    block?: string;
    houseType?: string;
    oldStatus?: string;
    newStatus?: string;
    changes?: string[];
    videoId?: string;
    articleId?: string;
    title?: string;
    category?: string;
  };
  timestamp: string; // ISO 8601
  date: string; // Human readable: "14 Januari 2026"
  time: string; // Human readable: "14:22 WIB"
}

function loadLogs(): ActivityLog[] {
  try {
    if (fs.existsSync(ACTIVITY_LOG_FILE)) {
      const content = fs.readFileSync(ACTIVITY_LOG_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (error) {
    console.error('Failed to load activity logs:', error);
  }
  return [];
}

function saveLogs(logs: ActivityLog[]): void {
  try {
    // Keep only last MAX_LOGS entries
    const trimmed = logs.slice(-MAX_LOGS);
    
    // Save to both locations
    fs.writeFileSync(ACTIVITY_LOG_FILE, JSON.stringify(trimmed, null, 2), 'utf-8');
    fs.writeFileSync(PUBLIC_ACTIVITY_LOG, JSON.stringify(trimmed, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save activity logs:', error);
  }
}

function formatDate(date: Date): { date: string; time: string } {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return {
    date: `${day} ${month} ${year}`,
    time: `${hours}:${minutes} WIB`
  };
}

export function logActivity(
  type: ActivityLog['type'],
  message: string,
  details: ActivityLog['details']
): void {
  const logs = loadLogs();
  const now = new Date();
  const { date, time } = formatDate(now);
  
  const newLog: ActivityLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    type,
    message,
    details,
    timestamp: now.toISOString(),
    date,
    time
  };
  
  logs.push(newLog);
  saveLogs(logs);
  
  console.log(`[Activity Log] ${type}: ${message}`);
}

export function getRecentActivities(limit: number = 20): ActivityLog[] {
  const logs = loadLogs();
  return logs.slice(-limit).reverse(); // Most recent first
}
