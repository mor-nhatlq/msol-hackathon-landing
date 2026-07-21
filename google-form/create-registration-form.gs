/**
 * MSOL Agentic Innovation Hackathon — tạo Google Form đăng ký tự động.
 *
 * ─────────────────────────────────────────────────────────────────────
 * CÁCH DÙNG (chạy đúng 1 lần, mất ~1 phút):
 *
 *  1. Mở https://script.google.com  →  "New project"
 *  2. Xoá hết code mẫu, dán TOÀN BỘ file này vào
 *  3. Chọn hàm `createRegistrationForm` ở dropdown trên thanh công cụ → bấm ▶ Run
 *  4. Lần đầu Google hỏi quyền: Review permissions → chọn account →
 *     "Advanced" → "Go to <tên project> (unsafe)" → Allow
 *     (cảnh báo này là bình thường với script tự viết, không phải lỗi)
 *  5. Mở tab "Execution log" (Ctrl/Cmd + Enter) → copy TOÀN BỘ block
 *     giữa hai dòng ===== CONFIG ===== rồi gửi lại cho Claude / dán vào
 *     `FORM_CONFIG.googleForm` trong landing-page/script.js
 *  6. Đăng ký thử 1 lần trên landing page → mở form, tab "Câu trả lời"
 *     (Responses) kiểm tra dòng đã vào (trang gửi no-cors nên phải test tay).
 *
 * SAU KHI CHẠY:
 *  - Form + bảng trả lời nằm trong Google Drive của CHÍNH tài khoản bạn chạy
 *    script (nên chạy bằng tài khoản công ty để BTC cùng truy cập được).
 *  - Xem trả lời: mở form (link ở log) → tab "Câu trả lời", bấm biểu tượng
 *    Sheets để xuất ra Google Sheet. Bật thông báo email khi có trả lời mới ở
 *    menu ⋮ của tab đó.
 *  - Chia sẻ quyền xem/sửa form cho email BTC khác nếu cần.
 *
 * LƯU Ý: KHÔNG sửa nhãn các lựa chọn trên form ("AI in SDLC", "AI in Enterprise",
 * "Có", "Không", câu đồng ý thể lệ) — landing page gửi đúng chuỗi đó; đổi nhãn sẽ
 * làm Google từ chối câu bắt buộc. Muốn đổi thì sửa cả getQuestionSpecs() lẫn phần
 * map trong script.js.
 *
 * Script chỉ TẠO form, không gửi gì đi, không đọc dữ liệu nào của bạn.
 * ─────────────────────────────────────────────────────────────────────
 */

/** Tiêu đề & mô tả form hiển thị cho người đăng ký */
var FORM_TITLE = 'Đăng ký — MSOL Agentic Innovation Hackathon';
var FORM_DESCRIPTION =
  'Sân chơi sáng tạo đầu tiên của MSOL. Hạn chốt danh sách đội và ý tưởng: 14:00 ngày 28/7.\n' +
  'Mỗi team tối thiểu 3 và tối đa 8 người; mỗi cá nhân chỉ tham gia 1 team.';

/**
 * Định nghĩa 11 câu hỏi — khớp 1-1 với các field trên landing page.
 * `key` chính là tên khoá dùng trong FORM_CONFIG.googleForm.entries.
 */
function getQuestionSpecs() {
  return [
    {
      key: 'teamName',
      title: 'Tên đội',
      type: 'text',
      required: true,
      help: 'VD: Agent Avengers',
    },
    {
      key: 'teamSize',
      title: 'Số thành viên',
      type: 'text',
      required: true,
      help: 'Mỗi team tối thiểu 3 và tối đa 8 người',
      // Validation phía Google Form, khớp luật trên landing page
      numberBetween: [3, 8],
    },
    {
      key: 'leaderName',
      title: 'Họ tên trưởng nhóm',
      type: 'text',
      required: true,
      help: 'VD: Nguyễn Văn A',
    },
    {
      key: 'leaderEmail',
      title: 'Email trưởng nhóm',
      type: 'text',
      required: true,
      help: 'Email công ty, dùng để BTC liên hệ',
      isEmail: true,
    },
    {
      key: 'topic',
      title: 'Chủ đề dự thi',
      type: 'choice',
      required: true,
      choices: ['AI in SDLC', 'AI in Enterprise'],
    },
    {
      key: 'ideaName',
      title: 'Tên ý tưởng',
      type: 'text',
      required: true,
      help: 'VD: Agent tự động review pull request',
    },
    {
      key: 'ideaDescription',
      title: 'Mô tả ý tưởng',
      type: 'paragraph',
      required: true,
      help:
        'Dự án giải quyết vấn đề gì trong thực tế? Giải pháp mang lại giá trị gì ' +
        'về thời gian, chi phí hoặc hiệu suất công việc?',
    },
    {
      key: 'members',
      title: 'Danh sách thành viên',
      type: 'paragraph',
      required: false,
      help: 'Mỗi dòng một người — có thể bổ sung sau',
    },
    {
      key: 'needMatching',
      title: 'Nhờ BTC hỗ trợ kết nối / sắp xếp thêm thành viên?',
      type: 'choice',
      required: false,
      choices: ['Có', 'Không'],
    },
    {
      key: 'needMentor',
      title: 'Đội mong muốn có PM/Chuyên gia mentor đồng hành?',
      type: 'choice',
      required: false,
      choices: ['Có', 'Không'],
    },
    {
      key: 'agreeRules',
      title: 'Xác nhận đã đọc và đồng ý với thể lệ cuộc thi',
      type: 'checkbox',
      required: true,
      choices: ['Tôi đã đọc và đồng ý với thể lệ cuộc thi'],
    },
  ];
}

