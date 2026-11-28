const SocialLinkApi = {
  normalizeBaseUrl(rawUrl) {
    return String(rawUrl || '').trim().replace(/\/+$/, '');
  },

  async createPage(baseUrl, payload) {
    const cleanBase = this.normalizeBaseUrl(baseUrl);
    if (!cleanBase) {
      throw new Error('Thiếu API Server URL.');
    }

    const res = await fetch(`${cleanBase}/api/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || `Yêu cầu thất bại (${res.status})`);
    }

    return data;
  }
};
