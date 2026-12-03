# PANGESTU PROPERTY - Admin Dashboard

Modern React-based CMS for managing BUMI INDAH LESTARI 2 property website.

## 🚀 Quick Start

### Access Admin Panel
Navigate to: `http://localhost:3000/admin`

### Default Credentials
- **Username**: `admin`
- **Password**: `admin123`

⚠️ **IMPORTANT**: Change these credentials in production!

---

## 📋 Features Completed

### ✅ Phase 4 Implementation (100%)

#### 1. **Admin Dashboard** (`pages/AdminDashboard.tsx`)
- **Real-time Statistics**
  - Total units, available, booked, sold
  - Conversion rate calculation
  - Live data from `data.json`
- **Activity Feed**
  - Recent bookings, sales, inquiries
  - Timeline view with icons
- **Quick Stats Sidebar**
  - Conversion rate progress bar
  - Unit distribution breakdown
  - Quick action buttons

#### 2. **Property Manager** (`pages/PropertyManager.tsx`)
- **3 Main Tabs**:
  1. **Project Info**
     - Project name, tagline, description
     - WhatsApp number management
  2. **Pricing**
     - Starting price
     - DP percentage
     - Booking fee
     - Installment period
  3. **Benefits**
     - Add/edit/delete benefits
     - Icon, title, description
     - Drag-reorder (future enhancement)

#### 3. **Unit Manager** (`pages/UnitManager.tsx`)
- **Unit Overview**
  - Stats cards (available/booked/sold)
  - Real-time unit count
- **Advanced Filtering**
  - Search by unit number/block
  - Filter by status (available/booked/sold)
  - Filter by block (A/B/C)
- **Unit CRUD Operations**
  - Add new unit
  - Edit existing unit
  - Delete unit
  - Modal-based editing
- **Unit Details**
  - Block, number, type (30/60, 36/72)
  - Land area, building area
  - Price management
  - Status management
  - Facing direction (utara/selatan/timur/barat)

#### 4. **Gallery Manager** (`pages/GalleryManager.tsx`)
- **Image Categories**
  - Hero images
  - House types
  - Kitchen (before/after)
  - Facilities
  - Location
- **Upload System**
  - Drag & drop (future enhancement)
  - File browser
  - Category selection
  - Alt text for SEO
- **Gallery Grid**
  - Responsive layout
  - Hover effects
  - Delete functionality
  - Category filtering

#### 5. **Settings Page** (`pages/SettingsPage.tsx`)
- **4 Settings Tabs**:
  1. **General Settings**
     - Site name & tagline
     - Maintenance mode toggle
  2. **Contact Information**
     - WhatsApp, email, support email
     - Office address & hours
  3. **Notifications**
     - Email notifications toggle
     - WhatsApp notifications toggle
  4. **Security**
     - Password change form
     - Session management
     - Current session info

---

## 🏗️ Architecture

### Component Structure
```
src/admin/
├── AdminApp.tsx           # Main admin shell with routing
├── components/
│   └── AdminLogin.tsx     # Authentication component
├── pages/
│   ├── AdminDashboard.tsx  # Dashboard overview
│   ├── PropertyManager.tsx # Project/pricing/benefits
│   ├── UnitManager.tsx     # Unit CRUD operations
│   ├── GalleryManager.tsx  # Image management
│   └── SettingsPage.tsx    # App settings
└── README.md              # This file
```

### State Management
- **Local State**: React `useState` for UI state
- **Data Source**: Currently reading from `/data.json`
- **Future**: Will integrate with Express API + MySQL

### Authentication
- **Current**: Demo login (admin/admin123)
- **Storage**: `localStorage` for session persistence
- **Future**: JWT tokens with API validation

---

## 🎨 Design System

### Colors
- **Primary**: `#1a3a2e` (Deep Forest Green)
- **Secondary**: `#f4e4c1` (Champagne Gold)
- **Status Colors**:
  - Available: Green (#22c55e)
  - Booked: Yellow (#eab308)
  - Sold: Purple (#a855f7)

### Typography
- **Headings**: Fraunces (Serif)
- **Body**: Plus Jakarta Sans
- **Fallback**: System fonts

### UI Components
- **Motion**: Framer Motion for animations
- **Icons**: Lucide React + Emoji
- **Layout**: Responsive Tailwind CSS

---

## 🔄 Data Flow (Current)

```
User Action → State Update → UI Re-render
                ↓
        (TODO: API Call)
                ↓
         Update data.json
                ↓
        Persist to MySQL
```

### Current Limitations
- ⚠️ Data changes are **NOT persisted** yet
- ⚠️ Refresh page will reset all changes
- ⚠️ No real authentication/authorization

---

## 🚧 TODO (Phase 5-8)

### Phase 5: Backend API Integration
- [ ] Create Express API endpoints
  - `POST /api/admin/project` - Update project info
  - `POST /api/admin/pricing` - Update pricing
  - `POST /api/admin/benefits` - Update benefits
  - `GET/POST/PUT/DELETE /api/admin/units/:id` - Unit CRUD
  - `POST /api/admin/gallery/upload` - Image upload
  - `DELETE /api/admin/gallery/:id` - Delete image
- [ ] Connect admin forms to API
- [ ] Add loading states & error handling
- [ ] Implement proper authentication (JWT)

### Phase 6: MySQL Database Migration
- [ ] Create database schema
- [ ] Migrate `data.json` to MySQL tables:
  - `projects`
  - `pricing`
  - `benefits`
  - `units`
  - `gallery_images`
  - `admin_users`
- [ ] Update API to use MySQL queries
- [ ] Add database migrations system

### Phase 7: Advanced Features
- [ ] Real-time notifications
- [ ] Email integration
- [ ] WhatsApp API integration
- [ ] Export data (CSV, Excel)
- [ ] Bulk unit import
- [ ] Image optimization
- [ ] Backup & restore

### Phase 8: Testing & Deployment
- [ ] Unit tests (Vitest)
- [ ] E2E tests (Playwright)
- [ ] Security audit
- [ ] Performance optimization
- [ ] Production deployment
- [ ] SSL certificate
- [ ] Domain setup

---

## 🔐 Security Notes

### Production Checklist
- [ ] Change default admin credentials
- [ ] Use environment variables for secrets
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Enable HTTPS only
- [ ] Set up proper CORS
- [ ] Implement role-based access control
- [ ] Add audit logging
- [ ] Regular security updates

---

## 📱 Responsive Design

The admin panel is fully responsive:
- **Desktop**: Full sidebar + content
- **Tablet**: Collapsible sidebar
- **Mobile**: Hamburger menu

---

## 🎯 Key Metrics Tracked

- Total units
- Available units
- Booked units
- Sold units
- Conversion rate (sold/total)
- Recent activity timeline

---

## 💡 Tips

1. **Data Persistence**: Changes are currently in-memory only. Refresh loses data.
2. **Testing**: Use different browsers/incognito to test multi-user scenarios.
3. **Images**: Uploaded images are preview URLs, not saved to server yet.
4. **Logout**: Clears `localStorage` and returns to login.

---

## 📞 Support

For questions or issues:
- Check console logs (F12)
- Review network tab for failed requests
- Verify `data.json` structure

---

**Built with ❤️ for PANGESTU PROPERTY**  
*Modern Real Estate Marketing Platform*
