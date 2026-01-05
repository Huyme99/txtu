import fs from 'fs';

export function loadTokens(file = 'token.txt') {
  try {
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    return lines.map((line, index) => {
      const [accessToken, refreshToken] = line.split('|');
      return { accessToken: accessToken.trim(), refreshToken: refreshToken?.trim(), index };
    }).filter(t => t.accessToken);
  } catch {
    return [];
  }
}

export function loadProxies(file = 'proxy.txt') {
  try {
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    return lines.map(line => {
      line = line.trim();
      if (!line || line.startsWith('#')) return null;
      // Nếu chưa có http:// thì thêm vào
      if (!line.startsWith('http://') && !line.startsWith('https://')) {
        line = `http://${line}`;
      }
      return line;
    }).filter(Boolean);
  } catch {
    return [];
  }
}

export function loadQuestions(file = 'question.txt') {
  try {
    const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
    return lines.map(line => line.trim()).filter(Boolean);
  } catch {
    return ['Hello', 'What is AI?', 'Tell me about blockchain'];
  }
}

export function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Lấy N câu hỏi unique từ pool, tránh trùng với các account khác
export function getUniqueQuestions(allQuestions, usedQuestions, count) {
  const available = allQuestions.filter(q => !usedQuestions.has(q));
  const selected = [];
  
  for (let i = 0; i < count && available.length > 0; i++) {
    const idx = Math.floor(Math.random() * available.length);
    selected.push(available[idx]);
    usedQuestions.add(available[idx]);
    available.splice(idx, 1);
  }
  
  return selected;
}
