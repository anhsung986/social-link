const API_STORAGE_KEY = 'sl_tunnel_api_url';

function currentPreset() {
  const key = document.getElementById('themeSelect').value;
  return SOCIAL_PRESETS[key] || SOCIAL_PRESETS.confession;
}

function applyPresetStyle(preset) {
  const root = document.documentElement.style;
  root.setProperty('--bg-page', preset.bgPage);
  root.setProperty('--accent', preset.accent);
  root.setProperty('--border', preset.border);
  root.setProperty('--badge-bg', preset.badgeBg);
  root.setProperty('--badge-text', preset.badgeText);
}

function isSafeHttpUrl(val) {
  return /^https?:\/\//i.test(String(val || '').trim());
}

function syncPreview() {
  const preset = currentPreset();
  applyPresetStyle(preset);

  const title = document.getElementById('titleInput').value.trim() || preset.title;
  const recipient = document.getElementById('recipientInput').value.trim() || 'Người nhận';
  const sender = document.getElementById('senderInput').value.trim() || 'Người gửi';
  const message = document.getElementById('messageInput').value.trim() || preset.message;
  const imageUrl = document.getElementById('imageInput').value.trim();
  const yesText = document.getElementById('yesTextInput').value.trim() || 'Đồng ý nha ❤️';
  const noText = document.getElementById('noTextInput').value.trim() || 'Đừng mơ 😅';

  const isConfession = preset.type === 'confession';
  document.getElementById('confessionBox').classList.toggle('hidden', !isConfession);
  document.getElementById('pvActions').classList.toggle('hidden', !isConfession);
  document.getElementById('pvReply').classList.add('hidden');
  document.getElementById('pvNo').style.transform = '';

  document.getElementById('pvBadge').textContent = preset.badge;
  document.getElementById('pvTitle').textContent = title;
  document.getElementById('pvRecipient').textContent = `Dành tặng: ${recipient}`;
  document.getElementById('pvMessage').textContent = message;
  document.getElementById('pvSender').textContent = `Từ: ${sender}`;
  document.getElementById('pvYes').textContent = yesText;
  document.getElementById('pvNo').textContent = noText;

  const imgWrap = document.getElementById('pvImgWrap');
  const imgEl = document.getElementById('pvImg');
  if (isSafeHttpUrl(imageUrl)) {
    imgEl.src = imageUrl;
    imgWrap.classList.remove('hidden');
  } else {
    imgEl.removeAttribute('src');
    imgWrap.classList.add('hidden');
  }
}

function initForm() {
  const apiInput = document.getElementById('apiUrlInput');
  const savedApi = localStorage.getItem(API_STORAGE_KEY);
  if (savedApi) {
    apiInput.value = savedApi;
  }

  apiInput.addEventListener('change', () => {
    localStorage.setItem(API_STORAGE_KEY, apiInput.value.trim());
  });

  ['themeSelect', 'titleInput', 'recipientInput', 'senderInput', 'messageInput', 'imageInput', 'yesTextInput', 'noTextInput']
    .forEach((id) => {
      document.getElementById(id).addEventListener('input', syncPreview);
      document.getElementById(id).addEventListener('change', syncPreview);
    });

  document.getElementById('pvYes').addEventListener('click', () => {
    const reply = document.getElementById('pvReply');
    reply.textContent = 'Yay! Cảm ơn bạn nhiều lắm! 💖';
    reply.classList.remove('hidden');
  });

  const pvNo = document.getElementById('pvNo');
  const dodge = () => {
    const dx = (Math.random() - 0.5) * 110;
    const dy = (Math.random() - 0.5) * 70;
    pvNo.style.transform = `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px)`;
  };
  pvNo.addEventListener('mouseenter', dodge);
  pvNo.addEventListener('click', dodge);

  document.getElementById('createForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const preset = currentPreset();
    const submitBtn = document.getElementById('submitBtn');
    const statusMsg = document.getElementById('statusMsg');
    const resultBox = document.getElementById('resultBox');
    const resultUrl = document.getElementById('resultUrl');

    const baseUrl = apiInput.value.trim();
    localStorage.setItem(API_STORAGE_KEY, baseUrl);

    submitBtn.disabled = true;
    statusMsg.textContent = 'Đang gửi tới server Termux để tạo file trên GitHub...';
    resultBox.classList.add('hidden');

    try {
      const payload = {
        type: preset.type,
        slug: document.getElementById('slugInput').value.trim(),
        title: document.getElementById('titleInput').value.trim() || preset.title,
        recipient: document.getElementById('recipientInput').value.trim() || 'Người nhận',
        sender: document.getElementById('senderInput').value.trim() || 'Người gửi',
        message: document.getElementById('messageInput').value.trim() || preset.message,
        imageUrl: document.getElementById('imageInput').value.trim(),
        yesText: document.getElementById('yesTextInput').value.trim(),
        noText: document.getElementById('noTextInput').value.trim(),
        bgPage: preset.bgPage,
        accent: preset.accent
      };

      const res = await SocialLinkApi.createPage(baseUrl, payload);
      resultUrl.value = res.url;
      resultBox.classList.remove('hidden');
      statusMsg.textContent = `Đã tạo ${res.path}`;
    } catch (err) {
      statusMsg.textContent = `Lỗi: ${err.message}`;
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.getElementById('copyBtn').addEventListener('click', async () => {
    const val = document.getElementById('resultUrl').value;
    try {
      await navigator.clipboard.writeText(val);
      document.getElementById('copyBtn').textContent = 'Đã copy';
      setTimeout(() => {
        document.getElementById('copyBtn').textContent = 'Copy';
      }, 1800);
    } catch (_) {
      document.getElementById('resultUrl').select();
    }
  });
}

initForm();
syncPreview();
