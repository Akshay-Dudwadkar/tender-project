# Tender Management System - Getting Started

## ✅ System Status: READY TO USE

### 🖥️ Running Services
- **Backend API**: http://localhost:5000
- **Frontend UI**: http://localhost:3001
- **Database**: MySQL (tender_db) - Fresh & Ready

### 🧪 Test the System

#### 1. **Register as Owner**
   - Go to http://localhost:3001/register
   - Select Role: "Tender Owner"
   - Fill Company Details (Company Name, GST Number required for owners)
   - Click Create Account

#### 2. **Register as Vendor**
   - Go to http://localhost:3001/register
   - Select Role: "Vendor / Bidder"
   - Fill Company Details (Company Name)
   - Click Create Account

#### 3. **Login**
   - Go to http://localhost:3001 (or http://localhost:3001/login)
   - Use credentials from registration
   - Click Sign In

### 📊 Database Schema Created
✅ **Users** table - Stores owner and vendor accounts  
✅ **Tenders** table - Tender listings with BOQ data  
✅ **TenderPasses** table - Access request & approval system  
✅ **Bids** table - Bid submissions and evaluation  

### 🔌 API Endpoints Available

**Authentication**
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login with email/password

**Tender Management**
- `POST /api/tender/create` - Create new tender (Owner)
- `GET /api/tender/list` - List all tenders (Vendor)
- `GET /api/tender/:tenId` - Get tender details
- `PUT /api/tender/:tenId` - Update tender
- `PATCH /api/tender/:tenId/publish` - Publish tender

**Tender Pass (Access Control)**
- `POST /api/tender-pass/request` - Request access (Vendor)
- `GET /api/tender-pass/pending` - View requests (Owner)
- `PATCH /api/tender-pass/:passId/approve` - Approve request (Owner)

**Bid Management**
- `POST /api/bid/submit` - Submit bid (Vendor)
- `GET /api/bid/vendor/all` - View my bids (Vendor)
- `GET /api/bid/tender/:tenId` - View tender bids (Owner)
- `PATCH /api/bid/:bidId/rate` - Rate bid (Owner)
- `PATCH /api/bid/:bidId/award` - Award bid (Owner)

### 🚀 Next Steps
1. Test user registration (both Owner and Vendor)
2. Create a tender as Owner
3. Request access as Vendor
4. Approve request as Owner
5. Submit bid as Vendor
6. Evaluate and award bid as Owner

### 📝 Notes
- All passwords are hashed with bcryptjs
- JWT tokens expire in 7 days
- Database uses Sequelize ORM with MySQL
- Both Owner and Vendor roles are fully implemented
- Pre-bid approval system is enabled by default

### 🛠️ Troubleshooting

If you get login errors:
1. Make sure both servers are running
2. Check that your browser is accessing http://localhost:3001
3. Clear browser cache and try again
4. Check console (F12) for any JavaScript errors

If you get API errors:
1. Verify backend is running on port 5000
2. Check that your JWT token is sent in Authorization header
3. Verify database connection in terminal output
