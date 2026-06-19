const PLATFORMS = {
  twitter: { label: 'Twitter/X', limit: 280, icon: '\u{1D4CF}' },
  instagram: { label: 'Instagram', limit: 2200, icon: '\u{1F4F7}' },
  linkedin: { label: 'LinkedIn', limit: 3000, icon: '\u{1F4BC}' },
  facebook: { label: 'Facebook', limit: 63206, icon: '\u{1F44D}' },
  tiktok: { label: 'TikTok', limit: 150, icon: '\u{1F3B5}' },
  threads: { label: 'Threads', limit: 500, icon: '\u{1F9F5}' }
};
const CTA_PHRASES = ['sign up','subscribe','follow','share','comment','dm me','click','link in bio','check out','join','download','try','get started','learn more','shop now','buy now','register','save','bookmark','tag'];
const PREMIUM_LICENSE = 'POSTCRAFT-2024-PREMIUM-V1';
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const D = {
  postContent: $('#postContent'),
  wordCount: $('#wordCount'), charCount: $('#charCount'), sentenceCount: $('#sentenceCount'),
  platformLimit: $('#platformLimit'),
  scoreValue: $('#scoreValue'),
  factorLength: $('#factorLength'), fillLength: $('#fillLength'),
  factorHashtags: $('#factorHashtags'), fillHashtags: $('#fillHashtags'),
  factorReadability: $('#factorReadability'), fillReadability: $('#fillReadability'),
  factorEmoji: $('#factorEmoji'), fillEmoji: $('#fillEmoji'),
  factorCTA: $('#factorCTA'), fillCTA: $('#fillCTA'),
  tipList: $('#tipList'), previewContent: $('#previewContent'),
  previewPlatformIcon: $('#previewPlatformIcon'),
  draftsGrid: $('#draftsGrid'), draftCount: $('#draftCount'),
  draftSearch: $('#draftSearch'), templatesGrid: $('#templatesGrid'),
  hashtagGroups: $('#hashtagGroups'), toastContainer: $('#toastContainer'),
  modalOverlay: $('#modalOverlay'), modalTitle: $('#modalTitle'),
  modalBody: $('#modalBody'), modalFooter: $('#modalFooter'),
  modalCloseBtn: $('#modalCloseBtn'), licenseKey: $('#licenseKey'),
  licenseStatus: $('#licenseStatus')
};
let state = {
  theme: localStorage.getItem('pc-theme') || 'dark',
  currentView: 'editor', currentPlatform: 'twitter',
  editingDraftId: null, drafts: [], hashtagGroups: [],
  customTemplates: [], premium: localStorage.getItem('pc-premium') === 'true'
};
function saveState() {
  localStorage.setItem('pc-drafts', JSON.stringify(state.drafts));
  localStorage.setItem('pc-hashtagGroups', JSON.stringify(state.hashtagGroups));
  localStorage.setItem('pc-customTemplates', JSON.stringify(state.customTemplates));
  localStorage.setItem('pc-premium', state.premium);
}
function loadState() {
  try {
    state.drafts = JSON.parse(localStorage.getItem('pc-drafts')) || [];
    state.hashtagGroups = JSON.parse(localStorage.getItem('pc-hashtagGroups')) || [];
    state.customTemplates = JSON.parse(localStorage.getItem('pc-customTemplates')) || [];
  } catch(e) { state.drafts = []; state.hashtagGroups = []; state.customTemplates = []; }
}
const BUILTIN_TEMPLATES = [
  { id: 't1', name: 'Product Launch', category: 'promotional', content: 'We are thrilled to announce the launch of [Product Name]!\n\nAfter months of hard work, we are finally here.\n\n[Key feature 1]\n[Key feature 2]\n\nReady to try it? [Link]\n\n#Launch #NewProduct' },
  { id: 't2', name: 'Tip of the Day', category: 'educational', content: '[Topic] Tip\n\nDid you know that [interesting fact]?\n\nHere is how you can use it:\n1. [Step 1]\n2. [Step 2]\n3. [Step 3]\n\nSave this for later!\n\n#[Topic] #Tips' },
  { id: 't3', name: 'Question to Followers', category: 'engagement', content: 'Let us talk about [Topic]!\n\nWhich side are you on?\n\nA) [Option A]\nB) [Option B]\n\nDrop your answer in the comments!\n\n#Discussion #[Topic]' },
  { id: 't4', name: 'Behind the Scenes', category: 'storytelling', content: 'A peek behind the curtain...\n\nHere is something most people do not know about [Topic/Us].\n\n[Story/anecdote]\n\n#BehindTheScenes #[Topic]' },
  { id: 't5', name: 'Weekend Special', category: 'promotional', content: 'Weekend Special!\n\nThis weekend only:\n- [Offer 1]\n- [Offer 2]\n\nUse code WEEKEND!\n\n[Link]\n\n#WeekendSpecial #[Topic]' },
  { id: 't6', name: 'Myth vs Fact', category: 'educational', content: 'Myth: [Common myth]\nFact: [Actual fact]\n\nA lot of people think [myth], but here is the truth.\n\n[Brief explanation]\n\nShare this to spread awareness!\n\n#MythBusted #Facts' },
  { id: 't7', name: 'Poll', category: 'engagement', content: 'Quick poll!\n\n[Question]\n\n1. [Option 1]\n2. [Option 2]\n3. [Option 3]\n\nReply with your number!\n\n#Poll #Community' },
  { id: 't8', name: 'Milestone', category: 'storytelling', content: 'We just hit [Number] [followers/customers]!\n\nThis would not have been possible without you.\n\nThank you for being on this journey.\n\n#Milestone #Grateful' },
  { id: 't9', name: 'Feature Spotlight', category: 'promotional', content: 'Feature Spotlight\n\nDid you know [Product] can do THIS?\n\n[Feature name] lets you:\n- [Benefit 1]\n- [Benefit 2]\n\nTry it today! [Link]\n\n#Features #[Product]' },
  { id: 't10', name: 'Monday Motivation', category: 'engagement', content: 'Good morning!\n\nThis week is all about [focus/goal].\n\nRemember: [motivational quote]\n\nTag someone who needs to hear this!\n\n#MondayMotivation #[Topic]' }
];
document.addEventListener('DOMContentLoaded', () => {
  loadState(); applyTheme(); renderAll(); attachEvents();
  updateEditorStats(); updateScore(); updatePreview();
});
function applyTheme() { document.documentElement.setAttribute('data-theme', state.theme); }
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('pc-theme', state.theme);
  applyTheme();
}
function switchView(view) {
  state.currentView = view;
  $$('.view').forEach(v => v.classList.remove('active'));
  const el = $(`#view-${view}`);
  if (el) el.classList.add('active');
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === view));
  if (view === 'drafts') renderDrafts();
  if (view === 'templates') renderTemplates();
  if (view === 'hashtags') renderHashtagGroups();
}
function attachEvents() {
  $$('.nav-item').forEach(n => n.addEventListener('click', () => switchView(n.dataset.view)));
  $$('[data-view="editor"]').forEach(n => n.addEventListener('click', (e) => { e.preventDefault(); switchView('editor'); }));
  $('#themeToggle').addEventListener('click', toggleTheme);
  $$('.seg-btn').forEach(b => b.addEventListener('click', () => {
    $$('.seg-btn').forEach(s => s.classList.remove('active'));
    b.classList.add('active');
    state.currentPlatform = b.dataset.platform;
    updateEditorStats(); updateScore(); updatePreview();
  }));
  D.postContent.addEventListener('input', () => { updateEditorStats(); updateScore(); updatePreview(); });
  $('#clearBtn').addEventListener('click', () => {
    D.postContent.value = ''; state.editingDraftId = null;
    updateEditorStats(); updateScore(); updatePreview();
    showToast('Editor cleared', 'info');
  });
  $('#copyBtn').addEventListener('click', async () => {
    const text = D.postContent.value.trim();
    if (!text) { showToast('Nothing to copy', 'error'); return; }
    try { await navigator.clipboard.writeText(text); showToast('Copied to clipboard!', 'success'); }
    catch { showToast('Failed to copy', 'error'); }
  });
  $('#saveDraftBtn').addEventListener('click', saveDraft);
  D.draftSearch.addEventListener('input', renderDrafts);
  $('#exportDraftsBtn').addEventListener('click', exportDrafts);
  $$('.cat-tab').forEach(t => t.addEventListener('click', () => {
    $$('.cat-tab').forEach(c => c.classList.remove('active'));
    t.classList.add('active');
    renderTemplates(t.dataset.cat);
  }));
  $('#addTemplateBtn').addEventListener('click', showAddTemplateModal);
  $('#addHashtagGroupBtn').addEventListener('click', showAddHashtagGroupModal);
  $('#premiumBtn').addEventListener('click', () => switchView('settings'));
  $('#upgradeBtn').addEventListener('click', () => {
    window.open('https://gumroad.com/l/postcraft', '_blank');
    showToast('Redirecting to Gumroad...', 'info');
  });
  $('#activateBtn').addEventListener('click', activateLicense);
  D.licenseKey.addEventListener('keydown', (e) => { if (e.key === 'Enter') activateLicense(); });
  $('#importDataBtn').addEventListener('click', () => $('#importFileInput').click());
  $('#importFileInput').addEventListener('change', importData);
  $('#exportDataBtn').addEventListener('click', exportAllData);
  $('#clearDataBtn').addEventListener('click', clearAllData);
  D.modalCloseBtn.addEventListener('click', closeModal);
  D.modalOverlay.addEventListener('click', (e) => { if (e.target === D.modalOverlay) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveDraft(); }
  });
}
function updateEditorStats() {
  const text = D.postContent.value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const sentences = text.trim() ? text.split(/[.!?]+/).filter(s => s.trim()).length : 0;
  const platform = PLATFORMS[state.currentPlatform];
  D.wordCount.textContent = `${words} words`;
  D.charCount.textContent = `${chars} chars`;
  D.sentenceCount.textContent = `${sentences} sentences`;
  D.platformLimit.textContent = `Limit: ${platform.limit}`;
}
function updateScore() {
  const text = D.postContent.value;
  const platform = PLATFORMS[state.currentPlatform];
  if (!text.trim()) {
    D.scoreValue.textContent = '\u2014';
    D.scoreValue.className = 'score-value';
    ['Length','Hashtags','Readability','Emoji','CTA'].forEach(id => {
      $(`#factor${id}`).textContent = '0/10';
      $(`#fill${id}`).style.width = '0%';
      $(`#fill${id}`).className = 'factor-fill';
    });
    D.tipList.innerHTML = '';
    return;
  }
  const lenScore = Math.min(10, Math.round((text.length / platform.limit) * 10));
  const lenFinal = Math.max(0, Math.min(10, text.length < 10 ? 2 : lenScore > 10 ? 7 : lenScore < 3 ? 3 : lenScore));
  const hashtags = text.match(/#\w+/g) || [];
  const hashtagScore = hashtags.length === 0 ? 2 : hashtags.length <= 3 ? 9 : hashtags.length <= 5 ? 7 : 5;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 3);
  const avgWords = sentences.length ? sentences.reduce((sum, s) => sum + s.trim().split(/\s+/).length, 0) / sentences.length : 0;
  let readabilityScore = 7;
  if (avgWords < 8) readabilityScore = 9;
  else if (avgWords < 12) readabilityScore = 8;
  else if (avgWords < 18) readabilityScore = 6;
  else if (avgWords < 25) readabilityScore = 4;
  else readabilityScore = 2;
  if (text.length < 20) readabilityScore = 5;
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;
  const emojis = text.match(emojiRegex) || [];
  const emojiCount = emojis.length;
  let emojiScore = 0;
  if (emojiCount === 0) emojiScore = 4;
  else if (emojiCount <= 2) emojiScore = 8;
  else if (emojiCount <= 4) emojiScore = 10;
  else if (emojiCount <= 6) emojiScore = 8;
  else emojiScore = 5;
  const lowerText = text.toLowerCase();
  const foundCTA = CTA_PHRASES.filter(phrase => lowerText.includes(phrase));
  const ctaScore = foundCTA.length === 0 ? 2 : foundCTA.length <= 2 ? 8 : 10;
  const overall = Math.round((lenFinal + hashtagScore + readabilityScore + emojiScore + ctaScore) / 5);
  D.scoreValue.textContent = overall;
  D.scoreValue.className = 'score-value ' + (overall >= 7 ? 'good' : overall >= 4 ? 'ok' : 'poor');
  const factors = [
    { id: 'Length', el: 'factorLength', fill: 'fillLength', score: lenFinal },
    { id: 'Hashtags', el: 'factorHashtags', fill: 'fillHashtags', score: hashtagScore },
    { id: 'Readability', el: 'factorReadability', fill: 'fillReadability', score: readabilityScore },
    { id: 'Emoji', el: 'factorEmoji', fill: 'fillEmoji', score: emojiScore },
    { id: 'CTA', el: 'factorCTA', fill: 'fillCTA', score: ctaScore }
  ];
  factors.forEach(f => {
    const pct = (f.score / 10) * 100;
    $(`#${f.el}`).textContent = `${f.score}/10`;
    const fill = $(`#${f.fill}`);
    fill.style.width = `${pct}%`;
    fill.className = 'factor-fill ' + (f.score >= 7 ? 'good' : f.score >= 4 ? 'ok' : 'poor');
  });
  const tips = [];
  if (text.length < 20) tips.push({ text: 'Your post is very short. Add more substance.', type: 'warn' });
  if (hashtags.length === 0) tips.push({ text: 'Add 1-3 relevant hashtags to increase reach.', type: 'warn' });
  if (hashtags.length > 5) tips.push({ text: 'Too many hashtags can look spammy. Stick to 3-5.', type: 'warn' });
  if (emojiCount === 0) tips.push({ text: 'An emoji or two can boost engagement.', type: 'warn' });
  if (foundCTA.length === 0) tips.push({ text: 'Add a call to action (e.g. "Share your thoughts").', type: 'warn' });
  if (readabilityScore < 5) tips.push({ text: 'Shorten your sentences for better readability.', type: 'warn' });
  if (text.length > platform.limit) tips.push({ text: `Exceeds ${platform.label}\'s limit by ${text.length - platform.limit} chars.`, type: 'warn' });
  if (hashtags.length >= 1 && hashtags.length <= 3 && emojiCount >= 1 && foundCTA.length >= 1) tips.push({ text: 'Great structure: hashtags, emoji, and CTA!', type: 'good' });
  if (overall >= 8) tips.push({ text: 'Excellent content quality!', type: 'good' });
  D.tipList.innerHTML = tips.map(t => `<li class="tip-${t.type}">${t.text}</li>`).join('');
}
function updatePreview() {
  const text = D.postContent.value;
  const platform = PLATFORMS[state.currentPlatform];
  D.previewPlatformIcon.textContent = platform.icon;
  if (!text.trim()) {
    D.previewContent.innerHTML = '<p class="preview-placeholder">Your post preview will appear here...</p>';
    return;
  }
  let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/#(\w+)/g, '<span class="hashtag">#$1</span>');
  D.previewContent.innerHTML = html;
}
function saveDraft() {
  const text = D.postContent.value.trim();
  if (!text) { showToast('Write something before saving', 'error'); return; }
  if (!state.premium && state.drafts.length >= 10) {
    showToast('Free limit: 10 drafts. Upgrade to Premium for unlimited.', 'error');
    return;
  }
  const now = new Date().toISOString();
  if (state.editingDraftId) {
    const idx = state.drafts.findIndex(d => d.id === state.editingDraftId);
    if (idx >= 0) {
      state.drafts[idx] = { ...state.drafts[idx], content: text, platform: state.currentPlatform, updatedAt: now };
      showToast('Draft updated!', 'success');
    }
    state.editingDraftId = null;
  } else {
    state.drafts.unshift({ id: 'd_' + Date.now(), content: text, platform: state.currentPlatform, createdAt: now, updatedAt: now });
    showToast('Draft saved!', 'success');
  }
  saveState(); renderDrafts(); updateDraftCount();
}
function updateDraftCount() { D.draftCount.textContent = state.drafts.length; }
function renderDrafts() {
  const query = (D.draftSearch.value || '').toLowerCase();
  const filtered = query ? state.drafts.filter(d => d.content.toLowerCase().includes(query)) : state.drafts;
  if (!filtered.length) {
    D.draftsGrid.innerHTML = `<div class="empty-state"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><h3>${query ? 'No drafts match your search' : 'No drafts yet'}</h3><p>${query ? 'Try a different search term.' : 'Save your first draft from the editor.'}</p></div>`;
    return;
  }
  D.draftsGrid.innerHTML = filtered.map(d => {
    const platform = PLATFORMS[d.platform] || PLATFORMS.twitter;
    const date = new Date(d.updatedAt || d.createdAt);
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const preview = d.content.length > 150 ? d.content.slice(0, 150) + '...' : d.content;
    return `<div class="draft-card" data-id="${d.id}"><div class="draft-card-header"><span class="draft-platform">${platform.icon} ${platform.label}</span><span class="draft-date">${dateStr}</span></div><div class="draft-content">${preview.replace(/\n/g, ' ')}</div><div class="draft-actions"><button class="btn btn-secondary edit-draft" data-id="${d.id}">Edit</button><button class="btn btn-ghost duplicate-draft" data-id="${d.id}">Duplicate</button><button class="btn btn-danger delete-draft" data-id="${d.id}">Delete</button></div></div>`;
  }).join('');
  attachDraftActions();
}
function attachDraftActions() {
  D.draftsGrid.querySelectorAll('.edit-draft').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation(); const id = b.dataset.id;
    const draft = state.drafts.find(d => d.id === id);
    if (draft) {
      state.editingDraftId = draft.id; D.postContent.value = draft.content;
      $$('.seg-btn').forEach(s => s.classList.toggle('active', s.dataset.platform === draft.platform));
      state.currentPlatform = draft.platform; switchView('editor');
      updateEditorStats(); updateScore(); updatePreview(); D.postContent.focus();
      showToast('Editing draft...', 'info');
    }
  }));
  D.draftsGrid.querySelectorAll('.duplicate-draft').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation(); const id = b.dataset.id;
    const draft = state.drafts.find(d => d.id === id);
    if (draft) {
      D.postContent.value = draft.content;
      $$('.seg-btn').forEach(s => s.classList.toggle('active', s.dataset.platform === draft.platform));
      state.currentPlatform = draft.platform; state.editingDraftId = null;
      switchView('editor'); updateEditorStats(); updateScore(); updatePreview(); D.postContent.focus();
      showToast('Duplicated. Save as new draft.', 'success');
    }
  }));
  D.draftsGrid.querySelectorAll('.delete-draft').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation(); const id = b.dataset.id;
    showConfirmModal('Delete Draft', 'Are you sure you want to delete this draft?', () => {
      state.drafts = state.drafts.filter(d => d.id !== id);
      saveState(); renderDrafts(); updateDraftCount(); showToast('Draft deleted', 'info');
    });
  }));
  D.draftsGrid.querySelectorAll('.draft-card').forEach(c => c.addEventListener('click', function() {
    const id = this.dataset.id; const draft = state.drafts.find(d => d.id === id);
    if (draft) {
      D.postContent.value = draft.content;
      $$('.seg-btn').forEach(s => s.classList.toggle('active', s.dataset.platform === draft.platform));
      state.currentPlatform = draft.platform; state.editingDraftId = draft.id;
      switchView('editor'); updateEditorStats(); updateScore(); updatePreview(); D.postContent.focus();
    }
  }));
}
function exportDrafts() {
  if (!state.drafts.length) { showToast('No drafts to export', 'error'); return; }
  const blob = new Blob([JSON.stringify(state.drafts, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `postcraft-drafts-${new Date().toISOString().slice(0,10)}.json`;
  a.click(); URL.revokeObjectURL(url); showToast('Drafts exported!', 'success');
}
function renderTemplates(category = 'all') {
  const all = [...BUILTIN_TEMPLATES, ...state.customTemplates];
  const filtered = category === 'all' ? all : all.filter(t => t.category === category);
  if (!filtered.length) {
    D.templatesGrid.innerHTML = `<div class="empty-state"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg><h3>No templates in this category</h3></div>`;
    return;
  }
  D.templatesGrid.innerHTML = filtered.map(t => {
    const isCustom = state.customTemplates.some(ct => ct.id === t.id);
    const preview = t.content.length > 120 ? t.content.slice(0, 120) + '...' : t.content;
    return `<div class="template-card" data-id="${t.id}"><div class="template-card-header"><span style="font-weight:600;font-size:0.9rem">${t.name}</span><span style="font-size:0.7rem;color:var(--text-muted);text-transform:capitalize">${t.category}</span></div><div class="draft-content">${preview}</div><div class="template-actions"><button class="btn btn-primary use-template" data-id="${t.id}">Use</button>${isCustom ? `<button class="btn btn-danger delete-template" data-id="${t.id}">Delete</button>` : ''}</div></div>`;
  }).join('');
  D.templatesGrid.querySelectorAll('.use-template').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation(); const id = b.dataset.id;
    const t = [...BUILTIN_TEMPLATES, ...state.customTemplates].find(t => t.id === id);
    if (t) { D.postContent.value = t.content; state.editingDraftId = null; switchView('editor'); updateEditorStats(); updateScore(); updatePreview(); D.postContent.focus(); showToast(`Loaded: ${t.name}`, 'success'); }
  }));
  D.templatesGrid.querySelectorAll('.delete-template').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation(); const id = b.dataset.id;
    state.customTemplates = state.customTemplates.filter(t => t.id !== id);
    saveState(); renderTemplates(document.querySelector('.cat-tab.active')?.dataset.cat || 'all'); showToast('Template deleted', 'info');
  }));
}
function showAddTemplateModal() {
  showModal('Create Template', '<label>Name</label><input type="text" id="tmplName" placeholder="e.g., Weekly Roundup"><label>Category</label><select id="tmplCategory"><option value="promotional">Promotional</option><option value="educational">Educational</option><option value="engagement">Engagement</option><option value="storytelling">Storytelling</option><option value="custom">Custom</option></select><label>Content</label><textarea id="tmplContent" placeholder="Write template... Use [brackets] for placeholders."></textarea>', '<button class="btn btn-primary" id="saveTmplBtn">Save Template</button>');
  $('#saveTmplBtn').addEventListener('click', () => {
    const name = $('#tmplName').value.trim(); const category = $('#tmplCategory').value; const content = $('#tmplContent').value.trim();
    if (!name || !content) { showToast('Name and content required', 'error'); return; }
    if (!state.premium && state.customTemplates.length >= 3) { showToast('Free limit: 3 custom templates. Upgrade to Premium.', 'error'); closeModal(); return; }
    state.customTemplates.push({ id: 'ct_' + Date.now(), name, category, content });
    saveState(); closeModal(); renderTemplates(document.querySelector('.cat-tab.active')?.dataset.cat || 'all'); showToast('Template saved!', 'success');
  });
}
function renderHashtagGroups() {
  if (!state.hashtagGroups.length) {
    D.hashtagGroups.innerHTML = `<div class="empty-state"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg><h3>No hashtag groups yet</h3><p>Create groups to organize hashtags by topic.</p></div>`;
    return;
  }
  D.hashtagGroups.innerHTML = state.hashtagGroups.map(g => `<div class="hashtag-group-card" data-id="${g.id}"><div class="hashtag-group-header"><span class="hashtag-group-name">${g.name}</span><button class="btn btn-ghost delete-hashtag-group" data-id="${g.id}" style="padding:2px 8px;font-size:0.75rem">Delete</button></div><div class="hashtag-tags" data-group="${g.id}">${g.tags.map(t => `<span class="hashtag-tag" data-group="${g.id}">#${t}</span>`).join('')}<button class="btn btn-ghost add-hashtag-btn" data-group="${g.id}" style="padding:4px 10px;font-size:0.75rem;border:1px dashed var(--border);border-radius:4px">+ Add</button></div></div>`).join('');
  D.hashtagGroups.querySelectorAll('.delete-hashtag-group').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation(); const id = b.dataset.id;
    showConfirmModal('Delete Group', 'Delete this hashtag group?', () => { state.hashtagGroups = state.hashtagGroups.filter(g => g.id !== id); saveState(); renderHashtagGroups(); showToast('Group deleted', 'info'); });
  }));
  D.hashtagGroups.querySelectorAll('.hashtag-tag').forEach(tag => tag.addEventListener('click', () => {
    const tagText = tag.textContent;
    D.postContent.value += (D.postContent.value && !D.postContent.value.endsWith(' ') ? ' ' : '') + tagText + ' ';
    D.postContent.focus(); updateEditorStats(); updateScore(); updatePreview();
    showToast('Hashtag inserted!', 'info');
  }));
  D.hashtagGroups.querySelectorAll('.add-hashtag-btn').forEach(b => b.addEventListener('click', (e) => {
    e.stopPropagation(); const groupId = b.dataset.group;
    showModal('Add Hashtag', '<label>Hashtag (without #)</label><input type="text" id="newHashtag" placeholder="e.g., marketingtips">', '<button class="btn btn-primary" id="addHashtagConfirm">Add</button>');
    $('#addHashtagConfirm').addEventListener('click', () => {
      const tag = $('#newHashtag').value.trim().replace(/^#/, '');
      if (!tag) { showToast('Enter a hashtag', 'error'); return; }
      const group = state.hashtagGroups.find(g => g.id === groupId);
      if (group && !group.tags.includes(tag)) { group.tags.push(tag); saveState(); closeModal(); renderHashtagGroups(); showToast('Hashtag added!', 'success'); }
      else if (group && group.tags.includes(tag)) { showToast('Hashtag already in group', 'error'); }
    });
  }));
}
function showAddHashtagGroupModal() {
  showModal('New Hashtag Group', '<label>Group Name</label><input type="text" id="hgName" placeholder="e.g., Marketing, Tech"><label>Hashtags (comma separated)</label><input type="text" id="hgTags" placeholder="socialmedia, marketing, tips">', '<button class="btn btn-primary" id="saveHGBtn">Create Group</button>');
  $('#saveHGBtn').addEventListener('click', () => {
    const name = $('#hgName').value.trim(); const tagsStr = $('#hgTags').value.trim();
    if (!name) { showToast('Group name required', 'error'); return; }
    const tags = tagsStr ? tagsStr.split(',').map(t => t.trim().replace(/^#/, '')).filter(Boolean) : [];
    state.hashtagGroups.push({ id: 'hg_' + Date.now(), name, tags });
    saveState(); closeModal(); renderHashtagGroups(); showToast('Hashtag group created!', 'success');
  });
}
function activateLicense() {
  const key = D.licenseKey.value.trim().toUpperCase();
  if (!key) { showToast('Enter a license key', 'error'); return; }
  if (key === PREMIUM_LICENSE) {
    state.premium = true; saveState();
    D.licenseStatus.textContent = 'Premium activated! All features unlocked.';
    D.licenseStatus.className = 'license-status active';
    showToast('Premium activated! Thanks for your support.', 'success');
  } else {
    D.licenseStatus.textContent = 'Invalid license key. Purchase premium to get your key.';
    D.licenseStatus.className = 'license-status error';
    showToast('Invalid license key', 'error');
  }
}
function exportAllData() {
  const data = { drafts: state.drafts, hashtagGroups: state.hashtagGroups, customTemplates: state.customTemplates };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `postcraft-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click(); URL.revokeObjectURL(url); showToast('Data exported!', 'success');
}
function importData(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (data.drafts) state.drafts = data.drafts;
      if (data.hashtagGroups) state.hashtagGroups = data.hashtagGroups;
      if (data.customTemplates) state.customTemplates = data.customTemplates;
      saveState(); renderAll(); showToast('Data imported!', 'success');
    } catch { showToast('Invalid file format', 'error'); }
  };
  reader.readAsText(file); e.target.value = '';
}
function clearAllData() {
  showConfirmModal('Clear All Data', 'This will permanently delete all your data. Are you sure?', () => {
    state.drafts = []; state.hashtagGroups = []; state.customTemplates = [];
    saveState(); renderAll(); D.postContent.value = '';
    updateEditorStats(); updateScore(); updatePreview(); showToast('All data cleared', 'info');
  });
}
function renderAll() {
  updateDraftCount(); renderDrafts(); renderTemplates(); renderHashtagGroups();
  if (state.premium) { D.licenseStatus.textContent = 'Premium is active!'; D.licenseStatus.className = 'license-status active'; }
}
function showToast(msg, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  D.toastContainer.appendChild(toast);
  setTimeout(() => { toast.classList.add('removing'); setTimeout(() => toast.remove(), 300); }, 3000);
}
function showModal(title, bodyHTML, footerHTML) {
  D.modalTitle.textContent = title; D.modalBody.innerHTML = bodyHTML;
  D.modalFooter.innerHTML = footerHTML || ''; D.modalOverlay.classList.add('open');
}
function showConfirmModal(title, message, onConfirm) {
  showModal(title, `<p style="color:var(--text-secondary);line-height:1.6">${message}</p>`, '<button class="btn btn-ghost" id="confirmCancel">Cancel</button><button class="btn btn-danger" id="confirmOk">Confirm</button>');
  $('#confirmCancel').addEventListener('click', closeModal);
  $('#confirmOk').addEventListener('click', () => { closeModal(); onConfirm(); });
}
function closeModal() { D.modalOverlay.classList.remove('open'); }
