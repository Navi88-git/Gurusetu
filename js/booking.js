// GuruSetu Booking Modal — inject once, use everywhere
// Usage: window.openBookingModal(mentorData, onSuccess)

(function () {
  const MODAL_ID = 'gs-booking-modal';

  // ── INJECT STYLES ──────────────────────────────────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
  #gs-booking-modal{position:fixed;inset:0;background:rgba(0,0,0,0.82);backdrop-filter:blur(18px);z-index:9998;display:flex;align-items:center;justify-content:center;padding:20px;animation:bkFadeIn 0.25s ease}
  #gs-booking-modal.hidden{display:none}
  @keyframes bkFadeIn{from{opacity:0}to{opacity:1}}
  .bk-box{background:#0b0b1e;border:1px solid rgba(255,255,255,0.1);border-radius:26px;padding:32px;width:100%;max-width:520px;max-height:90vh;overflow-y:auto;animation:bkPop 0.35s cubic-bezier(0.34,1.56,0.64,1)}
  @keyframes bkPop{from{transform:scale(0.86);opacity:0}to{transform:scale(1);opacity:1}}
  .bk-box::-webkit-scrollbar{width:3px}.bk-box::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:3px}
  .bk-close{float:right;background:rgba(255,255,255,0.06);border:none;color:rgba(255,255,255,0.5);width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;transition:all 0.2s;font-family:Inter,sans-serif}
  .bk-close:hover{background:rgba(255,95,109,0.15);color:#ff5f6d}
  .bk-mentor{display:flex;align-items:center;gap:14px;padding:16px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:14px;margin:14px 0 22px;clear:both}
  .bk-mentor img{width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid rgba(124,106,255,0.4)}
  .bk-mentor h4{font-family:Outfit,sans-serif;font-size:0.96rem;font-weight:700;color:#EEEEF5;margin-bottom:2px}
  .bk-mentor p{font-size:0.78rem;color:#6A6A90}
  .bk-label{font-size:0.68rem;font-weight:700;color:#6A6A90;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;display:block}
  .bk-section{margin-bottom:22px}
  .bk-dates{display:flex;gap:7px;flex-wrap:wrap}
  .bk-date{padding:8px 14px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.07);border-radius:10px;cursor:pointer;transition:all 0.2s;text-align:center;min-width:62px}
  .bk-date .bk-day{font-size:0.65rem;color:#6A6A90;display:block;text-transform:uppercase;letter-spacing:0.06em}
  .bk-date .bk-num{font-family:Outfit,sans-serif;font-size:1.1rem;font-weight:800;color:#EEEEF5;display:block}
  .bk-date:hover,.bk-date.sel{background:rgba(124,106,255,0.12);border-color:rgba(124,106,255,0.35);color:#A89FFF}
  .bk-date.sel .bk-num{color:#A89FFF}
  .bk-session-types{display:flex;gap:10px}
  .bk-type{flex:1;padding:12px 16px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:12px;cursor:pointer;transition:all 0.2s;text-align:center}
  .bk-type:hover,.bk-type.sel{background:rgba(124,106,255,0.1);border-color:rgba(124,106,255,0.3)}
  .bk-type .bk-type-name{font-weight:700;font-size:0.88rem;font-family:Outfit,sans-serif;color:#EEEEF5;display:block;margin-bottom:3px}
  .bk-type .bk-type-desc{font-size:0.72rem;color:#6A6A90}
  .bk-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
  .bk-slot{padding:9px 10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:10px;cursor:pointer;font-size:0.8rem;font-weight:600;color:#6A6A90;text-align:center;transition:all 0.2s}
  .bk-slot:hover:not(.taken),.bk-slot.sel{background:rgba(46,216,167,0.1);border-color:rgba(46,216,167,0.3);color:#2ED8A7}
  .bk-slot.taken{opacity:0.3;cursor:not-allowed;text-decoration:line-through}
  .bk-notes{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.07);border-radius:12px;color:#EEEEF5;font-size:0.84rem;padding:12px 14px;outline:none;resize:vertical;min-height:80px;font-family:Inter,sans-serif;transition:border-color 0.2s}
  .bk-notes:focus{border-color:rgba(124,106,255,0.5)}
  .bk-notes::placeholder{color:#6A6A90}
  .bk-confirm{width:100%;background:#7C6AFF;color:white;border:none;border-radius:14px;padding:16px;font-size:0.97rem;font-weight:800;cursor:pointer;transition:all 0.3s;box-shadow:0 12px 36px rgba(124,106,255,0.4);font-family:Outfit,sans-serif;margin-top:4px}
  .bk-confirm:hover{transform:translateY(-3px);box-shadow:0 20px 50px rgba(124,106,255,0.6)}
  .bk-confirm:disabled{opacity:0.35;cursor:not-allowed;transform:none;box-shadow:none}
  .bk-success{text-align:center;padding:24px 0}
  .bk-success .bk-check{font-size:3.5rem;margin-bottom:16px;animation:bkPop 0.5s cubic-bezier(0.34,1.56,0.64,1)}
  .bk-success h3{font-family:Outfit,sans-serif;font-size:1.4rem;font-weight:800;color:#EEEEF5;margin-bottom:8px}
  .bk-success p{font-size:0.85rem;color:#6A6A90;line-height:1.7;margin-bottom:20px}
  .bk-link-box{background:rgba(46,216,167,0.08);border:1px solid rgba(46,216,167,0.2);border-radius:12px;padding:14px;font-size:0.78rem;color:#2ED8A7;font-family:monospace;word-break:break-all;margin-bottom:20px;cursor:pointer}
  .bk-link-box:hover{background:rgba(46,216,167,0.13)}
  .bk-done-btn{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#EEEEF5;border-radius:12px;padding:12px 28px;font-size:0.88rem;font-weight:700;cursor:pointer;font-family:Outfit,sans-serif;transition:all 0.2s}
  .bk-done-btn:hover{background:rgba(255,255,255,0.1)}
  `;
  document.head.appendChild(style);

  // ── BUILD MODAL DOM ────────────────────────────────────────────────────────
  const overlay = document.createElement('div');
  overlay.id = MODAL_ID;
  overlay.className = 'hidden';
  overlay.innerHTML = `<div class="bk-box" id="bk-inner"></div>`;
  document.body.appendChild(overlay);

  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  // ── HELPERS ────────────────────────────────────────────────────────────────
  function close() { overlay.classList.add('hidden'); }

  const DAYS  = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const SLOTS_ALL = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM'];
  const TAKEN_RATIO = 0.35; // ~35% slots look taken

  function getNextDays(n) {
    const days = [];
    const today = new Date();
    for (let i = 1; i <= n; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      if (d.getDay() !== 0) days.push(d); // skip Sundays
    }
    return days.slice(0, n);
  }

  // ── OPEN ───────────────────────────────────────────────────────────────────
  function open(mentorData, onSuccess) {
    const mentor = mentorData || (window.GS && window.GS.selectedMentor) || {
      name: 'Your Mentor', title: 'Expert Mentor', company: 'GuruSetu',
      avatar: 'https://i.pravatar.cc/150?img=12'
    };

    let selectedDate = null;
    let selectedType = '30';
    let selectedSlot = null;

    const inner = document.getElementById('bk-inner');
    const days = getNextDays(7);

    inner.innerHTML = `
      <button class="bk-close" id="bkClose">✕</button>
      <div style="font-family:Outfit,sans-serif;font-size:1.25rem;font-weight:800;color:#EEEEF5;margin-bottom:4px">Book a Session</div>
      <div style="font-size:0.8rem;color:#6A6A90">Schedule time with your mentor</div>

      <div class="bk-mentor">
        <img src="${mentor.avatar}" alt="${mentor.name}" onerror="this.src='https://i.pravatar.cc/150?img=12'">
        <div>
          <h4>${mentor.name}</h4>
          <p>${mentor.title} · ${mentor.company}</p>
        </div>
      </div>

      <div class="bk-section">
        <span class="bk-label">Session Type</span>
        <div class="bk-session-types">
          <div class="bk-type sel" data-type="30">
            <span class="bk-type-name">30 min</span>
            <span class="bk-type-desc">Quick check-in</span>
          </div>
          <div class="bk-type" data-type="60">
            <span class="bk-type-name">60 min</span>
            <span class="bk-type-desc">Deep dive session</span>
          </div>
        </div>
      </div>

      <div class="bk-section">
        <span class="bk-label">Pick a Date</span>
        <div class="bk-dates">
          ${days.map((d, i) => `
            <div class="bk-date" data-i="${i}">
              <span class="bk-day">${DAYS[d.getDay()]}</span>
              <span class="bk-num">${d.getDate()}</span>
            </div>`).join('')}
        </div>
      </div>

      <div class="bk-section" id="bkSlotSection" style="display:none">
        <span class="bk-label">Available Times</span>
        <div class="bk-slots" id="bkSlots"></div>
      </div>

      <div class="bk-section">
        <span class="bk-label">Notes for Mentor (optional)</span>
        <textarea class="bk-notes" id="bkNotes" placeholder="What do you want to cover? Any specific questions or context…"></textarea>
      </div>

      <button class="bk-confirm" id="bkConfirm" disabled>Select a date & time to confirm</button>
    `;

    overlay.classList.remove('hidden');

    // Close
    document.getElementById('bkClose').addEventListener('click', close);

    // Session type toggle
    inner.querySelectorAll('.bk-type').forEach(el => {
      el.addEventListener('click', () => {
        inner.querySelectorAll('.bk-type').forEach(t => t.classList.remove('sel'));
        el.classList.add('sel');
        selectedType = el.dataset.type;
      });
    });

    // Date selection
    inner.querySelectorAll('.bk-date').forEach((el, i) => {
      el.addEventListener('click', () => {
        inner.querySelectorAll('.bk-date').forEach(d => d.classList.remove('sel'));
        el.classList.add('sel');
        selectedDate = days[i].toISOString().split('T')[0];
        selectedSlot = null;
        updateConfirmBtn();
        renderSlots();
      });
    });

    function renderSlots() {
      const section = document.getElementById('bkSlotSection');
      const container = document.getElementById('bkSlots');
      if (!section || !container) return;
      section.style.display = 'block';

      // Seed: same date → same "taken" pattern (deterministic)
      const seed = selectedDate.split('-').reduce((s, n) => s + parseInt(n), 0);
      container.innerHTML = SLOTS_ALL.map((slot, i) => {
        const taken = ((seed + i * 7) % 100) < (TAKEN_RATIO * 100);
        return `<div class="bk-slot${taken ? ' taken' : ''}" data-slot="${slot}">${slot}</div>`;
      }).join('');

      container.querySelectorAll('.bk-slot:not(.taken)').forEach(el => {
        el.addEventListener('click', () => {
          container.querySelectorAll('.bk-slot').forEach(s => s.classList.remove('sel'));
          el.classList.add('sel');
          selectedSlot = el.dataset.slot;
          updateConfirmBtn();
        });
      });
    }

    function updateConfirmBtn() {
      const btn = document.getElementById('bkConfirm');
      if (!btn) return;
      if (selectedDate && selectedSlot) {
        btn.disabled = false;
        btn.textContent = `Confirm: ${selectedSlot} · ${selectedDate.split('-').slice(1).join('/')} · ${selectedType}min`;
      } else {
        btn.disabled = true;
        btn.textContent = 'Select a date & time to confirm';
      }
    }

    // Confirm booking
    document.getElementById('bkConfirm').addEventListener('click', () => {
      const notes = document.getElementById('bkNotes')?.value?.trim() || '';
      const link = 'https://meet.gurusetu.app/' + Math.random().toString(36).slice(2, 10);

      const booking = {
        mentor: mentor.name,
        mentorTitle: mentor.title,
        mentorAvatar: mentor.avatar,
        date: selectedDate,
        time: selectedSlot,
        duration: selectedType,
        notes,
        link
      };

      if (window.GS) GS.addBooking(booking);
      else { const b = JSON.parse(localStorage.getItem('gs_bookings') || '[]'); b.push(booking); localStorage.setItem('gs_bookings', JSON.stringify(b)); }

      // Show success
      inner.innerHTML = `
        <div class="bk-success">
          <div class="bk-check">✅</div>
          <h3>Session Booked!</h3>
          <p>Your ${selectedType}-minute session with <strong>${mentor.name}</strong> is confirmed for <strong>${selectedDate}</strong> at <strong>${selectedSlot}</strong>.</p>
          <p style="font-size:0.78rem;color:#6A6A90;margin-bottom:12px">Meeting link (tap to copy):</p>
          <div class="bk-link-box" id="bkLinkBox" title="Click to copy">${link}</div>
          <button class="bk-done-btn" id="bkDone">Done</button>
        </div>
      `;

      document.getElementById('bkLinkBox').addEventListener('click', () => {
        navigator.clipboard.writeText(link).then(() => {
          document.getElementById('bkLinkBox').textContent = 'Copied to clipboard!';
        });
      });

      document.getElementById('bkDone').addEventListener('click', () => {
        close();
        if (typeof onSuccess === 'function') onSuccess(booking);
      });
    });
  }

  // ── EXPOSE ─────────────────────────────────────────────────────────────────
  window.openBookingModal = open;
  window.closeBookingModal = close;
})();
