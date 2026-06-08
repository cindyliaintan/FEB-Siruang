/**
 * app.js — SiRuang FEB (Clean & Fixed Version)
 */

// ═══════════════════════════════════════════════════════════
//  0. LOGOUT & SUPABASE INIT
// ═══════════════════════════════════════════════════════════
function logout() {
    localStorage.removeItem('siRuang_user');
    window.location.href = 'login.html';
}

// ═══════════════════════════════════════════════════════════
//  1. WAKTU UTILITIES
// ═══════════════════════════════════════════════════════════
function toMins(t) {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
}

function fromMins(m) {
    return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
}

function overlaps(s1, e1, s2, e2) {
    return toMins(s1) < toMins(e2) && toMins(e1) > toMins(s2);
}

function nowTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

function timeToPercent(t) {
    return Math.max(0, Math.min(100, (toMins(t) - toMins('07:00')) / 600 * 100));
}

// ═══════════════════════════════════════════════════════════
//  2. STATE MANAGEMENT (SYNC + BACKGROUND SUPABASE)
// ═══════════════════════════════════════════════════════════
function loadBookings() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY_BOOKINGS) || '[]');
    } catch {
        return [];
    }
}

function saveBookings(list) {
    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(list));
}

async function syncToSupabase(list) {
    const user = JSON.parse(localStorage.getItem('siRuang_user'));
    if (!user || !user.email || typeof sb === 'undefined') return;
    
    try {
        const bookingsToSync = list.filter(b => !b.syncedToSupabase);
        
        for (const booking of bookingsToSync) {
            const { error } = await sb.from('bookings').insert({
                room_id: booking.roomId,
                date: booking.date,
                start_time: booking.startTime,
                end_time: booking.endTime,
                type: booking.type,
                status: booking.status || 'active',
                prodi: booking.prodi || null,
                semester: booking.semester || null,
                kelas: booking.kelas || null,
                matkul: booking.matkul || null,
                dosen: booking.dosen || null,
                org: booking.org || null,
                kegiatan: booking.kegiatan || null,
                note: booking.note || null,
                booked_by: user.email
            });
            
            if (!error) booking.syncedToSupabase = true;
        }
        
        // Update localStorage dengan flag synced
        localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(list));
    } catch (err) {
        console.error('Sync to Supabase failed:', err);
    }
}

function loadLog() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY_LOG) || '[]'); }
    catch { return []; }
}

function saveLog(list) {
    localStorage.setItem(STORAGE_KEY_LOG, JSON.stringify(list));
}

function addLog(text, color = '#64748b') {
    const log = loadLog();
    log.unshift({ id: uuid(), text, color, time: new Date().toLocaleString('id-ID') });
    saveLog(log.slice(0, 200));
}

// ═══════════════════════════════════════════════════════════
//  3. HELPERS
// ══════════════════════════════════════════════════════════
function uuid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function todayStr() {
    return new Date().toISOString().slice(0, 10);
}

function getRoomBookings(roomId, date) {
    return loadBookings().filter(b =>
        b.roomId === roomId && b.date === date && b.status === 'active'
    );
}

function getCurrentBooking(roomId, date) {
    const now = nowTime();
    return getRoomBookings(roomId, date).find(b =>
        toMins(b.startTime) <= toMins(now) && toMins(now) < toMins(b.endTime)
    ) || null;
}

function getRoomCurrentStatus(roomId, date) {
    const b = getCurrentBooking(roomId, date);
    if (!b) return ROOM_STATUS.AVAILABLE;
    return b.type === 'org' ? ROOM_STATUS.ORG : ROOM_STATUS.OCCUPIED;
}

function hasConflict(roomId, date, startTime, endTime, excludeId = null) {
    return getRoomBookings(roomId, date).some(b => {
        if (b.id === excludeId) return false;
        return overlaps(startTime, endTime, b.startTime, b.endTime);
    });
}

