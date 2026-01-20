const axios = require('axios');
const redis = require('redis');

const USER_API_URL = 'https://jsonplaceholder.typicode.com/users';
const POSTS_API_URL = 'https://jsonplaceholder.typicode.com/posts';

// Redis client for advanced caching
const client = redis.createClient();
let isRedisConnected = false;
client.connect()
    .then(() => {
        isRedisConnected = true;
        console.log('Connected to Redis');
    })
    .catch((err) => {
        console.warn('Redis connection failed:', err.message, '- Continuing without cache');
    });

const CACHE_TTL_SECONDS = 60; // 1 minute cache TTL in seconds

const getDashboardData = async (userId) => {
    // 1. Check Cache
    if (isRedisConnected) {
        try {
            const cachedData = await client.get(String(userId));
            if (cachedData) {
                console.log(`[Cache Hit] Serving userId: ${userId}`);
                return JSON.parse(cachedData);
            }
        } catch (err) {
            console.warn('Redis cache check failed:', err.message);
            // Continue without cache
        }
    }

    console.log(`[API Fetch] Fetching data for userId: ${userId}`);

    try {
        // 2. Fetch Data in Parallel
        const [userResponse, postsResponse] = await Promise.allSettled([
            axios.get(`${USER_API_URL}/${userId}`),
            axios.get(`${POSTS_API_URL}?userId=${userId}`)
        ]);

        // 3. Handle User Fetch Errors (Priority)
        if (userResponse.status === 'rejected') {
            const err = userResponse.reason;
            if (err.response && err.response.status === 404) {
                throw { status: 404, message: 'User not found' };
            }
            throw { status: err.response?.status || 500, message: 'Failed to fetch user data' };
        }

        // 4. Handle Posts Fetch Errors (Optional: can return empty array if posts fail, but requirement implies robust handling)
        // If posts fail, we could throw or just give empty list. 
        // "Handle cases where the external API is down". 
        // If posts are down, maybe we still want to show the user? 
        // For this exercise, let's treat posts failure as non-critical or critical?
        // Let's treat it as critical for the "dashboard" to be complete.
        if (postsResponse.status === 'rejected') {
            throw { status: postsResponse.reason.response?.status || 500, message: 'Failed to fetch posts data' };
        }

        const user = userResponse.value.data;
        const posts = postsResponse.value.data;

        // 5. Merge Data
        const dashboardData = {
            id: user.id,
            name: user.name,
            email: user.email,
            company: user.company?.name || user.company, // Handle structure variations if any
            posts: posts
        };

        // 6. Set Cache
        if (isRedisConnected) {
            try {
                console.log(`[Cache Set] Caching data for userId: ${userId} for ${CACHE_TTL_SECONDS} seconds`);
                await client.setEx(String(userId), CACHE_TTL_SECONDS, JSON.stringify(dashboardData));
            } catch (err) {
                console.warn('Redis cache set failed:', err.message);
                // Continue without setting cache
            }
        }

        return dashboardData;

    } catch (error) {
        throw error;
    }
};

const invalidateCache = async (userId) => {
    if (isRedisConnected) {
        try {
            await client.del(String(userId));
            console.log(`[Cache Invalidated] Cleared cache for userId: ${userId}`);
            return true;
        } catch (err) {
            console.warn('Redis cache invalidation failed:', err.message);
            return false;
        }
    }
    return false; // No cache to invalidate
};

module.exports = {
    getDashboardData,
    invalidateCache
};
