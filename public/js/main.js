// ===== AUTO-DISMISS FLASH MESSAGES =====
document.addEventListener('DOMContentLoaded', () => {
  const flashes = document.querySelectorAll('.flash');
  flashes.forEach(flash => {
    setTimeout(() => {
      flash.style.transition = 'opacity 0.4s, transform 0.4s';
      flash.style.opacity = '0';
      flash.style.transform = 'translateX(20px)';
      setTimeout(() => flash.remove(), 400);
    }, 4000);
  });

  // ===== FILE DROP ZONE =====
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('file');
  const fileSelected = document.getElementById('fileSelected');
  const fileName = document.getElementById('fileName');
  const fileClear = document.getElementById('fileClear');

  if (dropZone && fileInput) {
    // Drag events
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      if (e.dataTransfer.files.length) {
        fileInput.files = e.dataTransfer.files;
        showFileName(e.dataTransfer.files[0].name);
      }
    });

    // File input change
    fileInput.addEventListener('change', () => {
      if (fileInput.files.length) {
        showFileName(fileInput.files[0].name);
      }
    });

    // Clear button
    if (fileClear) {
      fileClear.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.value = '';
        fileSelected.style.display = 'none';
        dropZone.querySelector('.file-drop-content').style.display = '';
      });
    }
  }

  function showFileName(name) {
    if (fileName) fileName.textContent = name;
    if (fileSelected) fileSelected.style.display = 'flex';
    const content = dropZone && dropZone.querySelector('.file-drop-content');
    if (content) content.style.display = 'none';
  }

  // ===== CHAR COUNTER FOR TEXTAREA =====
  document.querySelectorAll('textarea[maxlength]').forEach(ta => {
    const max = parseInt(ta.getAttribute('maxlength'));
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.style.cssText = 'font-size:11px;color:var(--text-muted);text-align:right;margin-top:4px;font-family:var(--font-mono)';
    ta.parentNode.insertBefore(counter, ta.nextSibling);
    const update = () => counter.textContent = `${ta.value.length} / ${max}`;
    ta.addEventListener('input', update);
    update();
  });

  // ===== CONFIRM DELETES with styled inline prompt =====
  // Already using inline onsubmit confirm, no extra JS needed

  // ===== ACTIVE NAV LINK =====
  const path = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') && path.startsWith(link.getAttribute('href')) && link.getAttribute('href') !== '/') {
      link.style.color = 'var(--text-primary)';
      link.style.background = 'var(--bg-input)';
    }
  });
});