/** Hàm chính — chọn hàm này rồi bấm Run. */
function createRegistrationForm() {
  var specs = getQuestionSpecs();
  var form = FormApp.create(FORM_TITLE)
    .setDescription(FORM_DESCRIPTION)
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setConfirmationMessage(
      'Đã nhận đăng ký của đội bạn! BTC sẽ liên hệ qua email. ' +
        'Mọi thông báo được cập nhật trên group MSOL Home.'
    );

  // Landing page gửi POST ẩn danh (không cookie, khác origin). Nếu form bị giới
  // hạn "chỉ người trong tổ chức", Google sẽ từ chối → tắt yêu cầu đăng nhập.
  // setRequireLogin chỉ có trên tài khoản Google Workspace; tài khoản Gmail cá
  // nhân sẽ ném lỗi → bỏ qua an toàn (form cá nhân vốn đã nhận trả lời ẩn danh).
  try {
    form.setRequireLogin(false);
  } catch (e) {
    Logger.log('Ghi chú: không đặt được setRequireLogin (tài khoản cá nhân?) — ' + e);
  }

  var items = {};

  specs.forEach(function (spec) {
    var item = buildItem_(form, spec);
    items[spec.key] = item;
  });

  // Suy ra entry ID: tạo prefilled URL với giá trị đánh dấu riêng cho từng câu,
  // rồi đọc ngược xem entry.<id> nào mang giá trị đó.
  var entries = resolveEntryIds_(form, specs, items);

  logConfigBlock_(form, entries);

  return form.getPublishedUrl();
}

/** Tạo 1 item trên form theo spec, trả về item để lấy entry ID sau. */
function buildItem_(form, spec) {
  var item;

  if (spec.type === 'paragraph') {
    item = form.addParagraphTextItem();
  } else if (spec.type === 'choice') {
    item = form.addMultipleChoiceItem();
    item.setChoiceValues(spec.choices);
  } else if (spec.type === 'checkbox') {
    item = form.addCheckboxItem();
    item.setChoiceValues(spec.choices);
  } else {
    item = form.addTextItem();
  }

  item.setTitle(spec.title).setRequired(Boolean(spec.required));
  if (spec.help) item.setHelpText(spec.help);

  // Validation chỉ áp dụng cho text item
  if (spec.type === 'text') {
    if (spec.numberBetween) {
      item.setValidation(
        FormApp.createTextValidation()
          .requireNumberBetween(spec.numberBetween[0], spec.numberBetween[1])
          .setHelpText(
            'Số thành viên phải từ ' + spec.numberBetween[0] + ' đến ' + spec.numberBetween[1] + '.'
          )
          .build()
      );
    } else if (spec.isEmail) {
      item.setValidation(
        FormApp.createTextValidation()
          .requireTextIsEmail()
          .setHelpText('Email chưa đúng định dạng.')
          .build()
      );
    }
  }

  return item;
}

/**
 * Lấy entry ID của từng câu bằng cách điền giá trị đánh dấu duy nhất
 * vào prefilled URL rồi parse ngược.
 * Cách này chính xác hơn getId() vì entry ID trong URL khác item ID.
 */