function getConflicts(roomId, date, startTime, endTime) {
    return getRoomBookings(roomId, date).filter(b =>
        overlaps(startTime, endTime, b.startTime, b.endTime)
    );
}

function classSessionCount(prodi, semester, kelas, date) {
    return loadBookings().filter(b =>
        b.status === 'active' && b.date === date &&
        b.prodi === prodi && b.semester == semester && b.kelas === kelas
    ).length;
}

function bookingLabel(b) {
    if (b.type === 'org') return `${b.org} – ${b.kegiatan}`;
    if (b.type === 'exam') return `Ujian ${b.prodi} Sem.${b.semester} Kelas ${b.kelas}`;
    if (b.type === 'academic') {
        return b.matkul ? `${b.matkul} (${b.prodi} Sem.${b.semester} Kelas ${b.kelas})` : `${b.prodi} Sem.${b.semester} Kelas ${b.kelas}`;
    }
    return b.kegiatan || 'Kegiatan Tambahan';
}

function statusBadgeHtml(status) {
    const map = {
        available: ['badge-available', '● Tersedia'],
        occupied:  ['badge-occupied',  '● Digunakan'],
        org:       ['badge-org',       '● Organisasi'],
        booked:    ['badge-booked',    '● Dipesan'],
        cancelled: ['badge-cancelled', '● Dibatalkan'],
    };
    const [cls, label] = map[status] || map.available;
    return `<span class="room-status-badge ${cls}">${label}</span>`;
}

function showToast(msg, type = 'info') {
    const t = document.getElementById('toast');
    const icons = { success: '✓', error: '✗', info: 'ℹ' };
    t.innerHTML = `<span>${icons[type]}</span> ${msg}`;
    t.className = `toast show ${type}`;
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.className = 'toast'; }, 3800);
}

// ═══════════════════════════════════════════════════════════
//  4. ROOM MINI TIMELINE
// ═══════════════════════════════════════════════════════════
function renderMiniTimeline(roomId, date) {
    const bookings = getRoomBookings(roomId, date);
    const segments = bookings.map(b => {
        const left  = timeToPercent(b.startTime);
        const width = timeToPercent(b.endTime) - left;
        const color = b.type === 'org' ? 'var(--blue)' : 'var(--red)';
        const label = `${b.startTime}–${b.endTime}: ${bookingLabel(b)}`;
        return `<div class="mini-seg" style="left:${left}%;width:${width}%;background:${color}" title="${label}"></div>`;
    }).join('');

    const now = nowTime();
    const nowPct = timeToPercent(now);
    const nowLine = (toMins(now) >= toMins('07:00') && toMins(now) <= toMins('17:00'))
        ? `<div class="mini-now" style="left:${nowPct}%"></div>` : '';

    return `<div class="mini-timeline"><div class="mini-track">${segments}${nowLine}</div><div class="mini-labels"><span>07:00</span><span>12:00</span><span>17:00</span></div></div>`;
}

