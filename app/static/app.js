const $ = (selector) => document.querySelector(selector);
let dashboard = null;
let pendingMovement = null;
let currentRecommendation = null;
let recognition = null;
let recognitionActive = false;

const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);
const number = (value) => Number(value).toLocaleString('en-IN', { maximumFractionDigits: 1 });

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || data.message || 'Something went wrong');
  return data;
}

function toast(message, type = 'success') {
  const node = $('#toast');
  node.textContent = message;
  node.className = `toast show ${type}`;
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => node.classList.remove('show'), 3400);
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = $('#languageSelect').value;
  utterance.rate = 0.96;
  window.speechSynthesis.speak(utterance);
}

function statusFor(product) {
  if (product.stock <= product.reorder_level) return '<span class="status-pill critical">Reorder now</span>';
  if (product.stock <= product.reorder_level * 1.35) return '<span class="status-pill watch">Watch</span>';
  return '<span class="status-pill healthy">Healthy</span>';
}

function renderInventory(products) {
  const rows = products.map((product) => `
    <tr>
      <td><div class="product-cell"><span class="product-thumb">${productEmoji(product.name)}</span><span><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.unit)}</small></span></div></td>
      <td><strong>${number(product.stock)}</strong> <small>${escapeHtml(product.unit)}</small></td>
      <td>${number(product.reorder_level)} <small>${escapeHtml(product.unit)}</small></td>
      <td>${statusFor(product)}</td>
    </tr>`).join('');
  $('#inventoryRows').innerHTML = rows || '<tr><td colspan="4">No products yet.</td></tr>';
}

function productEmoji(name) {
  const key = name.toLowerCase();
  if (key.includes('milk')) return '🥛';
  if (key.includes('rice')) return '🍚';
  if (key.includes('oil')) return '🫗';
  if (key.includes('sugar')) return '🍬';
  if (key.includes('flour')) return '🌾';
  if (key.includes('biscuit')) return '🍪';
  if (key.includes('soap')) return '🧼';
  return '🍜';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
}

