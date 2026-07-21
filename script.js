/* ==========================================================================
   MSOL Agentic Innovation Hackathon — landing page behaviour
   ========================================================================== */

'use strict';

/* --------------------------------------------------------------------------
   CẤU HÌNH FORM — chỉ sửa ở đây. Ưu tiên theo thứ tự từ trên xuống:

   1. googleForm : gửi thẳng vào Google Form (BTC quản lý response trong
                   Google Forms / Sheet). Điền `action` + `entries` lấy từ
                   log của google-form/create-registration-form.gs.
   2. endpoint   : URL nhận POST JSON (Apps Script Web App / Formspree…).
   3. btcEmail   : mở mailto: với nội dung đã điền sẵn.
   4. Tất cả rỗng: hiển thị bản tóm tắt để copy gửi vào group MSOL Home.

   Mọi chế độ đều hiện panel tóm tắt để đội thi lưu lại.
   -------------------------------------------------------------------------- */
const FORM_CONFIG = {
  // Dán block CONFIG do create-registration-form.gs in ra vào đây
googleForm: {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSd7oBLaw2zUZXF_LSCLDLiSayCvcajebDeX3LOAVVYU7e3DPg/formResponse',
  entries: {
    teamName: 'entry.1848323714',
    teamSize: 'entry.1425431669',
    leaderName: 'entry.1473778724',
    leaderEmail: 'entry.1064868553',
    topic: 'entry.2104990646',
    ideaName: 'entry.1203535051',
    ideaDescription: 'entry.1449873770',
    members: 'entry.461389121',
    needMatching: 'entry.2138883010',
    needMentor: 'entry.715007448',
    agreeRules: 'entry.1934144747',
  },
},
  endpoint: '',
  btcEmail: 'thuhoai.bt@morsoftware.com',
};

/* Link mời vào group Slack "MSOL Home" — kênh trao đổi chính thức của cuộc thi */
const MSOL_HOME_URL =
  'https://join.slack.com/share/enQtMTE2MzUyMzI3OTgyMTAtZWYwYzdmMWRiN2FiMmQ5NWI1MGVjOWJlYTQyYjg4NTk0YTNlNmQ2ZTQzZTI5MDdhMjliMjJjNDhkNjg5ODIzYQ';

/* --------------------------------------------------------------------------
   Nav: trạng thái dính + menu mobile + đánh dấu mục đang xem
   -------------------------------------------------------------------------- */
const nav = document.getElementById('nav');
const navToggle = document.querySelector('.nav__toggle');
const navLinks = document.getElementById('nav-links');

window.addEventListener(
  'scroll',
  () => nav.classList.toggle('is-stuck', window.scrollY > 8),
  { passive: true }
);

navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
});

// Bấm link trong menu mobile thì tự đóng menu
navLinks.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});

// Tô đậm mục nav tương ứng với section đang hiển thị
const sectionIds = ['about', 'topics', 'timeline', 'prizes', 'scoring', 'rules', 'register'];
const navAnchors = new Map(
  [...navLinks.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a])
);
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const link = navAnchors.get(entry.target.id);
      if (!link || link.classList.contains('btn')) return;
      if (entry.isIntersecting) {
        navLinks.querySelectorAll('a').forEach((a) => a.classList.remove('is-active'));
        link.classList.add('is-active');
      }
    });
  },
  { rootMargin: '-35% 0px -55% 0px' }
);
sectionIds.forEach((id) => {
  const el = document.getElementById(id);
  if (el) spy.observe(el);
});

/* --------------------------------------------------------------------------
   Đếm ngược tới Kick-off (30/7, giờ VN) — mốc lấy từ data-deadline trên #countdown
   -------------------------------------------------------------------------- */
