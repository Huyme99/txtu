import blessed from 'blessed';
import { ApiClient, AuthManager, loadTokens, loadProxies, loadQuestions, getUniqueQuestions } from './functions/index.js';

const MIN_DELAY_MS = 30 * 1000; // 30 giây
const MAX_DELAY_MS = 60 * 1000; // 1 phút  
const MIN_MESSAGES_PER_CHAT = 8;
const MAX_MESSAGES_PER_CHAT = 15;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Global state
const globalUsedQuestions = new Set();
const accountStates = [];
let currentTab = 0;
let screen, tabBar, contentBox, statusBar;

function createUI(accountCount) {
  screen = blessed.screen({
    smartCSR: true,
    title: 'Ambient Auto Chat Bot'
  });

  // Tab bar - căn giữa, chữ to
  tabBar = blessed.box({
    parent: screen,
    top: 0,
    left: 0,
    width: '100%',
    height: 3,
    align: 'center',
    valign: 'middle',
    tags: true,
    style: { fg: 'white', bg: 'black', bold: true }
  });

  // Content area
  contentBox = blessed.log({
    parent: screen,
    top: 3,
    left: 0,
    width: '100%',
    height: '100%-6',
    border: { type: 'line' },
    style: { border: { fg: 'cyan' } },
    scrollable: true,
    alwaysScroll: true,
    scrollbar: { ch: '█', style: { fg: 'cyan' } },
    tags: false
  });

  // Status bar
  statusBar = blessed.box({
    parent: screen,
    bottom: 0,
    left: 0,
    width: '100%',
    height: 3,
    content: '← → Chuyển tab | 1-9 Chọn tab | Q Thoát | Đang chạy...',
    align: 'center',
    valign: 'middle',
    tags: false,
    style: { fg: 'black', bg: 'green' }
  });

  // Key bindings
  screen.key(['left', 'h'], () => switchTab(-1));
  screen.key(['right', 'l'], () => switchTab(1));
  screen.key(['q', 'C-c'], () => {
    screen.destroy();
    process.exit(0);
  });

  for (let i = 1; i <= 9; i++) {
    screen.key([String(i)], () => {
      if (i <= accountStates.length) {
        currentTab = i - 1;
        renderTabs();
        renderContent();
      }
    });
  }

  screen.render();
}

function renderTabs() {
  let tabContent = '';

  accountStates.forEach((state, i) => {
    const isActive = i === currentTab;
    const status = state.status === 'running' ? '●' : state.status === 'done' ? '✓' : state.status === 'error' ? '✗' : '○';
    const name = state.name || `Acc ${i + 1}`;

    if (isActive) {
      tabContent += `{bold}[ ${status} ${name} ]{/bold}  `;
    } else {
      tabContent += `  ${status} ${name}   `;
    }
  });

  tabBar.setContent(tabContent);
  screen.render();
}

function renderContent() {
  if (accountStates.length === 0) return;

  const state = accountStates[currentTab];
  contentBox.setContent('');

  contentBox.log(`━━━ ${state.name || 'Account ' + (currentTab + 1)} ━━━`);
  contentBox.log(`💰 Credits: ${state.credits?.toFixed(6) || '...'}`);
  contentBox.log(`📨 Messages: ${state.totalMessages} | 💬 Chatbox: #${state.chatboxCount}`);
  contentBox.log(`📊 Status: ${state.status}`);
  contentBox.log('─────────────────────────────────────');

  state.logs.slice(-50).forEach(log => {
    contentBox.log(log);
  });

  screen.render();
}

function addLog(accountIndex, message) {
  const time = new Date().toLocaleTimeString();
  const logMsg = `[${time}] ${message}`;

  accountStates[accountIndex].logs.push(logMsg);

  if (accountIndex === currentTab) {
    contentBox.log(logMsg);
    screen.render();
  }
}

function updateStatus(accountIndex, updates) {
  Object.assign(accountStates[accountIndex], updates);
  renderTabs();
  if (accountIndex === currentTab) {
    renderContent();
  }
}

function switchTab(direction) {
  currentTab = (currentTab + direction + accountStates.length) % accountStates.length;
  renderTabs();
  renderContent();
}

