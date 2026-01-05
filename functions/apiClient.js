import axios from 'axios';
import { HttpsProxyAgent } from 'https-proxy-agent';

class ApiClient {
  constructor(authToken, teamId = null, proxy = null) {
    this.baseUrl = 'https://api.ambient.xyz';
    this.authToken = authToken;
    this.teamId = teamId;
    this.proxy = proxy;
    this.axiosInstance = this.createAxiosInstance();
  }

  createAxiosInstance() {
    const config = {};
    if (this.proxy) {
      config.httpsAgent = new HttpsProxyAgent(this.proxy);
    }
    return axios.create(config);
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.authToken}`,
      'Accept': '*/*',
      'Origin': 'https://app.ambient.xyz',
      'Referer': 'https://app.ambient.xyz/',
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    };
    if (this.teamId) {
      headers['x-ambient-team-id'] = this.teamId;
    }
    return headers;
  }

  async getUserInfo() {
    const response = await this.axiosInstance.get(`${this.baseUrl}/user-info`, {
      headers: this.getHeaders()
    });
    return response.data;
  }

  async sendChat(message, previousResponseId = null, onChunk = null) {
    const payload = {
      input: [{ role: 'user', content: message }],
      instructions: 'You are an extremely helpful, detailed, and thorough AI assistant. Always provide comprehensive, well-researched, and extensive answers. Include multiple examples, step-by-step explanations, relevant context, and additional insights. Never give short or brief answers - always elaborate thoroughly with rich detail. Explain concepts from multiple angles and perspectives. If discussing code, provide complete working examples with detailed comments.',
      store: true,
      stream: true,
      emit_usage: true,
      emit_verified: true,
      emit_ambient_events: true,
      wait_for_verification: true,
      previous_response_id: previousResponseId,
      top_response_id: previousResponseId,
      thinking_budget: 4000
    };

    const response = await this.axiosInstance.post(`${this.baseUrl}/v1/responses`, payload, {
      headers: this.getHeaders(),
      responseType: 'stream',
      timeout: 60000 // 60s timeout
    });

    return new Promise((resolve, reject) => {
      let fullResponse = '';
      let responseId = null;
      let currentText = '';
      let lastChunkTime = Date.now();

      // Timeout nếu không nhận data trong 30s
      const timeoutCheck = setInterval(() => {
        if (Date.now() - lastChunkTime > 30000) {
          clearInterval(timeoutCheck);
          response.data.destroy();
          resolve({ success: true, response: fullResponse, responseId, fullText: currentText });
        }
      }, 5000);

      response.data.on('data', (chunk) => {
        lastChunkTime = Date.now();
        const text = chunk.toString();
        fullResponse += text;

        // Parse response_id
        const idMatch = text.match(/"id"\s*:\s*"([^"]+)"/);
        if (idMatch) responseId = idMatch[1];

        // Parse streaming text
        const textMatches = text.match(/"text"\s*:\s*"([^"]+)"/g);
        if (textMatches && onChunk) {
          textMatches.forEach(m => {
            const match = m.match(/"text"\s*:\s*"([^"]+)"/);
            if (match) {
              const newText = match[1].replace(/\\n/g, ' ').replace(/\\"/g, '"');
              currentText += newText;
              onChunk(newText, currentText);
            }
          });
        }
      });

      response.data.on('end', () => {
        clearInterval(timeoutCheck);
        resolve({ success: true, response: fullResponse, responseId, fullText: currentText });
      });

      response.data.on('error', (err) => {
        clearInterval(timeoutCheck);
        reject(new Error(`Stream error: ${err.message}`));
      });
    });
  }
}

export default ApiClient;