const countdown = document.getElementById('countdown');
if (countdown) {
  const deadline = new Date(countdown.dataset.deadline).getTime();
  const units = {
    days: countdown.querySelector('[data-unit="days"]'),
    hours: countdown.querySelector('[data-unit="hours"]'),
    minutes: countdown.querySelector('[data-unit="minutes"]'),
    seconds: countdown.querySelector('[data-unit="seconds"]'),
  };
  const pad = (n) => String(n).padStart(2, '0');

  // Khai báo trước để tick() chạy lần đầu (trước setInterval) không bị TDZ
  // khi trang được mở sau hạn chót và rơi thẳng vào nhánh clearInterval.
  let timer;

  const tick = () => {
    const diff = deadline - Date.now();
    if (diff <= 0) {
      // Qua mốc → dùng nhãn khai báo cạnh data-deadline trong HTML
      document.getElementById('countdown-label').textContent =
        countdown.dataset.expiredLabel || 'Kick-off đã bắt đầu — hẹn gặp tại Phòng họp 1! 🚀';
      Object.values(units).forEach((el) => (el.textContent = '00'));
      if (timer) clearInterval(timer);
      return;
    }
    units.days.textContent = pad(Math.floor(diff / 86400000));
    units.hours.textContent = pad(Math.floor(diff / 3600000) % 24);
    units.minutes.textContent = pad(Math.floor(diff / 60000) % 60);
    units.seconds.textContent = pad(Math.floor(diff / 1000) % 60);
  };
  tick();
  timer = setInterval(tick, 1000);
}

/* --------------------------------------------------------------------------
   Hiệu ứng hiện dần khi cuộn
   -------------------------------------------------------------------------- */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealEls = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealer.observe(el));
}

/* --------------------------------------------------------------------------
   Form đăng ký: validate + 4 chế độ gửi (googleForm / endpoint / mailto / copy)
   -------------------------------------------------------------------------- */
const form = document.getElementById('register-form');
const resultPanel = document.getElementById('form-result');
const resultText = document.getElementById('form-result-text');
const resultNote = document.getElementById('form-result-note');
const submitBtn = document.getElementById('submit-btn');

