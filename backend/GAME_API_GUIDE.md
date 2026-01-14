# 🎮 Game API Route Separation Guide

To facilitate three-person team collaboration, the game APIs have been separated into three independent files:

## 📁 File Structure

```
backend/src/routes/
├── mapping.js    - Mapping Game API (Assignee: TBD)
├── sorting.js    - Sorting Game API (Assignee: TBD)
├── dialogue.js   - Dialogue Game API (Assignee: TBD)
└── games.js      - General Game History API
```

## 🔗 API Endpoints

### Mapping Game

- `POST /api/games/mapping` - Submit mapping game results
- `GET /api/games/mapping/:studentId` - Get student's mapping game records

### Sorting Game

- `POST /api/games/sorting` - Submit sorting game results
- `GET /api/games/sorting/:studentId` - Get student's sorting game records

### Dialogue Game

- `POST /api/games/dialogue` - Submit dialogue game results
- `GET /api/games/dialogue/:studentId` - Get student's dialogue game records

### General Game History

- `GET /api/games/:studentId/history` - Get all game history for a student

## 📝 Request Format

All games use the same basic request format:

```json
{
  "studentId": "student001",
  "unitId": 1,
  "gameData": {
    // Game-specific data goes here
    // Each team member can define specific fields for their assigned game
  },
  "post_class": false  // Optional, whether this is an after-class game
}
```

## 🔧 Development Guide

### Each game assignee needs to

1. **Complete Database Schema**
   - Add specific fields to the corresponding game table
   - Update the `simple_schema.sql` file

2. **Update Validation Schema**
   - Update `gameData` validation rules in their respective route files
   - Add specific field validation based on game requirements

3. **Implement Game Logic**
   - Add game data processing logic in the `POST` endpoint
   - Implement scoring, progress calculation, and other features

## 📄 Example Development Steps (Using Mapping Game as Example)

1. **Update Database Schema**

```sql
-- Add fields to the mapping_game_attempts table
ALTER TABLE mapping_game_attempts ADD COLUMN placements JSONB;
ALTER TABLE mapping_game_attempts ADD COLUMN completion_time INTEGER;
ALTER TABLE mapping_game_attempts ADD COLUMN score INTEGER;
```

2. **Update Validation Schema**

```javascript
// Update in mapping.js
const mappingGameSchema = Joi.object({
  studentId: Joi.string().required(),
  unitId: Joi.number().integer().required(),
  gameData: Joi.object({
    placements: Joi.array().items(Joi.object({
      iconId: Joi.string().required(),
      x: Joi.number().required(),
      y: Joi.number().required()
    })).required(),
    completionTime: Joi.number().integer().required(),
    score: Joi.number().integer().min(0).max(100).required()
  }).required(),
  post_class: Joi.boolean().optional().default(false),
});
```

3. **Implement Data Saving**

```javascript
// Update data insertion logic in POST endpoint
const {data: attempt, error} = await supabaseAdmin
  .from("mapping_game_attempts")
  .insert([
    {
      studentID: studentId,
      unitID: unitId,
      post_class,
      placements: gameData.placements,
      completion_time: gameData.completionTime,
      score: gameData.score,
    },
  ])
  .select()
  .single();
```

## 🚀 Testing APIs

After starting the server, you can test using the following curl commands:

```bash
# Test mapping game
curl -X POST http://localhost:3001/api/games/mapping \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "studentId": "student001",
    "unitId": 1,
    "gameData": {
      "test": "data"
    }
  }'

# Get mapping game records
curl -X GET http://localhost:3001/api/games/mapping/student001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🤝 Collaboration Tips

- Each person is responsible for their own game file to avoid merge conflicts
- All common functionality should be placed in `games.js`
- Please sync with the team promptly when making database schema changes
- Use different `unitId` values when testing to avoid data conflicts
