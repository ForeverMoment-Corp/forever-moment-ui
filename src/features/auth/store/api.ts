import axios from '@/utils/Http';
import { getLoginSession } from '@/utils/storage';

export const loginApi = async (credentials: any) => {
    try {
        const response = await axios.post('auth/login', credentials);
        // Backend returns data in response.data.response
        if (response.data && response.data.code === 200) {
            return response.data.response;
        }
        throw new Error(response.data?.msg || 'Login failed');
    } catch (error) {
        throw error;
    }
};

/**
 * POST /auth/logout revokes the session's refresh token: the backend reads the REFRESH token (not the
 * access token) from the Authorization header. Nothing to revoke when no refresh token was kept.
 */
export const logoutApi = async () => {
    const refreshToken = getLoginSession('refresh_token');
    if (!refreshToken) return null;
    const response = await axios.post('auth/logout', null, { headers: { Authorization: `Bearer ${refreshToken}` } });
    return response.data;
};