const setError = (key, message) => {
  const errorEl = form.querySelector(`[data-error-for="${key}"]`);
  if (errorEl) errorEl.textContent = message;
  // Đánh dấu field lỗi để CSS tô viền đỏ + báo cho screen reader
  const input = document.getElementById(key) || form.querySelector(`[name="${key}"]`);
  const fieldWrap = input ? input.closest('.field') : null;
  if (fieldWrap) fieldWrap.classList.toggle('is-invalid', Boolean(message));
  if (input) {
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
};

const validators = [
  {
    key: 'f-team',
    check: (d) => (d.teamName.trim() ? '' : 'Vui lòng nhập tên đội.'),
  },
  {
    key: 'f-size',
    check: (d) => {
      const n = Number(d.teamSize);
      if (!d.teamSize) return 'Vui lòng nhập số thành viên.';
      if (!Number.isInteger(n) || n < 3 || n > 8) return 'Mỗi team tối thiểu 3 và tối đa 8 người.';
      return '';
    },
  },
  {
    key: 'f-leader',
    check: (d) => (d.leaderName.trim() ? '' : 'Vui lòng nhập họ tên trưởng nhóm.'),
  },
  {
    key: 'f-email',
    check: (d) => {
      if (!d.leaderEmail.trim()) return 'Vui lòng nhập email trưởng nhóm.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.leaderEmail.trim())
        ? ''
        : 'Email chưa đúng định dạng.';
    },
  },
  {
    key: 'topic',
    check: (d) => (d.topic ? '' : 'Vui lòng chọn một chủ đề dự thi.'),
  },
  {
    key: 'f-idea',
    check: (d) => (d.ideaName.trim() ? '' : 'Vui lòng nhập tên ý tưởng.'),
  },
  {
    key: 'f-desc',
    check: (d) => {
      const text = d.ideaDescription.trim();
      if (!text) return 'Vui lòng mô tả ý tưởng.';
      if (text.length < 30) return 'Mô tả tối thiểu 30 ký tự — nêu rõ vấn đề và giá trị mang lại.';
      return '';
    },
  },
  {
    key: 'f-agree',
    check: (d) => (d.agreeRules ? '' : 'Bạn cần đồng ý với thể lệ trước khi đăng ký.'),
  },
];

const collectData = () => {
  const fd = new FormData(form);
  return {
    teamName: fd.get('teamName') || '',
    teamSize: fd.get('teamSize') || '',
    leaderName: fd.get('leaderName') || '',
    leaderEmail: fd.get('leaderEmail') || '',
    topic: fd.get('topic') || '',
    ideaName: fd.get('ideaName') || '',
    ideaDescription: fd.get('ideaDescription') || '',
    members: fd.get('members') || '',
    needMatching: fd.get('needMatching') === 'yes',
    needMentor: fd.get('needMentor') === 'yes',
    agreeRules: fd.get('agreeRules') !== null,
  };
};

const formatSummary = (d) => {
  const lines = [
    '📝 ĐĂNG KÝ — MSOL AGENTIC INNOVATION HACKATHON',
    '──────────────────────────────',
    `Tên đội        : ${d.teamName.trim()}`,
    `Số thành viên  : ${d.teamSize}`,
    `Trưởng nhóm    : ${d.leaderName.trim()}`,
    `Email          : ${d.leaderEmail.trim()}`,
    `Chủ đề         : ${d.topic}`,
    `Tên ý tưởng    : ${d.ideaName.trim()}`,
    '',
    'Mô tả ý tưởng:',
    d.ideaDescription.trim(),
  ];
  if (d.members.trim()) {
    lines.push('', 'Danh sách thành viên:', d.members.trim());
  }
  if (d.needMatching) lines.push('', '• Nhờ BTC hỗ trợ kết nối/sắp xếp thêm thành viên.');
  if (d.needMentor) lines.push('• Đội mong muốn có PM/Chuyên gia mentor đồng hành.');
  lines.push('', '✅ Đã đọc và đồng ý với thể lệ cuộc thi.');
  return lines.join('\n');
};

/* Các câu bắt buộc trên Google Form — thiếu bất kỳ entry nào thì Google từ chối
   cả lần nộp (và no-cors giấu lỗi đó), nên phải đủ mới bật chế độ Google Form. */
const REQUIRED_GF_ENTRIES = [
  'teamName', 'teamSize', 'leaderName', 'leaderEmail',
  'topic', 'ideaName', 'ideaDescription', 'agreeRules',
];

/**
 * Chỉ bật chế độ Google Form khi config ĐẦY ĐỦ để tránh "fail open":
 * dán thiếu key → im lặng rớt câu bắt buộc → mọi đăng ký bị Google loại mà
 * trang vẫn báo thành công. Thiếu/sai thì log rõ ra DevTools và rơi về chế độ
 * kế tiếp (mailto) thay vì gửi hụt.
 */
const isGoogleFormConfigured = () => {
  const gf = FORM_CONFIG.googleForm;
  if (!gf || !gf.action || !gf.entries) return false;
  // action phải là endpoint formResponse, không phải link viewform/edit
  if (!/\/formResponse(\?|$)/.test(gf.action)) {
    console.error('[FORM_CONFIG] googleForm.action phải kết thúc bằng /formResponse:', gf.action);
    return false;
  }
  const missing = REQUIRED_GF_ENTRIES.filter((k) => !gf.entries[k]);
  if (missing.length) {
    console.error('[FORM_CONFIG] googleForm.entries thiếu key bắt buộc:', missing.join(', '),
      '→ tạm dùng chế độ khác. Chạy lại create-registration-form.gs để lấy đủ entry ID.');
    return false;
  }
  return true;
};

/**
 * Gửi dữ liệu vào Google Form qua endpoint formResponse.
 *
 * Google Form không trả CORS header nên bắt buộc dùng `mode: 'no-cors'`:
 * request vẫn tới nơi và được ghi nhận, nhưng response là opaque — không
 * đọc được status. Vì vậy chỉ lỗi mạng thật (mất kết nối, URL sai) mới
 * throw; các trường hợp khác coi như đã gửi và vẫn hiện bản tóm tắt
 * dự phòng để đội thi tự đối chiếu.
 */
const submitToGoogleForm = async (data) => {
  const { action, entries } = FORM_CONFIG.googleForm;
  const body = new URLSearchParams();

  // Map giá trị landing page → định dạng Google Form mong đợi
  const values = {
    teamName: data.teamName.trim(),
    teamSize: String(data.teamSize),
    leaderName: data.leaderName.trim(),
    leaderEmail: data.leaderEmail.trim(),
    topic: data.topic,
    ideaName: data.ideaName.trim(),
    ideaDescription: data.ideaDescription.trim(),
    members: data.members.trim(),
    // Checkbox trên trang là boolean; Google Form nhận lựa chọn dạng chữ
    needMatching: data.needMatching ? 'Có' : 'Không',
    needMentor: data.needMentor ? 'Có' : 'Không',
    agreeRules: data.agreeRules ? 'Tôi đã đọc và đồng ý với thể lệ cuộc thi' : '',
  };

  Object.keys(entries).forEach((key) => {
    const value = values[key];
    // Bỏ qua trường rỗng để Google Form không báo lỗi ở câu không bắt buộc
    if (value !== undefined && value !== '') body.append(entries[key], value);
  });

  await fetch(action, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
};

const showResult = (summary, noteHtml) => {
  resultText.textContent = summary;
  if (noteHtml) resultNote.innerHTML = noteHtml;
  resultPanel.hidden = false;
  resultPanel.focus();
  resultPanel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  // Chặn gửi lại khi đang gửi hoặc đã gửi xong (nút bị khóa) — chống trùng dòng
  // kể cả qua phím Enter hay gọi lập trình. Bấm "Chỉnh sửa lại" sẽ mở khóa nút.
  if (submitBtn.disabled) return;
  const data = collectData();

  // Chạy toàn bộ validator, gom lỗi và focus vào lỗi đầu tiên
  let firstInvalid = null;
  validators.forEach(({ key, check }) => {
    const message = check(data);
    setError(key, message);
    if (message && !firstInvalid) firstInvalid = key;
  });
  if (firstInvalid) {
    const el = document.getElementById(firstInvalid) || form.querySelector(`[name="${firstInvalid}"]`);
    if (el) el.focus();
    return;
  }

  const summary = formatSummary(data);

  // Chế độ 1: gửi thẳng vào Google Form
  if (isGoogleFormConfigured()) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang gửi…';
    try {
      await submitToGoogleForm(data);
      // Không reset form: no-cors không cho biết Google Form có thực sự ghi nhận
      // hay không, nên giữ nguyên dữ liệu để đội thi đối chiếu / gửi lại nếu cần.
      // Giữ nút VÔ HIỆU sau khi gửi để tránh vô tình gửi trùng nhiều dòng; bấm
      // "Chỉnh sửa lại" ở panel kết quả sẽ mở lại nút nếu cần gửi lần nữa.
      submitBtn.textContent = 'Đã gửi ✓';
      showResult(
        summary,
        'Đăng ký đã được <strong>gửi tới BTC</strong> qua Google Form. Bản tóm tắt để đội bạn lưu lại:'
      );
    } catch (err) {
      // Lỗi mạng thật → mở lại nút để thử lại + hướng dẫn gửi thủ công
      submitBtn.disabled = false;
      submitBtn.textContent = 'Gửi đăng ký →';
      showResult(
        summary,
        `⚠️ Gửi tự động thất bại (${err.message}). Vui lòng sao chép nội dung dưới đây và gửi vào group <a href="${MSOL_HOME_URL}" target="_blank" rel="noopener noreferrer"><strong>MSOL Home</strong></a>.`
      );
    }
    return;
  }

  // Chế độ 2: có endpoint → gửi thẳng qua fetch
  if (FORM_CONFIG.endpoint) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang gửi…';
    try {
      // text/plain giữ request ở dạng "simple" (không preflight CORS) —
      // bắt buộc với Google Apps Script; server đọc JSON từ raw body.
      const res = await fetch(FORM_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showResult(summary, 'Đăng ký đã được <strong>gửi thành công</strong> tới BTC. Bản tóm tắt để đội bạn lưu lại:');
    } catch (err) {
      // Endpoint lỗi → fallback sang chế độ copy, không nuốt lỗi
      showResult(
        summary,
        `⚠️ Gửi tự động thất bại (${err.message}). Vui lòng sao chép nội dung dưới đây và gửi vào group <a href="${MSOL_HOME_URL}" target="_blank" rel="noopener noreferrer"><strong>MSOL Home</strong></a>.`
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Gửi đăng ký →';
    }
    return;
  }

  // Chế độ 3: có email BTC → mở mailto với nội dung điền sẵn
  if (FORM_CONFIG.btcEmail) {
    const subject = encodeURIComponent(`[Hackathon] Đăng ký đội ${data.teamName.trim()}`);
    const body = encodeURIComponent(summary);
    window.location.href = `mailto:${FORM_CONFIG.btcEmail}?subject=${subject}&body=${body}`;
    showResult(summary, 'Trình soạn email đã được mở với nội dung điền sẵn. Bản tóm tắt để đội bạn lưu lại:');
    return;
  }

  // Chế độ 4 (mặc định): chưa có kênh chính thức → tạo bản tóm tắt để copy
  showResult(summary);
});

// Xóa lỗi ngay khi người dùng sửa input
form.addEventListener('input', (e) => {
  const field = e.target.closest('.field');
  if (field && field.classList.contains('is-invalid')) {
    const id = e.target.id || e.target.name;
    setError(id, '');
  }
});

/* Nút sao chép bản tóm tắt */
document.getElementById('copy-btn').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText(resultText.textContent);
    btn.textContent = '✅ Đã sao chép!';
  } catch {
    // Clipboard API bị chặn (mở file://) → chọn sẵn text cho người dùng tự copy
    const range = document.createRange();
    range.selectNodeContents(resultText);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    btn.textContent = 'Nhấn Cmd/Ctrl+C để sao chép';
  }
  setTimeout(() => (btn.textContent = '📋 Sao chép nội dung'), 2600);
});