// ═══════════════════════════════════════════════════════════
//  5. DASHBOARD RENDER
// ══════════════════════════════════════════════════════════
function renderDashboard() {
    const filterFloor  = document.getElementById('filter-floor').value;
    const filterStatus = document.getElementById('filter-status').value;
    const today = todayStr();
    let total = 0, avail = 0, occ = 0, org = 0;

    ROOMS.forEach(r => {
        if (filterFloor !== 'all' && r.floor !== parseInt(filterFloor)) return;
        total++;
        const s = getRoomCurrentStatus(r.id, today);
        if (s === ROOM_STATUS.AVAILABLE) avail++;
        else if (s === ROOM_STATUS.ORG)  org++;
        else occ++;
    });

    const todayBookings = loadBookings().filter(b => b.date === today && b.status === 'active').length;

document.getElementById('stats-bar').innerHTML = `
    <div class="stat-card s-total">
        <div class="stat-left">
            <div class="stat-value">${total}</div>
            <div class="stat-label">Total Ruangan</div>
        </div>
        <div class="stat-icon">🏫</div>
    </div>
    <div class="stat-card s-available">
        <div class="stat-left">
            <div class="stat-value">${avail}</div>
            <div class="stat-label">Tersedia Sekarang</div>
        </div>
        <div class="stat-icon">🕐</div>
    </div>
    <div class="stat-card s-occupied">
        <div class="stat-left">
            <div class="stat-value">${occ}</div>
            <div class="stat-label">Sedang Digunakan</div>
        </div>
        <div class="stat-icon">🔴</div>
    </div>
    <div class="stat-card s-org">
        <div class="stat-left">
            <div class="stat-value">${org}</div>
            <div class="stat-label">Kegiatan Organisasi</div>
        </div>
        <div class="stat-icon">👥</div>
    </div>
    <div class="stat-card s-booked">
        <div class="stat-left">
            <div class="stat-value">${todayBookings}</div>
            <div class="stat-label">Booking Hari Ini</div>
        </div>
        <div class="stat-icon">📅</div>
    </div>
`;

    [1, 2].forEach(floor => {
        const section = document.getElementById(`floor${floor}-section`);
        const grid    = document.getElementById(`grid-floor${floor}`);
        section.style.display = (filterFloor === 'all' || filterFloor == floor) ? 'block' : 'none';
        
        let rooms = ROOMS.filter(r => r.floor === floor);
        if (filterStatus !== 'all') {
            rooms = rooms.filter(r => getRoomCurrentStatus(r.id, today) === filterStatus);
        }
        
        grid.innerHTML = rooms.length
            ? rooms.map(r => renderRoomCard(r, today)).join('')
            : `<div style="color:var(--text-muted);font-size:0.875rem;padding:1rem">Tidak ada ruangan dengan filter ini.</div>`;
    });
}

function renderRoomCard(room, date) {
    const status  = getRoomCurrentStatus(room.id, date);
    const current = getCurrentBooking(room.id, date);
    const allToday = getRoomBookings(room.id, date);
    let infoHtml = '';

    if (current) {
        infoHtml = `<div class="room-info"><strong>${bookingLabel(current)}</strong><br><span style="color:var(--text-light)">${current.startTime} – ${current.endTime}</span> ${current.dosen ? `<br>${current.dosen}` : ''}</div>`;
    } else if (allToday.length > 0) {
        const next = allToday
            .filter(b => toMins(b.startTime) > toMins(nowTime()))
            .sort((a, b) => toMins(a.startTime) - toMins(b.startTime))[0];
        if (next) {
            infoHtml = `<div class="room-info" style="color:var(--text-muted)">Berikutnya: <strong>${next.startTime} – ${next.endTime}</strong></div>`;
        } else {
            infoHtml = `<div class="room-info" style="color:var(--green-dark)">Bebas digunakan</div>`;
        }
    } else {
        infoHtml = `<div class="room-info" style="color:var(--green-dark)">Bebas digunakan</div>`;
    }

    return `<div class="room-card ${status}" onclick="openRoomModal('${room.id}')"><div class="room-number">${room.id}</div> ${statusBadgeHtml(status)} ${infoHtml} ${renderMiniTimeline(room.id, date)}</div>`;
}