async function runAccount(token, proxy, allQuestions, accountIndex) {
  const { accessToken, refreshToken, index } = token;

  updateStatus(accountIndex, { status: 'connecting' });
  addLog(accountIndex, '🔄 Đang kết nối...');

  const authManager = new AuthManager(accessToken, refreshToken, proxy, 'token.txt', index);

  try {
    await authManager.ensureValidToken();
  } catch (error) {
    addLog(accountIndex, `❌ Lỗi token: ${error.message}`);
    updateStatus(accountIndex, { status: 'error' });
    return;
  }

  const apiClient = new ApiClient(authManager.getToken(), null, proxy);

  let userInfo;
  let selectedTeam;

  try {
    userInfo = await apiClient.getUserInfo();

    // Tìm team có credits cao nhất (ưu tiên team của manager)
    const teams = userInfo.teams || [];
    selectedTeam = teams.reduce((best, team) => {
      const teamCredits = team.credits || 0;
      const bestCredits = best?.credits || 0;
      return teamCredits > bestCredits ? team : best;
    }, teams[0]);

    apiClient.teamId = selectedTeam?.id;

    const name = userInfo.user.name;
    const credits = selectedTeam?.credits || 0;

    updateStatus(accountIndex, { name, credits, status: 'running' });

    addLog(accountIndex, `👋 Xin chào ${name}!`);
    addLog(accountIndex, `🏢 Team: ${selectedTeam?.name || 'Personal'}`);
    addLog(accountIndex, `💰 Credits: ${credits.toFixed(6)}`);

    // Log tất cả teams để debug
    teams.forEach((t, i) => {
      addLog(accountIndex, `   Team ${i + 1}: ${t.name} - ${(t.credits || 0).toFixed(4)} credits`);
    });
  } catch (error) {
    addLog(accountIndex, `❌ Lỗi: ${error.message}`);
    updateStatus(accountIndex, { status: 'error' });
    return;
  }

  let credits = selectedTeam?.credits || 0;

  while (credits > 0) {
    const chatboxCount = accountStates[accountIndex].chatboxCount + 1;
    updateStatus(accountIndex, { chatboxCount });

    let responseId = null;
    const messagesInThisChat = randomInt(MIN_MESSAGES_PER_CHAT, MAX_MESSAGES_PER_CHAT);

    addLog(accountIndex, `💬 Chatbox #${chatboxCount} - ${messagesInThisChat} tin nhắn`);

    const questions = getUniqueQuestions(allQuestions, globalUsedQuestions, messagesInThisChat);

    if (questions.length === 0) {
      addLog(accountIndex, '⚠️ Hết câu hỏi!');
      break;
    }

    for (const question of questions) {
      if (authManager.isTokenExpired()) {
        try {
          await authManager.refreshAccessToken();
          apiClient.authToken = authManager.getToken();
          addLog(accountIndex, '🔄 Token refreshed');
        } catch {
          addLog(accountIndex, '❌ Refresh token thất bại');
          updateStatus(accountIndex, { status: 'error' });
          return;
        }
      }

      try {
        addLog(accountIndex, `📤 Q: "${question.substring(0, 50)}..."`);

        // Hiển thị response realtime
        let lastLoggedLength = 0;
        const result = await apiClient.sendChat(question, responseId, (chunk, fullText) => {
          // Cập nhật log realtime mỗi 50 ký tự
          if (fullText.length - lastLoggedLength >= 50) {
            addLog(accountIndex, `📥 ...${fullText.slice(-60)}`);
            lastLoggedLength = fullText.length;
          }
        });

        responseId = result.responseId || responseId;

        if (result.fullText) {
          addLog(accountIndex, `📥 A: "${result.fullText.substring(0, 80)}..."`);
        }

        const totalMessages = accountStates[accountIndex].totalMessages + 1;

        const info = await apiClient.getUserInfo();
        // Tìm team có credits cao nhất
        const bestTeam = (info.teams || []).reduce((best, team) => {
          return (team.credits || 0) > (best?.credits || 0) ? team : best;
        }, info.teams[0]);

        // Switch sang team mới nếu team hiện tại hết credits
        if (bestTeam?.id !== apiClient.teamId && (bestTeam?.credits || 0) > 0) {
          addLog(accountIndex, `🔄 Chuyển sang team: ${bestTeam.name}`);
          apiClient.teamId = bestTeam.id;
        }

        credits = bestTeam?.credits || 0;

        updateStatus(accountIndex, { credits, totalMessages });
        addLog(accountIndex, `💰 Credits: ${credits.toFixed(6)}`);

        if (credits <= 0) {
          addLog(accountIndex, '🎉 Hết credits!');
          updateStatus(accountIndex, { status: 'done' });
          return;
        }

        const delayMs = randomInt(MIN_DELAY_MS, MAX_DELAY_MS);
        const delayMinutes = (delayMs / 60000).toFixed(1);
        addLog(accountIndex, `⏳ Chờ ${delayMinutes} phút...`);
        await sleep(delayMs);
      } catch (error) {
        addLog(accountIndex, `❌ ${error.message}`);
        if (error.message.includes('401')) {
          try {
            await authManager.refreshAccessToken();
            apiClient.authToken = authManager.getToken();
          } catch {
            updateStatus(accountIndex, { status: 'error' });
            return;
          }
        }
        await sleep(randomInt(MIN_DELAY_MS, MAX_DELAY_MS));
      }
    }

    addLog(accountIndex, '➡️ Chuyển chatbox mới...');
    await sleep(2000);
  }

  updateStatus(accountIndex, { status: 'done' });
  addLog(accountIndex, '✅ Hoàn thành!');
}

function extractResponseText(streamData) {
  try {
    const matches = streamData.match(/"text"\s*:\s*"([^"]+)"/g);
    if (matches && matches.length > 0) {
      const texts = matches.map(m => m.match(/"text"\s*:\s*"([^"]+)"/)[1]);
      return texts.join('').replace(/\\n/g, ' ');
    }
  } catch { }
  return '';
}

async function main() {
  const tokens = loadTokens('token.txt');
  const proxies = loadProxies('proxy.txt');
  const questions = loadQuestions('question.txt');

  if (tokens.length === 0) {
    console.log('❌ Không tìm thấy token trong token.txt');
    console.log('Format: access_token|refresh_token (mỗi dòng 1 account)');
    return;
  }

  tokens.forEach((_, i) => {
    accountStates.push({
      name: `Account ${i + 1}`,
      credits: 0,
      totalMessages: 0,
      chatboxCount: 0,
      status: 'waiting',
      logs: []
    });
  });

  createUI(tokens.length);
  renderTabs();
  renderContent();

  const promises = tokens.map((token, i) => {
    const proxy = proxies[i] || null;
    return runAccount(token, proxy, questions, i);
  });

  await Promise.all(promises);

  statusBar.setContent('✅ Hoàn thành tất cả! | Q Thoát');
  screen.render();
}

main();