/* Nút quay lại chỉnh sửa — mở lại nút gửi (chế độ Google Form đã khóa sau khi gửi) */
document.getElementById('edit-btn').addEventListener('click', () => {
  resultPanel.hidden = true;
  submitBtn.disabled = false;
  submitBtn.textContent = 'Gửi đăng ký →';
  form.querySelector('input, textarea').focus();
});

/* Ghi chú dưới nút gửi phản ánh đúng chế độ đang hoạt động (Google Form / email / copy) */
(() => {
  const note = document.getElementById('form-note');
  if (!note) return;
  const slack = `<a href="${MSOL_HOME_URL}" target="_blank" rel="noopener noreferrer"><strong>MSOL Home</strong></a>`;
  if (isGoogleFormConfigured()) {
    note.innerHTML =
      `Bấm gửi sẽ gửi đăng ký thẳng tới BTC qua Google Form. Mọi thông báo cập nhật trên group ${slack}.`;
  } else if (FORM_CONFIG.endpoint) {
    note.innerHTML = `Bấm gửi sẽ gửi đăng ký thẳng tới BTC. Mọi thông báo cập nhật trên group ${slack}.`;
  } else if (FORM_CONFIG.btcEmail) {
    note.innerHTML =
      `Bấm gửi sẽ mở email soạn sẵn tới BTC (<a href="mailto:${FORM_CONFIG.btcEmail}"><strong>${FORM_CONFIG.btcEmail}</strong></a>). Mọi thông báo cập nhật trên group ${slack}.`;
  } else {
    note.innerHTML =
      `Bấm gửi sẽ tạo bản tóm tắt để bạn sao chép gửi vào group ${slack}.`;
  }
})();
