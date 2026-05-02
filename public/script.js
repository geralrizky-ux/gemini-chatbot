const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const themeToggle = document.getElementById('dark-mode-toggle');

/**
 * State lokal untuk menyimpan riwayat percakapan.
 * Sesuai dengan spesifikasi backend: [{ "role": "user", "text": "..." }, ...]
 */
let conversation = [];

// Logika Toggle Dark Mode
themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', targetTheme);
  themeToggle.textContent = targetTheme === 'dark' ? '☀️' : '🌙';
  
  // Simpan preferensi ke localStorage (Production-ready)
  localStorage.setItem('theme', targetTheme);
});

// Muat tema yang disimpan saat halaman dimuat
if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeToggle.textContent = '☀️';
}

/**
 * Memformat teks dari AI agar enak dibaca.
 * Mengubah markdown bold (**) menjadi tag HTML strong.
 */
function formatText(text) {
  if (!text) return "";
  // Escape HTML sederhana untuk keamanan lalu ganti markdown bold
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
    
  return escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add user message to UI and local history
  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });
  input.value = '';

  // 2. Tampilkan animasi loading bot
  const modelMessageElement = appendMessage('bot', '<div class="typing-loader"></div>', true);

  try {
    // 3. Kirim request ke API backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) throw new Error(`Server error: ${response.status}`);

    const data = await response.json();

    // 4. Ganti animasi loading dengan jawaban AI
    if (data && data.result) {
      modelMessageElement.innerHTML = formatText(data.result);
      // Simpan jawaban bot ke riwayat untuk konteks berikutnya
      conversation.push({ role: 'model', text: data.result });
    } else if (data && data.error) {
      modelMessageElement.textContent = `Error: ${data.error}`;
    } else {
      modelMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error:', error);
    modelMessageElement.textContent = 'Failed to get response from server.';
  }
});

/**
 * Menambahkan balon chat ke dalam box.
 * @param {string} sender - 'user' atau 'bot'
 * @param {string} text - Isi pesan
 * @param {boolean} isHTML - Apakah teks mengandung HTML (untuk loader/formatting)
 */
function appendMessage(sender, text, isHTML = false) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  if (isHTML) {
    msg.innerHTML = text;
  } else {
    msg.textContent = text;
  }
  
  chatBox.appendChild(msg);
  // Auto-scroll ke bawah agar pesan terbaru terlihat
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
