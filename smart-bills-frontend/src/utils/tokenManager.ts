// Token management utilities
export class TokenManager {
  private static readonly TOKEN_KEY = 'authToken';
  private static readonly USER_KEY = 'user';
  private static readonly TOKEN_EXPIRY_KEY = 'tokenExpiry';
  
  // Store token with expiration time
  static setToken(token: string, expiresIn?: number): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    
    // Set expiration time (default to 24 hours if not provided)
    const expiryTime = Date.now() + (expiresIn || 24 * 60 * 60 * 1000);
    localStorage.setItem(this.TOKEN_EXPIRY_KEY, expiryTime.toString());
  }

  // Get token if it's still valid
  static getToken(): string | null {
    const token = localStorage.getItem(this.TOKEN_KEY);
    const expiry = localStorage.getItem(this.TOKEN_EXPIRY_KEY);
    
    if (!token) {
      return null;
    }

    // If no expiry is set, assume token is valid (for demo mode)
    if (!expiry) {
      return token;
    }

    // Check if token is expired
    const expiryTime = parseInt(expiry);
    if (Date.now() > expiryTime) {
      console.log('Token expired:', { now: Date.now(), expiry: expiryTime });
      this.clearToken();
      return null;
    }

    return token;
  }

  // Check if token is valid and not expired
  static isTokenValid(): boolean {
    return this.getToken() !== null;
  }

  // Clear token and related data
  static clearToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.TOKEN_EXPIRY_KEY);
  }

  // Get time until token expires (in milliseconds)
  static getTimeUntilExpiry(): number {
    const expiry = localStorage.getItem(this.TOKEN_EXPIRY_KEY);
    if (!expiry) return 0;
    
    const expiryTime = parseInt(expiry);
    const timeLeft = expiryTime - Date.now();
    return Math.max(0, timeLeft);
  }

  // Check if token will expire soon (within 5 minutes)
  static isTokenExpiringSoon(): boolean {
    const timeLeft = this.getTimeUntilExpiry();
    return timeLeft > 0 && timeLeft < 5 * 60 * 1000; // 5 minutes
  }
}