// ═══════════════════════════════════════════════════════════
//  6. TIMELINE JADWAL (Gantt)
// ═══════════════════════════════════════════════════════════
function renderTimeline() {
    const filterFloor = document.getElementById('jadwal-floor').value;
    const today = todayStr();
    const rooms = ROOMS.filter(r => filterFloor === 'all' || r.floor == parseInt(filterFloor));

    const hourCols = TIMELINE_HOURS.map(h => `<div class="gantt-hour-label">${h}</div>`).join('');

    const rows = rooms.map(room => {
        const bookings = getRoomBookings(room.id, today);
        const segments = bookings.map(b => {
            const left  = timeToPercent(b.startTime);
            const width = timeToPercent(b.endTime) - left;
            const color = b.type === 'org' ? 'var(--blue-mid)' : (b.type === 'exam' ? 'var(--orange-mid)' : 'var(--red-mid)');
            const textColor = b.type === 'org' ? 'var(--blue)' : (b.type === 'exam' ? 'var(--orange)' : 'var(--red)');
            const label = bookingLabel(b);
            return `<div class="gantt-seg" style="left:${left}%;width:${width}%;background:${color};color:${textColor}" title="${b.startTime}–${b.endTime}: ${label}" onclick="event.stopPropagation(); cancelBooking('${b.id}')"><span class="gantt-seg-label">${b.startTime}–${b.endTime} · ${label}</span></div>`;
        }).join('');

        const now = nowTime();
        const nowPct = timeToPercent(now);
        const nowBar = (toMins(now) >= toMins('07:00') && toMins(now) <= toMins('17:00'))
            ? `<div class="gantt-now" style="left:${nowPct}%"></div>` : '';

        return `
           <div class="gantt-row">
             <div class="gantt-room-label">${room.id}</div>
             <div class="gantt-bar-container" onclick="openRoomModal('${room.id}')">
              ${segments}${nowBar}
               <div class="gantt-grid">
                ${TIMELINE_HOURS.map((_,i) => `<div class="gantt-grid-line" style="left:${i/10*100}%"></div>`).join('')}
               </div>
             </div>
           </div>`;
    }).join('');

    document.getElementById('timeline-container').innerHTML = `<div class="gantt-header"><div class="gantt-room-label" style="font-weight:700;font-size:0.78rem;color:var(--text-muted);">Ruangan</div><div class="gantt-hours">${hourCols}</div></div> ${rows}`;
}

// ═══════════════════════════════════════════════════════════
//  7. MODAL — DETAIL RUANGAN
// ══════════════════════════════════════════════════════════
function openRoomModal(roomId) {
    const room     = ROOMS.find(r => r.id === roomId);
    const today    = todayStr();
    const bookings = getRoomBookings(roomId, today).sort((a, b) => toMins(a.startTime) - toMins(b.startTime));
    const now = nowTime();

    const bookingRows = bookings.length ? bookings.map(b => {
        const isNow = toMins(b.startTime) <= toMins(now) && toMins(now) < toMins(b.endTime);
        const color = b.type === 'org' ? 'var(--blue)' : 'var(--red)';
        return `<div class="booking-slot-item" style="${isNow ? 'border-color:var(--green);' : ''}">
            <div class="bsi-top">
                <span class="bsi-time">${b.startTime} – ${b.endTime}</span>
                <div style="display:flex;gap:6px;align-items:center">
                    ${isNow ? '<span class="current-slot-badge"><span class="pulse"></span> Sekarang</span>' : ''}
                    <span style="color:${color};font-size:0.75rem;font-weight:600">● ${b.type === 'org' ? 'Organisasi' : 'Digunakan'}</span>
                </div>
            </div>
            <div class="bsi-detail">
                <strong>${bookingLabel(b)}</strong> ${b.dosen ? ` · ${b.dosen}` : ''} ${b.note ? `<br><em>${b.note}</em>` : ''}
            </div>
            <button class="btn-cancel-booking" style="margin-top:8px" onclick="cancelBooking('${b.id}')">Batalkan Booking Ini</button>
        </div>`;
    }).join('') : `<div style="color:var(--text-muted);font-size:0.875rem;padding:8px 0">Belum ada booking hari ini. Ruangan bebas digunakan.</div>`;

    document.getElementById('modal-content').innerHTML = `
        <div class="modal-title">${room.id}</div>
        <div class="modal-sub">Lantai ${room.floor} · Kapasitas ${room.capacity} orang</div>
        <div class="modal-section">
            <div class="modal-section-title">Timeline Hari Ini</div>
            ${renderMiniTimeline(roomId, today)}
        </div>
        <div class="modal-section">
            <div class="modal-section-title">Booking Aktif — ${new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'})}</div>
            ${bookingRows}
        </div>
        <button class="quick-book-btn" onclick="closeModal(); quickBook('${roomId}')">+ Tambah Booking Ruangan Ini</button>
    `;
    document.getElementById('modal-overlay').classList.add('open');
}

