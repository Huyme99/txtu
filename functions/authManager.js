import axios from 'axios';
import fs from 'fs';
import { HttpsProxyAgent } from 'https-proxy-agent';

class AuthManager {
  constructor(authToken, refreshToken, proxy = null, tokenFile = 'token.txt', lineIndex = 0) {
    this.authToken = authToken;
    this.refreshToken = refreshToken;
    this.proxy = proxy;
    this.tokenFile = tokenFile;
    this.lineIndex = lineIndex;
    this.clientId = '8O5CHlxgoJmnEnJsK0zMKHRNNJEt5fpp';
    this.authUrl = 'https://auth.ambient.xyz/oauth/token';
  }

  getToken() {
    return this.authToken;
  }

  getTokenExpiry() {
    try {
      const payload = JSON.parse(Buffer.from(this.authToken.split('.')[1], 'base64').toString());
      return payload.exp * 1000;
    } catch {
      return 0;
    }
  }

  getTimeUntilExpiry() {
    return Math.max(0, this.getTokenExpiry() - Date.now());
  }

  isTokenExpired() {
    return this.getTimeUntilExpiry() < 30 * 60 * 1000; // 30 phút
  }

  async refreshAccessToken() {
    console.log('🔄 Đang refresh token...');
    
    const config = {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Origin': 'https://app.ambient.xyz',
        'Referer': 'https://app.ambient.xyz/'
      }
    };

    if (this.proxy) {
      config.httpsAgent = new HttpsProxyAgent(this.proxy);
    }

    const response = await axios.post(this.authUrl, 
      new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: this.clientId,
        refresh_token: this.refreshToken
      }).toString(),
      config
    );

    this.authToken = response.data.access_token;
    if (response.data.refresh_token) {
      this.refreshToken = response.data.refresh_token;
    }

    this.updateTokenFile();
    
    const minutesLeft = Math.round(this.getTimeUntilExpiry() / 60000);
    console.log(`✅ Token refreshed! Hết hạn sau ${minutesLeft} phút`);
    return this.authToken;
  }

  updateTokenFile() {
    try {
      const lines = fs.readFileSync(this.tokenFile, 'utf8').trim().split('\n');
      lines[this.lineIndex] = `${this.authToken}|${this.refreshToken}`;
      fs.writeFileSync(this.tokenFile, lines.join('\n'));
    } catch (error) {
      console.log('⚠️ Không thể cập nhật token file:', error.message);
    }
  }

  async ensureValidToken() {
    if (this.isTokenExpired()) {
      await this.refreshAccessToken();
    }
    return this.authToken;
  }
}

export default AuthManager;
