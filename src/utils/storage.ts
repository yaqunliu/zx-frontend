const TOKEN_KEY = "access_token";
const USER_INFO_KEY = "user_info";

export const storage = {
  // Token 相关
  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },
  
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  
  removeToken(): void {
    localStorage.removeItem(TOKEN_KEY);
  },
  
  // 用户信息相关
  setUserInfo(user: any): void {
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(user));
  },
  
  getUserInfo(): any | null {
    const userStr = localStorage.getItem(USER_INFO_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },
  
  removeUserInfo(): void {
    localStorage.removeItem(USER_INFO_KEY);
  },
  
  // 清除所有登录信息
  clearAuth(): void {
    this.removeToken();
    this.removeUserInfo();
  },
};