function openBookingModal() { switchView('booking'); }
function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); }

// ══════════════════════════════════════════════════════════
//  8. FORM BOOKING
// ═══════════════════════════════════════════════════════════
function populateRoomSelect() {
    const sel = document.getElementById('f-room');
    sel.innerHTML = '<option value="">-- Pilih Ruangan --</option>' +
        ROOMS.map(r => `<option value="${r.id}">${r.id} (Lantai ${r.floor})</option>`).join('');
}

function populateMatkulSelect() {
    const prodi = document.getElementById('f-prodi').value;
    const semester = document.getElementById('f-semester').value;
    const matkulSelect = document.getElementById('f-matkul');
    matkulSelect.innerHTML = '<option value="">-- Pilih Mata Kuliah --</option>';

    if (prodi === 'S1 Manajemen' && semester && MATKUL_DATA[prodi] && MATKUL_DATA[prodi][semester]) {
        const courses = MATKUL_DATA[prodi][semester];
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course;
            option.textContent = course;
            matkulSelect.appendChild(option);
        });
    }
}

function populateDosenSelect() {
    const prodi = document.getElementById('f-prodi').value;
    const dosenSelect = document.getElementById('f-dosen');
    dosenSelect.innerHTML = '<option value="">-- Pilih Dosen --</option>';

    if (prodi && DOSEN_DATA[prodi]) {
        DOSEN_DATA[prodi].forEach(dosen => {
            const option = document.createElement('option');
            option.value = dosen;
            option.textContent = dosen;
            dosenSelect.appendChild(option);
        });
    }
}

function populateSemesterSelect() {
    const sel = document.getElementById('f-semester');
    sel.innerHTML = '<option value="">-- Pilih --</option>' +
        SEMESTERS.map(s => `<option value="${s}">Semester ${s}</option>`).join('');
}

function toggleFormFields() {
    const type = document.getElementById('f-type').value;
    const isAcademic = type === 'academic' || type === 'exam';
    const isOrg = type === 'org';
    const isAdditional = type === 'other'; // Kegiatan Tambahan
    
    document.getElementById('fg-prodi').style.display    = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-semester').style.display = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-kelas').style.display    = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-matkul').style.display   = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-dosen').style.display    = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-org').style.display      = isOrg      ? 'flex' : 'none';
    
    // Tampilkan upload file untuk Kegiatan Organisasi DAN Kegiatan Tambahan
    const fileUploadGroup = document.getElementById('fg-file-upload');
    if (fileUploadGroup) {
        fileUploadGroup.style.display = (isOrg || isAdditional) ? 'flex' : 'none';
    }
    
    // Reset file jika jenis kegiatan berubah
    if (!isOrg && !isAdditional) {
        removeFile();
    }
}

// Global variable untuk menyimpan file
let selectedFile = null;

function handleFileSelect(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    // Validasi ukuran file (maks 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showToast('Ukuran file maksimal 5MB!', 'error');
        event.target.value = '';
        return;
    }
    
    // Validasi tipe file
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
        showToast('Hanya file PDF, JPG, atau PNG yang diperbolehkan!', 'error');
        event.target.value = '';
        return;
    }
    
    selectedFile = file;
    
    // Tampilkan preview
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-preview').style.display = 'flex';
    
    showToast(`File "${file.name}" berhasil dipilih!`, 'success');
}

function removeFile() {
    selectedFile = null;
    document.getElementById('f-file').value = '';
    document.getElementById('file-preview').style.display = 'none';
    document.getElementById('file-name').textContent = '';
}

