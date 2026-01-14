# 🎮 Educational Game Platform Backend

Node.js + Express backend API for the educational game platform with PostgreSQL (Supabase) database.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Supabase account and project
- npm or yarn

### Setup

1. **Install dependencies**

   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration**

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your Supabase credentials:

   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   JWT_SECRET=your_super_secret_jwt_key
   ```

3. **Database Setup**

   Execute the schema in your Supabase SQL Editor:

   ```sql
   -- Run the contents of src/db/simple_schema.sql
   ```

4. **Start Development Server**

   ```bash
   npm start
   ```

   Server will start on <http://localhost:3001>

## 📡 API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/user_info` - Get current user information

### Students

- `GET /api/students/:studentId` - Get student profile information
- `GET /api/students/:studentId/progress` - Get student learning progress
- `GET /api/students/:studentId/awards` - Get student earned awards/badges

### Games

- `POST /api/games/mapping` - Submit mapping game result
- `GET /api/games/mapping/:studentId` - Get mapping game attempts for a student
- `POST /api/games/sorting` - Submit sorting game result  
- `GET /api/games/sorting/:studentId` - Get sorting game attempts for a student
- `POST /api/games/dialogue` - Submit dialogue game result
- `GET /api/games/dialogue/:studentId` - Get dialogue game attempts for a student
- `GET /api/games/:studentId/history` - Get combined game history for a student

### Teachers

- `GET /api/teacher/students` - Get all students for teacher
- `GET /api/teacher/progress/:unitId` - Get class progress for specific unit
- `GET /api/teacher/units` - Get all available units

## 🗄️ Database Schema

### Core Tables

- **users** - User authentication and basic information
  - `userID` (VARCHAR) - Primary key, unique identifier
  - `password` (VARCHAR) - Hashed password
  - `firstName`, `lastName` (VARCHAR) - User name
  - `created_at`, `updated_at` (TIMESTAMP)

- **students** - Student profiles and statistics
  - `studentID` (VARCHAR) - Primary key
  - `userID` (VARCHAR) - Foreign key to users table
  - `starsNumber` (INTEGER) - Student's accumulated stars
  - `grade`, `school` (VARCHAR) - Student details
  - `created_at`, `updated_at` (TIMESTAMP)

- **teachers** - Teacher profiles
  - `teacherID` (VARCHAR) - Primary key  
  - `userID` (VARCHAR) - Foreign key to users table
  - `created_at` (TIMESTAMP)

- **units** - Educational units/lessons
  - `unitID` (SERIAL) - Primary key
  - `unitNumber` (INTEGER) - Unit sequence number
  - `unitName` (VARCHAR) - Unit display name
  - `created_at` (TIMESTAMP)

- **awards** - Available badges/achievements
  - `awardID` (SERIAL) - Primary key
  - `badgeName` (VARCHAR) - Badge display name
  - `badgeNumber` (INTEGER) - Badge sequence number
  - `created_at` (TIMESTAMP)

- **student_awards** - Junction table for earned badges
  - `id` (SERIAL) - Primary key
  - `studentID` (VARCHAR) - Foreign key to students
  - `awardID` (INTEGER) - Foreign key to awards
  - `earned_at` (TIMESTAMP) - When badge was earned

### Game Data Tables

- **mapping_game_attempts** - Map building game results

  ```sql
  -- Schema to be defined
  ```

- **sorting_game_attempts** - Sorting game results  

  ```sql
  -- Schema to be defined
  ```

- **dialogue_game_attempts** - Dialogue game results

  ```sql
  -- Schema to be defined
  ```

## 🔒 Authentication & Security

- **JWT Tokens** - Stateless authentication
- **bcrypt** - Password hashing  
- **Rate Limiting** - API protection
- **CORS** - Cross-origin request security
- **Helmet** - Security headers
- **Role-based Access Control** - Student/Teacher permissions

## 🏗️ Project Structure

```text
backend/
├── src/
│   ├── config/          # Supabase database configuration
│   ├── middleware/      # Authentication and error handling
│   ├── routes/          # API route handlers
│   ├── db/             # Database schema files
│   └── index.js        # Express app setup
├── package.json        # Dependencies and scripts
└── .env.example       # Environment template
```

## 🛠️ Development

### Available Scripts

```bash
npm start        # Start server
npm run dev      # Start development server with nodemon (if available)
npm test         # Run tests (to be implemented)
```

### Sample Users (from schema)

**Teacher Account:**

- User ID: `teacher001`
- Password: `password123`

**Student Accounts:**

- User ID: `student001` (John Doe)
- User ID: `student002` (Jane Smith)
- User ID: `student003` (Amy Wilson)
- Password: `password123` (for all students)

## 🔧 Configuration

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3001` |
| `SUPABASE_URL` | Supabase project URL | `https://xxx.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anon key | `eyJ...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key | `eyJ...` |
| `JWT_SECRET` | JWT signing secret | `your-secret-key` |
| `CORS_ORIGIN` | Frontend URL | `http://localhost:5173` |

## 🤝 API Usage Examples

### Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "userID": "student001",
    "password": "password123"
  }'
```

### Get Student Information

```bash
curl -X GET http://localhost:3001/api/students/student001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Submit Game Result

```bash
# Mapping Game
curl -X POST http://localhost:3001/api/games/mapping \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "studentId": "student001",
    "unitId": 1,
    "gameData": {
      # Your mapping game data here --- IGNORE ---
    }
  }'

# Sorting Game
curl -X POST http://localhost:3001/api/games/sorting \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "studentId": "student001",
    "unitId": 1,
    "gameData": {
      # Your sorting game data here --- IGNORE ---
    }
  }'

# Dialogue Game
curl -X POST http://localhost:3001/api/games/dialogue \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "studentId": "student001",
    "unitId": 1,
    "gameData": {
      # Your dialogue game data here --- IGNORE ---
    }
  }'
```

### Get Game History

```bash
# Get specific game attempts
curl -X GET http://localhost:3001/api/games/mapping/student001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get combined game history
curl -X GET http://localhost:3001/api/games/student001/history \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🚀 Deployment

### Production Checklist

- [ ] Set strong `JWT_SECRET`
- [ ] Configure Supabase production environment  
- [ ] Set up proper CORS origins
- [ ] Enable rate limiting
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

### Supabase Setup

1. Create new Supabase project
2. Copy database URL and keys to `.env`
3. Execute `simple_schema.sql` in SQL Editor
4. Enable Row Level Security if needed
5. Configure authentication settings

## 📝 License

MIT License - see LICENSE file for details

---

**Need help?** Check the API documentation or create an issue in the repository.
