(function() {
  'use strict';

  // ---------- DOM Elements ----------
  const phoneInput = document.getElementById('phoneInput');
  const messageInput = document.getElementById('messageInput');
  const generateBtn = document.getElementById('generateBtn');
  const openWhatsAppBtn = document.getElementById('openWhatsAppBtn');
  const resultSection = document.getElementById('resultSection');
  const generatedLinkInput = document.getElementById('generatedLinkInput');
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  const downloadQrBtn = document.getElementById('downloadQrBtn');
  const qrContainer = document.getElementById('qrContainer');

  // State
  let currentWhatsAppUrl = '';
  let qrCanvas = null;

  // ---------- Helper: Format & Clean Phone Number ----------
  function cleanPhoneNumber(raw) {
    // Remove all non-digit characters except leading '+'
    let cleaned = raw.trim();
    // If starts with '+', keep it and remove non-digits after
    if (cleaned.startsWith('+')) {
      cleaned = '+' + cleaned.substring(1).replace(/\D/g, '');
    } else {
      cleaned = cleaned.replace(/\D/g, '');
    }
    return cleaned;
  }

  // Validate: must have digits, optional leading '+'
  function isValidPhone(phone) {
    if (!phone) return false;
    // At least 7 digits (international minimum)
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length >= 7;
  }

  // Build WhatsApp URL
  function buildWhatsAppUrl(phone, message) {
    // Remove any non-digit except leading + for wa.me format
    let waPhone = phone;
    if (waPhone.startsWith('+')) {
      waPhone = waPhone.substring(1); // wa.me doesn't need +
    }
    waPhone = waPhone.replace(/\D/g, '');
    
    let url = `https://wa.me/${waPhone}`;
    if (message && message.trim() !== '') {
      url += `?text=${encodeURIComponent(message.trim())}`;
    }
    return url;
  }

  // ---------- QR Code Generation ----------
  function generateQRCode(url) {
    // Clear previous QR
    qrContainer.innerHTML = '';
    
    // Use qrcode-generator library (global qrcode)
    const qr = qrcode(0, 'M'); // type number auto
    qr.addData(url);
    qr.make();
    
    // Create canvas with appropriate size
    const cellSize = 8;
    const margin = 2;
    const size = qr.getModuleCount();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const canvasSize = size * cellSize + margin * 2 * cellSize;
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    
    // Draw white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw QR modules
    ctx.fillStyle = '#075E54'; // WhatsApp dark green
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillRect(
            margin * cellSize + col * cellSize,
            margin * cellSize + row * cellSize,
            cellSize,
            cellSize
          );
        }
      }
    }
    
    qrCanvas = canvas;
    qrContainer.appendChild(canvas);
    
    // Enable download button
    downloadQrBtn.disabled = false;
  }

  // ---------- Update UI with Generated Link ----------
  function updateUI(phone, message) {
    const cleanedPhone = cleanPhoneNumber(phone);
    if (!isValidPhone(cleanedPhone)) {
      alert('Please enter a valid phone number with country code (min 7 digits).');
      return false;
    }

    const url = buildWhatsAppUrl(cleanedPhone, message);
    currentWhatsAppUrl = url;
    generatedLinkInput.value = url;
    
    // Show result section
    resultSection.classList.remove('hidden');
    
    // Generate QR
    generateQRCode(url);
    
    // Enable open WhatsApp button
    openWhatsAppBtn.disabled = false;
    
    return true;
  }

  // ---------- Event Handlers ----------
  function handleGenerate() {
    const phone = phoneInput.value;
    const message = messageInput.value;
    updateUI(phone, message);
  }

  function handleOpenWhatsApp() {
    if (currentWhatsAppUrl) {
      window.open(currentWhatsAppUrl, '_blank', 'noopener,noreferrer');
    }
  }

  async function handleCopyLink() {
    if (!currentWhatsAppUrl) return;
    try {
      await navigator.clipboard.writeText(currentWhatsAppUrl);
      // Visual feedback
      const originalIcon = copyLinkBtn.innerHTML;
      copyLinkBtn.innerHTML = '<i class="fas fa-check"></i>';
      setTimeout(() => {
        copyLinkBtn.innerHTML = originalIcon;
      }, 1500);
    } catch (err) {
      // Fallback
      generatedLinkInput.select();
      document.execCommand('copy');
      alert('Link copied to clipboard!');
    }
  }

  function handleDownloadQR() {
    if (!qrCanvas) return;
    const link = document.createElement('a');
    link.download = `whatsapp-qr-${Date.now()}.png`;
    link.href = qrCanvas.toDataURL('image/png');
    link.click();
  }

  // Auto-format phone input (prettify)
  phoneInput.addEventListener('input', function(e) {
    // Don't interfere with typing, just show cleaned version on blur? 
    // We'll keep it raw but clean on generate.
  });

  // Enable "Enter" key on phone input to trigger generate
  phoneInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleGenerate();
    }
  });

  // ---------- Initialize Event Listeners ----------
  generateBtn.addEventListener('click', handleGenerate);
  openWhatsAppBtn.addEventListener('click', handleOpenWhatsApp);
  copyLinkBtn.addEventListener('click', handleCopyLink);
  downloadQrBtn.addEventListener('click', handleDownloadQR);
})();