// Update fungsi toggleFormFields untuk menampilkan input file
function toggleFormFields() {
    const type = document.getElementById('f-type').value;
    const isAcademic = type === 'academic' || type === 'exam';
    const isOrg = type === 'org';
    const isAdditional = type === 'additional';
    
    document.getElementById('fg-prodi').style.display    = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-semester').style.display = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-kelas').style.display    = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-matkul').style.display   = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-dosen').style.display    = isAcademic ? 'flex' : 'none';
    document.getElementById('fg-org').style.display      = isOrg      ? 'flex' : 'none';
    
    // Tampilkan input file untuk Organisasi dan Kegiatan Tambahan
    document.getElementById('fg-file-upload').style.display = (isOrg || isAdditional) ? 'flex' : 'none';
    
    // Reset file jika jenis kegiatan berubah
    if (!isOrg && !isAdditional) {
        removeFile();
    }
}

function checkTimeConflict() {
    const roomId = document.getElementById('f-room').value;
    const date   = document.getElementById('f-date').value;
    const start  = document.getElementById('f-start').value;
    const end    = document.getElementById('f-end').value;
    const box    = document.getElementById('conflict-box');
    
    if (!roomId || !date || !start || !end) { box.innerHTML = ''; return; }
    if (toMins(end) <= toMins(start)) {
        box.innerHTML = `<div class="conflict-warn">⚠ Jam selesai harus lebih dari jam mulai.</div>`;
        return;
    }
    if (toMins(end) - toMins(start) < MIN_BOOKING_DURATION) {
        box.innerHTML = `<div class="conflict-warn">Durasi minimum booking adalah ${MIN_BOOKING_DURATION} menit.</div>`;
        return;
    }

    const conflicts = getConflicts(roomId, date, start, end);
    if (conflicts.length === 0) {
        box.innerHTML = `<div class="conflict-ok">✓ Waktu tersedia — tidak ada konflik.</div>`;
    } else {
        const list = conflicts.map(c => `<li><strong>${c.startTime}–${c.endTime}</strong>: ${bookingLabel(c)}</li>`).join('');
        box.innerHTML = `<div class="conflict-warn">⚠ Waktu bertumpang dengan booking berikut:<ul style="margin:6px 0 0 16px;font-size:0.82rem">${list}</ul></div>`;
    }
}

function resetBookingForm() {
    document.getElementById('main-booking-form').reset();
    document.getElementById('f-date').value = todayStr();
    document.getElementById('conflict-box').innerHTML = '';
    toggleFormFields();
    removeFile(); // Reset file upload
}

