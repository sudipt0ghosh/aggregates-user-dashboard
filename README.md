# Dashboard API

A Node.js Express API that aggregates user dashboard data from external APIs with advanced Redis caching.

## Features

- **User Dashboard Aggregation**: Fetches user details and posts from JSONPlaceholder API
- **Advanced Redis Caching**: 
  - Automatic TTL-based expiration (60 seconds)
  - Fault-tolerant (works without Redis)
  - Manual cache invalidation
  - Persistent across app restarts
- **Error Handling**: Robust error handling for API failures
- **Parallel Data Fetching**: Uses Promise.allSettled for efficient concurrent requests

## Project Structure

```
app.js                 # Main server file
controllers/
  dashboard.controller.js  # Request handlers
routes/
  api.js               # API routes
services/
  dashboard.service.js # Business logic and caching
package.json           # Dependencies and scripts
```

## Installation

1. Clone or download the project
2. Install dependencies:
   ```bash
   npm install
   ```
3. Install and start Redis (optional, but recommended for caching):
   - On Windows: Redis is pre-installed via winget
   - Start Redis server:
     ```bash
     "C:\Program Files\Redis\redis-server.exe"
     ```

## Usage

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

The server will start on port 3000.

## API Endpoints

### GET /api/dashboard/:userId
Retrieves dashboard data for a specific user.

**Parameters:**
- `userId` (path): User ID (number)

**Response:**
```json
{
  "id": 1,
  "name": "Leanne Graham",
  "email": "Sincere@april.biz",
  "company": "Romaguera-Crona",
  "posts": [
    {
      "userId": 1,
      "id": 101,
      "title": "sunt aut facere...",
      "body": "quia et suscipit..."
    }
  ]
}
```

**Example:**
```bash
curl http://localhost:3000/api/dashboard/1
```

### DELETE /api/dashboard/:userId/cache
Invalidates the cache for a specific user, forcing fresh data on next request.

**Parameters:**
- `userId` (path): User ID (number)

**Response:**
```json
{
  "message": "Cache invalidated"
}
```

**Example:**
```bash
curl -X DELETE http://localhost:3000/api/dashboard/1/cache
```

## Caching Behavior

- **With Redis**: Data is cached for 60 seconds. Subsequent requests serve from cache.
- **Without Redis**: Each request fetches fresh data from APIs.
- **Cache Invalidation**: Use the DELETE endpoint to clear cache manually.
- **Error Resilience**: If Redis fails, the API continues to work without caching.

## Dependencies

- **express**: Web framework
- **axios**: HTTP client for API calls
- **redis**: Redis client for caching
- **nodemon**: Development auto-restart (dev dependency)

## Error Handling

The API handles various error scenarios:
- User not found (404)
- External API failures (500)
- Invalid requests (400)
- Cache connection issues (logged, but API continues)

## Development Notes

- Uses `Promise.allSettled` for parallel API calls
- Implements custom error objects with status codes
- Graceful degradation when Redis is unavailable
- Comprehensive logging for cache hits/misses and errors

## Testing

You can test the API using tools like curl, Postman, or browser:

1. Start the server: `npm run dev`
2. Make requests to `http://localhost:3000/api/dashboard/1`
3. Observe cache behavior in console logs
4. Test cache invalidation with DELETE requests</content>
<parameter name="filePath">c:\Users\test\Downloads\APP\README.md