function resolveEntryIds_(form, specs, items) {
  var response = form.createResponse();
  // Lưu marker ở dạng GỐC (chưa mã hóa). So sánh sẽ giải mã giá trị trong URL
  // để tránh lệch %20 (encodeURIComponent) vs "+" (định dạng của toPrefilledUrl).
  var markers = {};

  specs.forEach(function (spec, index) {
    var item = items[spec.key];
    // form.add*Item() trả về đối tượng ĐÃ đúng kiểu (TextItem/MultipleChoiceItem…);
    // các hàm as*Item() chỉ tồn tại trên Item chung của getItems(), gọi ở đây sẽ
    // ném TypeError → gọi createResponse trực tiếp trên item cụ thể.
    var itemResponse;
    if (spec.type === 'choice') {
      markers[spec.key] = spec.choices[0];
      itemResponse = item.createResponse(spec.choices[0]);
    } else if (spec.type === 'checkbox') {
      markers[spec.key] = spec.choices[0];
      itemResponse = item.createResponse([spec.choices[0]]);
    } else if (spec.type === 'paragraph') {
      markers[spec.key] = 'ZZMARKER' + index + 'ZZ';
      itemResponse = item.createResponse(markers[spec.key]);
    } else if (spec.numberBetween) {
      // teamSize có validation số → marker phải là số hợp lệ trong khoảng
      markers[spec.key] = '5';
      itemResponse = item.createResponse('5');
    } else if (spec.isEmail) {
      // email có validation → marker phải đúng định dạng email, vẫn duy nhất
      markers[spec.key] = 'zzmarker' + index + 'zz@example.com';
      itemResponse = item.createResponse(markers[spec.key]);
    } else {
      markers[spec.key] = 'ZZMARKER' + index + 'ZZ';
      itemResponse = item.createResponse(markers[spec.key]);
    }
    response = response.withItemResponse(itemResponse);
  });

  var prefilledUrl = response.toPrefilledUrl();
  var pairs = prefilledUrl.split('?')[1].split('&');
  var entries = {};
  var usedEntryIds = {};

  // toPrefilledUrl mã hóa dạng x-www-form-urlencoded: space → "+", ký tự có dấu
  // → %xx. Giải mã đầy đủ trước khi so sánh với marker gốc.
  var decodePrefill = function (v) {
    return decodeURIComponent(String(v).replace(/\+/g, ' '));
  };

  specs.forEach(function (spec) {
    var marker = markers[spec.key];
    for (var i = 0; i < pairs.length; i++) {
      var eq = pairs[i].indexOf('=');
      var name = eq < 0 ? pairs[i] : pairs[i].slice(0, eq);
      var value = eq < 0 ? '' : pairs[i].slice(eq + 1);
      if (name.indexOf('entry.') !== 0) continue;
      if (usedEntryIds[name]) continue; // needMatching/needMentor cùng marker "Có" → gán theo thứ tự item
      if (decodePrefill(value) === marker) {
        entries[spec.key] = name;
        usedEntryIds[name] = true;
        break;
      }
    }
  });

  return entries;
}

/** In block config để dán vào landing-page/script.js */
function logConfigBlock_(form, entries) {
  var publishedUrl = form.getPublishedUrl();
  // Đổi .../viewform → .../formResponse mà không giả định vị trí "/e/",
  // tránh vỡ nếu Google đổi dạng URL của form mới tạo.
  var actionUrl = publishedUrl.replace(/\/viewform.*$/, '/formResponse');

  var missing = getQuestionSpecs()
    .map(function (s) { return s.key; })
    .filter(function (k) { return !entries[k]; });

  var lines = [''];

  // Thiếu bất kỳ entry ID nào → BÁO LỖI RÕ Ở TRÊN, không in config để tránh dán nhầm bản thiếu.
  if (missing.length) {
    lines.push('⛔ CHƯA LẤY ĐƯỢC ĐỦ ENTRY ID — KHÔNG DÁN CONFIG BÊN DƯỚI!');
    lines.push('   Thiếu: ' + missing.join(', '));
    lines.push('   Vui lòng gửi NGUYÊN log này lại để được hỗ trợ. Không dùng config thiếu.');
    lines.push('');
  } else {
    lines.push('✅ Đã lấy đủ ' + Object.keys(entries).length + ' entry ID. Dán block dưới vào FORM_CONFIG.googleForm:');
    lines.push('');
  }

  lines.push('===== CONFIG — COPY TỪ ĐÂY =====');
  lines.push('googleForm: {');
  lines.push("  action: '" + actionUrl + "',");
  lines.push('  entries: {');
  getQuestionSpecs().forEach(function (spec) {
    var id = entries[spec.key] || 'THIEU_ENTRY_ID';
    lines.push("    " + spec.key + ": '" + id + "',");
  });
  lines.push('  },');
  lines.push('},');
  lines.push('===== CONFIG — COPY TỚI ĐÂY =====');
  lines.push('');
  lines.push('Link form cho người đăng ký  : ' + publishedUrl);
  lines.push('Link BTC sửa form / xem trả lời: ' + form.getEditUrl());
  lines.push('Form ID: ' + form.getId());
  lines.push('');
  lines.push('⚠️ SAU KHI DÁN CONFIG: hãy tự đăng ký thử 1 lần trên landing page rồi mở tab');
  lines.push('   "Câu trả lời" (Responses) của form kiểm tra dòng đã vào — vì trang gửi kiểu');
  lines.push('   no-cors nên KHÔNG tự biết Google có nhận hay không. Test 1 lần là chắc chắn.');

  Logger.log(lines.join('\n'));
}