function submitBookingForm(e) {
    e.preventDefault();
    const type      = document.getElementById('f-type').value;
    const roomId    = document.getElementById('f-room').value;
    const date      = document.getElementById('f-date').value;
    const startTime = document.getElementById('f-start').value;
    const endTime   = document.getElementById('f-end').value;
    const prodi     = document.getElementById('f-prodi').value;
    const semester  = document.getElementById('f-semester').value;
    const kelas     = document.getElementById('f-kelas').value;
    const matkul    = document.getElementById('f-matkul').value;
    const org       = document.getElementById('f-org').value;
    const kegiatan  = document.getElementById('f-kegiatan').value;
    const dosen     = document.getElementById('f-dosen').value;
    const note      = document.getElementById('f-note').value;

    // Validasi file untuk Organisasi dan Kegiatan Tambahan
    const isOrg = type === 'org';
    const isAdditional = type === 'additional';
    if ((isOrg || isAdditional) && !selectedFile) {
        showToast('Upload surat izin wajib untuk Kegiatan Organisasi dan Kegiatan Tambahan!', 'error');
        return;
    }

    // Validasi waktu
    if (toMins(endTime) <= toMins(startTime)) { showToast('Jam selesai harus lebih dari jam mulai!', 'error'); return; }
    if (toMins(endTime) - toMins(startTime) < MIN_BOOKING_DURATION) { showToast(`Durasi minimum ${MIN_BOOKING_DURATION} menit!`, 'error'); return; }
    if (toMins(startTime) < toMins(OPERATING_HOURS.start) || toMins(endTime) > toMins(OPERATING_HOURS.end)) { showToast(`Jam harus dalam jam operasional ${OPERATING_HOURS.start}–${OPERATING_HOURS.end}!`, 'error'); return; }
    if (hasConflict(roomId, date, startTime, endTime)) { showToast(`${roomId} sudah digunakan pada waktu tersebut!`, 'error'); return; }

    if ((type === 'academic' || type === 'exam') && prodi && semester && kelas) {
        const count = classSessionCount(prodi, parseInt(semester), kelas, date);
        if (count >= MAX_SESSIONS_PER_CLASS_PER_DAY) { showToast(`${prodi} Sem.${semester} Kelas ${kelas} sudah ${MAX_SESSIONS_PER_CLASS_PER_DAY} sesi hari ini!`, 'error'); return; }
    }

    const booking = {
        id: uuid(), roomId, date, startTime, endTime,
        type, status: 'active',
        prodi:    (type === 'academic' || type === 'exam') ? prodi : '',
        semester: (type === 'academic' || type === 'exam') ? parseInt(semester) : null,
        kelas:    (type === 'academic' || type === 'exam') ? kelas : '',
        matkul:   (type === 'academic' || type === 'exam') ? matkul : '',
        org:      type === 'org' ? org : '',
        kegiatan, dosen, note,
        fileName: selectedFile ? selectedFile.name : null,
        fileType: selectedFile ? selectedFile.type : null,
        createdAt: new Date().toISOString(), cancelledAt: null,
        syncedToSupabase: false
    };

    const list = loadBookings();
    list.push(booking);
    saveBookings(list);
    
    // Upload file ke Supabase jika ada
    if (selectedFile) {
        uploadFileToSupabase(selectedFile, booking.id);
    }
    
    addLog(`Booking: ${roomId} · ${startTime}–${endTime} · ${date} — ${bookingLabel(booking)}`, type === 'org' ? '#3b82f6' : '#22c55e');
    showToast(`${roomId} berhasil dibooking (${startTime}–${endTime})!`, 'success');
    resetBookingForm();
    switchView('dashboard');
}

