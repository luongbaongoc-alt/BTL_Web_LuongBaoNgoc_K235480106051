const tbody = document.getElementById("student-tbody");
const statTotal = document.getElementById("stat-total");
const statMoney = document.getElementById("stat-money");
const statAvg = document.getElementById("stat-avg");
const statStatus = document.getElementById("stat-status");
const rawJsonEl = document.getElementById("raw-json");
const lastEndpointEl = document.getElementById("last-endpoint");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const minMoneyInput = document.getElementById("min-money");
const btnFilter = document.getElementById("btn-filter");
const btnRefresh = document.getElementById("btn-refresh");

const calcForm = document.getElementById("calc-form");
const calcResult = document.getElementById("calc-result");

function formatVND(amount) {
  return Number(amount || 0).toLocaleString("vi-VN") + " đ";
}

function getGradeClass(xeploai) {
  if (xeploai === "Xuất sắc") return "grade-xs";
  if (xeploai === "Giỏi") return "grade-gioi";
  if (xeploai === "Khá") return "grade-kha";
  return "grade-tb";
}

async function fetchQuyLop() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set("q", searchInput.value.trim());
  if (sortSelect.value) params.set("sort", sortSelect.value);
  if (minMoneyInput.value.trim()) params.set("min", minMoneyInput.value.trim());

  const endpoint = "/api/quylop" + (params.toString() ? "?" + params.toString() : "");
  lastEndpointEl.textContent = "GET " + endpoint;
  statStatus.textContent = "Đang tải...";
  statStatus.className = "stat-value";

  try {
    const res = await fetch(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" }
    });

    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }

    const data = await res.json();
    rawJsonEl.textContent = JSON.stringify(data, null, 2);

    if (data.ok !== 1 || !Array.isArray(data.dssv)) {
      throw new Error(data.msg || "Định dạng phản hồi không hợp lệ");
    }

    statTotal.textContent = data.thong_ke.so_luong;
    statMoney.textContent = formatVND(data.thong_ke.tong_quy);
    statAvg.textContent = formatVND(data.thong_ke.trung_binh);
    statStatus.textContent = "Hoạt động (OK)";
    statStatus.className = "stat-value status-ok";

    if (data.dssv.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-row">Không tìm thấy sinh viên phù hợp bộ lọc.</td></tr>';
      return;
    }

    tbody.innerHTML = data.dssv
      .map(
        (sv, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td><code>${sv.msv}</code></td>
            <td><strong>${sv.name}</strong></td>
            <td>${Number(sv.gpa).toFixed(2)}</td>
            <td><span class="grade-tag ${getGradeClass(sv.xeploai)}">${sv.xeploai}</span></td>
            <td>${formatVND(sv.money)}</td>
            <td>${sv.ty_le}%</td>
          </tr>
        `
      )
      .join("");
  } catch (err) {
    statStatus.textContent = "Lỗi kết nối";
    statStatus.className = "stat-value status-err";
    tbody.innerHTML = `<tr><td colspan="7" class="empty-row">Không thể gọi API (${err.message}). Hãy kiểm tra container Nginx &amp; Node-RED.</td></tr>`;
    rawJsonEl.textContent = JSON.stringify({ ok: 0, error: err.message }, null, 2);
  }
}

calcForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById("f-name").value.trim(),
    cc: Number(document.getElementById("f-cc").value),
    gk: Number(document.getElementById("f-gk").value),
    ck: Number(document.getElementById("f-ck").value)
  };

  const endpoint = "/api/tinhdiem";
  lastEndpointEl.textContent = "POST " + endpoint;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    rawJsonEl.textContent = JSON.stringify(data, null, 2);
    calcResult.classList.remove("hidden");

    if (data.ok === 1) {
      const kq = data.ket_qua;
      calcResult.innerHTML = `
        <strong>Kết quả xử lý từ Node-RED API:</strong><br/>
        Sinh viên: <strong>${kq.name}</strong> &bull;
        Điểm hệ 10: <strong>${kq.diem_he_10}</strong> &bull;
        Điểm hệ 4: <strong>${kq.diem_he_4}</strong> &bull;
        Điểm chữ: <strong>${kq.diem_chu}</strong> &bull;
        Xếp loại: <strong>${kq.xep_loai}</strong>
      `;
    } else {
      calcResult.innerHTML = `<strong>Lỗi:</strong> ${data.msg}`;
    }
  } catch (err) {
    calcResult.classList.remove("hidden");
    calcResult.innerHTML = `<strong>Lỗi kết nối API:</strong> ${err.message}`;
  }
});

btnFilter.addEventListener("click", fetchQuyLop);
btnRefresh.addEventListener("click", () => {
  searchInput.value = "";
  minMoneyInput.value = "";
  sortSelect.value = "money_desc";
  fetchQuyLop();
});
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") fetchQuyLop();
});

// Tự động tải dữ liệu khi mở trang
fetchQuyLop();