function renderActivity(recent, orders = []) {
  const movementItems = recent.map((entry) => ({
    icon: entry.movement_type === 'in' ? '↙' : entry.movement_type === 'out' ? '↗' : '◎',
    title: `${entry.name} · ${entry.movement_type === 'in' ? 'Stock received' : entry.movement_type === 'out' ? 'Stock sold' : 'Stock count updated'}`,
    detail: `${number(entry.quantity)} ${entry.unit} · now ${number(entry.after_stock)} ${entry.unit}`,
    time: new Date(entry.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
  }));
  const orderItems = orders.map((order) => ({ icon: '✓', title: `Purchase plan ${order.status.toLowerCase().startsWith('approved') ? 'approved' : 'created'}`, detail: `${order.id} · ${money(order.total)}`, time: new Date(order.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }));
  const items = [...orderItems, ...movementItems].slice(0, 5);
  $('#activityList').innerHTML = items.length ? items.map((item) => `<div class="activity-item"><div class="activity-icon">${item.icon}</div><div class="activity-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.detail)}</small></div><time>${item.time}</time></div>`).join('') : '<div class="empty-state">Your confirmed stock updates will appear here.</div>';
}

async function loadDashboard() {
  dashboard = await api('/api/dashboard');
  $('#statProducts').textContent = dashboard.products.length;
  $('#statLow').innerHTML = `${dashboard.low_stock_count} <small>items</small>`;
  $('#statExpiry').innerHTML = `${dashboard.expiring.length} <small>batches</small>`;
  $('#statPurchase').textContent = money(dashboard.low_stock_value);
  renderInventory(dashboard.products);
  renderActivity(dashboard.recent, dashboard.orders);
}

async function interpretCommand(text) {
  if (!text.trim()) return;
  $('#voiceStatus').textContent = 'Understanding your update…';
  $('#commandInput').value = text;
  try {
    const result = await api('/api/interpret', { method: 'POST', body: JSON.stringify({ text }) });
    if (!result.ok) {
      $('#voiceStatus').textContent = result.message;
      toast(result.message, 'error');
      speak(result.message);
      return;
    }
    pendingMovement = result;
    const product = dashboard.products.find((item) => item.id === result.product_id);
    const before = Number(product.stock);
    const after = result.movement_type === 'in' ? before + result.quantity : result.movement_type === 'out' ? before - result.quantity : result.quantity;
    if (after < 0) throw new Error(`Only ${number(before)} ${product.unit} are recorded. This update would make stock negative.`);
    $('#confirmTitle').textContent = result.action;
    $('#confirmDescription').textContent = `I understood: “${text}”`;
    $('#beforeAfter').innerHTML = `<div><small>Current stock</small><strong>${number(before)} ${escapeHtml(product.unit)}</strong></div><span>→</span><div><small>After update</small><strong>${number(after)} ${escapeHtml(product.unit)}</strong></div>`;
    $('#confirmModal').hidden = false;
    $('#voiceStatus').textContent = 'Please confirm the update';
    speak(`${result.product_name}, ${number(result.quantity)} ${result.unit}. ${result.action}. Please confirm.`);
  } catch (error) {
    $('#voiceStatus').textContent = error.message;
    toast(error.message, 'error');
  }
}

async function saveMovement() {
  if (!pendingMovement) return;
  const movement = pendingMovement;
  $('#confirmUpdate').disabled = true;
  try {
    await api('/api/movements', { method: 'POST', body: JSON.stringify({ product_id: movement.product_id, quantity: movement.quantity, movement_type: movement.movement_type, note: movement.source_text }) });
    $('#confirmModal').hidden = true;
    pendingMovement = null;
    $('#voiceStatus').textContent = 'Stock updated. What next?';
    toast('Inventory updated successfully');
    speak('Stock update ho gaya. Aapka inventory update kar diya hai.');
    await loadDashboard();
    if (!$('#recommendationWrap').hidden) await generateRecommendation(false);
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    $('#confirmUpdate').disabled = false;
  }
}

async function generateRecommendation(announce = true) {
  const budget = Number($('#budgetInput').value);
  if (!budget || budget <= 0) return toast('Enter a valid spending limit.', 'error');
  $('#generateButton').disabled = true;
  $('#generateButton').innerHTML = 'Preparing plan <span class="spinner"></span>';
  try {
    currentRecommendation = await api('/api/recommendation', { method: 'POST', body: JSON.stringify({ budget }) });
    renderRecommendation(currentRecommendation);
    if (announce) speak(`I found ${currentRecommendation.count} products to replenish. The proposed basket is ${money(currentRecommendation.total)} against your ${money(budget)} budget. Review the plan before approving.`);
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    $('#generateButton').disabled = false;
    $('#generateButton').innerHTML = 'Generate purchase plan <span>↗</span>';
  }
}

function renderRecommendation(plan) {
  const rows = plan.items.map((item) => `<tr><td><strong>${escapeHtml(item.name)}</strong><small class="table-secondary">${escapeHtml(item.supplier)} · ${item.delivery_days} day delivery</small></td><td>${number(item.quantity)} ${escapeHtml(item.unit)}</td><td>${money(item.unit_price)}</td><td><strong>${money(item.line_total)}</strong></td></tr>`).join('');
  $('#recommendationWrap').hidden = false;
  $('#recommendationWrap').innerHTML = `
    <div class="recommendation-heading"><div><span class="eyebrow">YOUR PROPOSED BASKET</span><h3>${plan.count} products prioritised</h3><p>Items are ranked by stock urgency and illustrative supplier price.</p></div><span class="plan-ready">● Ready for review</span></div>
    ${plan.items.length ? `<div class="recommendation-table-wrap"><table><thead><tr><th>PRODUCT & SUPPLIER</th><th>QUANTITY</th><th>UNIT PRICE</th><th>SUBTOTAL</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="no-items">No products currently need replenishment within this plan. Update your stock or adjust the reorder levels.</div>'}
    <div class="plan-summary"><div><small>Proposed total</small><strong>${money(plan.total)}</strong></div><div><small>Budget remaining</small><strong>${money(plan.remaining)}</strong></div><div><small>Spending limit</small><strong>${money(plan.budget)}</strong></div><button class="primary-button" id="approveButton" ${plan.items.length ? '' : 'disabled'}>Approve this plan <span>✓</span></button></div>
    <p class="plan-disclaimer">${escapeHtml(plan.note)} Approval creates a demo purchase order; it does not contact a supplier or change on-hand stock.</p>`;
  $('#approveButton')?.addEventListener('click', approvePlan);
  $('#recommendationWrap').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function approvePlan() {
  if (!currentRecommendation) return;
  const button = $('#approveButton');
  button.disabled = true;
  button.textContent = 'Saving approval…';
  try {
    const result = await api('/api/orders/approve', { method: 'POST', body: JSON.stringify({ budget: currentRecommendation.budget, items: currentRecommendation.items }) });
    toast(`Purchase plan ${result.order_id} approved`);
    speak(`Purchase plan approved. ${result.order_id}. Total ${money(result.total)}. Supplier confirmation is still pending.`);
    await loadDashboard();
    button.textContent = '✓ Plan approved';
    button.classList.add('approved-button');
  } catch (error) {
    toast(error.message, 'error');
    button.disabled = false;
    button.textContent = 'Approve this plan ✓';
  }
}

function setupSpeech() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    $('#voiceSupport').textContent = 'Live speech recognition is unavailable in this browser. Use the command box below; the complete workflow still works.';
    $('#micButton').classList.add('mic-unavailable');
    return;
  }
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    recognitionActive = true;
    $('#micButton').classList.add('listening');
    $('#voiceStatus').textContent = 'Listening… speak now';
  };
  recognition.onresult = (event) => {
    let finalText = '';
    let interimText = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      if (event.results[i].isFinal) finalText += event.results[i][0].transcript;
      else interimText += event.results[i][0].transcript;
    }
    $('#voiceStatus').textContent = interimText || (finalText ? 'Heard you. Processing…' : 'Listening…');
    if (finalText.trim()) interpretCommand(finalText.trim());
  };
  recognition.onerror = (event) => {
    $('#voiceStatus').textContent = event.error === 'not-allowed' ? 'Microphone permission denied. Use the text fallback.' : `Voice input issue: ${event.error}`;
    toast($('#voiceStatus').textContent, 'error');
  };
  recognition.onend = () => {
    recognitionActive = false;
    $('#micButton').classList.remove('listening');
    if ($('#voiceStatus').textContent === 'Listening… speak now') $('#voiceStatus').textContent = 'Tap to speak';
  };
}

$('#micButton').addEventListener('click', () => {
  if (!recognition) {
    toast('Speech recognition is not supported here. Use the text command box.', 'error');
    return;
  }
  if (recognitionActive) recognition.stop();
  else {
    recognition.lang = $('#languageSelect').value;
    try { recognition.start(); } catch (error) { toast('Microphone is busy. Try again.', 'error'); }
  }
});

$('#commandForm').addEventListener('submit', (event) => {
  event.preventDefault();
  interpretCommand($('#commandInput').value);
});
$('#confirmUpdate').addEventListener('click', saveMovement);
$('#cancelUpdate').addEventListener('click', () => { $('#confirmModal').hidden = true; pendingMovement = null; $('#voiceStatus').textContent = 'Update cancelled'; });
$('#closeModal').addEventListener('click', () => { $('#confirmModal').hidden = true; pendingMovement = null; });
$('#confirmModal').addEventListener('click', (event) => { if (event.target === $('#confirmModal')) { $('#confirmModal').hidden = true; pendingMovement = null; } });
$('#generateButton').addEventListener('click', () => generateRecommendation(true));
$('#refreshButton').addEventListener('click', () => loadDashboard().then(() => toast('Overview refreshed')).catch((error) => toast(error.message, 'error')));
$('#viewAllButton').addEventListener('click', () => $('#inventory').scrollIntoView({ behavior: 'smooth' }));
document.querySelectorAll('[data-sample]').forEach((button) => button.addEventListener('click', () => interpretCommand(button.dataset.sample)));

setupSpeech();
loadDashboard().catch((error) => toast(`Could not load store data: ${error.message}`, 'error'));