// Fungsi upload file ke Supabase Storage
async function uploadFileToSupabase(file, bookingId) {
    const user = JSON.parse(localStorage.getItem('siRuang_user'));
    if (!user || !user.email || typeof sb === 'undefined') return;
    
    try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.email}/${bookingId}.${fileExt}`;
        
        const { data, error } = await sb.storage
            .from('booking-files')
            .upload(fileName, file, {
                cacheControl: '3600',
                upsert: false
            });
        
        if (error) {
            console.error('Error uploading file:', error);
            showToast('Gagal upload file ke server!', 'error');
            return;
        }
        
        // Dapatkan public URL
        const { data: urlData } = sb.storage
            .from('booking-files')
            .getPublicUrl(fileName);
        
        // Update booking dengan file URL
        const list = loadBookings();
        const booking = list.find(b => b.id === bookingId);
        if (booking) {
            booking.fileUrl = urlData.publicUrl;
            saveBookings(list);
        }
        
        console.log('File uploaded successfully:', urlData.publicUrl);
    } catch (err) {
        console.error('Error in uploadFileToSupabase:', err);
    }
}

function quickBook(roomId) {
    switchView('booking');
    setTimeout(() => {
        document.getElementById('f-room').value = roomId;
        document.getElementById('f-date').value = todayStr();
    }, 120);
}

function cancelBooking(bookingId) {
    const list = loadBookings();
    const idx  = list.findIndex(b => b.id === bookingId);
    if (idx === -1) return;
    const b = list[idx];
    b.status = 'cancelled';
    b.cancelledAt = new Date().toISOString();
    saveBookings(list);
    addLog(`Dibatalkan: ${b.roomId} · ${b.startTime}–${b.endTime} · ${b.date} — ${bookingLabel(b)}`, '#ef4444');
    showToast(`Booking ${b.roomId} (${b.startTime}–${b.endTime}) dibatalkan.`, 'info');
    closeModal();
    renderDashboard();
    renderLog();
}

// ═══════════════════════════════════════════════════════════
//  9. LOG
// ══════════════════════════════════════════════════════════
function renderLog() {
    const log = loadLog();
    const container = document.getElementById('log-container');
    container.innerHTML = log.length
        ? log.map(e => `<div class="log-entry"><div class="log-dot" style="background:${e.color}"></div><div class="log-meta"><div class="log-time">${e.time}</div><div class="log-text">${e.text}</div></div></div>`).join('')
        : '<div class="log-empty">Belum ada aktivitas tercatat.</div>';
}

function clearAllData() {
    if (!confirm('Hapus semua data booking dan log?')) return;
    localStorage.removeItem(STORAGE_KEY_BOOKINGS);
    localStorage.removeItem(STORAGE_KEY_LOG);
    renderDashboard(); renderLog();
    showToast('Semua data dihapus.', 'info');
}

// ═══════════════════════════════════════════════════════════
//  10. NAVIGASI & INIT
// ═══════════════════════════════════════════════════════════
function switchView(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`view-${name}`)?.classList.add('active');
    document.querySelector(`[data-view="${name}"]`)?.classList.add('active');
    if (name === 'dashboard') renderDashboard();
    if (name === 'jadwal')    renderTimeline();
    if (name === 'log')       renderLog();
}

function updateClock() {
    document.getElementById('clock').textContent =
        new Date().toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false });
}

function updateDateDisplay() {
    const today = new Date().toLocaleDateString('id-ID', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
    const now = nowTime();
    const inOps = toMins(now) >= toMins('07:00') && toMins(now) < toMins('17:00');
    const badge = inOps
        ? `<span class="current-slot-badge" style="margin-left:12px"><span class="pulse"></span> Jam operasional aktif: ${now}</span>` 
        : `<span style="color:var(--text-muted);font-size:0.8rem;margin-left:12px">Di luar jam operasional</span>`;
    document.getElementById('date-display').innerHTML = today + badge;
}

function init() {
    // 1. Cek apakah user sudah login
    const user = JSON.parse(localStorage.getItem('siRuang_user'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

     // 2. VALIDASI: Jika user BUKAN admin tapi akses index.html, izinkan
    // Jika user admin akses index.html, redirect ke admin.html
    if (user.role === 'admin' || user.email.endsWith('@feb.unsika.ac.id')) {
        // Admin seharusnya di admin.html, tapi jika di index.html biarkan saja
        // (untuk fleksibilitas)
    }

    // 3. Tampilkan info user di header
    document.getElementById('user-info').style.display = 'flex';
    document.getElementById('user-avatar').textContent = user.fullName.charAt(0).toUpperCase();
    document.getElementById('user-name').textContent = user.fullName;

    // Set default date
    document.getElementById('f-date').value = todayStr();

    // Populate dropdowns
    populateRoomSelect();
    populateSemesterSelect();
    toggleFormFields();

    // Navigation event listeners
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Filter event listeners
    document.getElementById('filter-floor').addEventListener('change', renderDashboard);
    document.getElementById('filter-status').addEventListener('change', renderDashboard);
    document.getElementById('jadwal-floor').addEventListener('change', renderTimeline);

    // Time conflict detectiofn
    ['f-room', 'f-date', 'f-start', 'f-end'].forEach(id => {
        document.getElementById(id).addEventListener('change', checkTimeConflict);
    });

    // Prodi & Semester change listeners
    document.getElementById('f-prodi').addEventListener('change', () => {
        populateMatkulSelect();
        populateDosenSelect();
    });
    document.getElementById('f-semester').addEventListener('change', populateMatkulSelect);

    // Initial render
    renderDashboard();
    renderLog();
    updateClock();
    updateDateDisplay();

    // Auto-update
    setInterval(updateClock, 1000);
    setInterval(() => {
        updateDateDisplay();
        renderDashboard();
    }, 30000);
}

document.addEventListener('DOMContentLoaded', init);