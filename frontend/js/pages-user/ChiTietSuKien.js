function ChiTietSuKien({ suKien, nguoiDung, quayLai, hoanTatDatVe }) {
  const conTrong = suKien.toiDa - suKien.daThamGia;
  const [soVe, setSoVe] = React.useState(1);
  const [phuongThuc, setPhuongThuc] = React.useState("bank"); // "bank" hoặc "membership"
  const [maUuDai, setMaUuDai] = React.useState("");
  const [giamGia, setGiamGia] = React.useState(0);
  const [dichVuThem, setDichVuThem] = React.useState(0); // Phí thuê vợt / mua cầu thêm

  const [tenKhach, setTenKhach] = React.useState(nguoiDung?.fullName || "");
  const [sdtKhach, setSdtKhach] = React.useState(nguoiDung?.phoneNumber || "");
  const [ghiChu, setGhiChu] = React.useState("");

  const tamTinh = suKien.giaVe * soVe + dichVuThem;
  const giamThucTe = phuongThuc === "membership" ? Math.round(tamTinh * 0.1) : giamGia;
  const tongTien = Math.max(0, tamTinh - giamThucTe);

  const doiSoLuong = (delta) => {
    setSoVe((prev) => {
      const moi = prev + delta;
      if (moi < 1) return 1;
      if (moi > conTrong) {
        alert(`Sự kiện chỉ còn ${conTrong} chỗ trống!`);
        return prev;
      }
      return moi;
    });
  };

  const chonUuDai = () => {
    const code = window.prompt("Nhập mã ưu đãi (ví dụ: SMASH10 để giảm 10.000đ):", maUuDai);
    if (code === null) return;
    if (code.trim().toUpperCase() === "SMASH10") {
      setMaUuDai("SMASH10");
      setGiamGia(10000);
      alert("Áp dụng thành công mã SMASH10 (-10.000đ)!");
    } else if (code.trim() === "") {
      setMaUuDai("");
      setGiamGia(0);
    } else {
      alert("Mã ưu đãi không hợp lệ hoặc đã hết hạn!");
    }
  };

  const themDichVu = () => {
    const chon = window.confirm(
      dichVuThem > 0
        ? "Bạn đang chọn gói Nước + Cầu giao lưu (+20.000đ). Bấm OK để hủy dịch vụ này?"
        : "Thêm gói Nước suối & Ống cầu giao lưu (+20.000đ)?"
    );
    if (chon) {
      setDichVuThem(dichVuThem > 0 ? 0 : 20000);
    }
  };

  const xacNhanDatVe = () => {
    if (!tenKhach.trim() || !sdtKhach.trim()) {
      alert("Vui lòng nhập đầy đủ Tên khách hàng và Số điện thoại!");
      return;
    }
    hoanTatDatVe(suKien.id, soVe, tongTien);
  };

  return (
    <div className="trang-ct-the">
      {/* Thanh tiêu đề xanh lá trên cùng */}
      <div className="ct-the-topbar">
        <button type="button" className="ct-btn-icon" onClick={quayLai}>
          ‹
        </button>
        <h3>Thông tin sự kiện</h3>
        <button
          type="button"
          className="ct-btn-icon"
          onClick={() => alert("Đã sao chép liên kết chia sẻ sự kiện!")}
        >
          🔗
        </button>
      </div>

      <div className="ct-the-container">
        {/* 1. Thông tin sân */}
        <div className="sk-sec-title">Thông tin sân</div>
        <div className="ct-box" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="sk-logo" style={{ width: 46, height: 46, background: "#b94a3e" }}>
            🏸
          </div>
          <div>
            <b style={{ fontSize: 15, color: "#111827", display: "block" }}>{suKien.clb}</b>
            <small style={{ fontSize: 13, color: "#4b5563" }}>📍 {suKien.diaChi}</small>
          </div>
        </div>

        {/* 2. Thông tin sự kiện (Khung vé xé rãnh răng cưa màu xanh nhạt) */}
        <div className="sk-sec-title">Thông tin sự kiện</div>
        <div className="sk-ticket-card">
          <div className="sk-ticket-top">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span className="badge-ma">{suKien.maVe}</span>
              <span className="sk-pill-trinhdo">🏸 Cầu lông • {suKien.trinhDo}</span>
            </div>
            <h3 style={{ margin: 0, fontSize: 16, color: "#111827" }}>
              [Xé vé] - {suKien.tenSuKien}
            </h3>
          </div>

          {/* Đường đục lỗ xé vé ở giữa */}
          <div className="sk-ticket-divider">
            <span className="notch-left"></span>
            <div className="dashed-line"></div>
            <span className="notch-right"></span>
          </div>

          <div className="sk-ticket-bottom">
            <div className="ct-row-between" style={{ marginBottom: 10 }}>
              <span>💲 Giá vé</span>
              <b style={{ fontSize: 15, color: "#111827", textDecoration: "underline" }}>
                {suKien.giaVe.toLocaleString()} đ
              </b>
            </div>

            <div className="ct-row-between" style={{ marginBottom: 10 }}>
              <span>📅 Ngày</span>
              <b>{suKien.ngay}/2026</b>
            </div>

            <div style={{ marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: "#374151", display: "block", marginBottom: 6 }}>
                🏸 Sân & Thời gian
              </span>
              <div className="sk-time-pill">
                <b>{suKien.gioBatDau} - {suKien.gioKetThuc}</b> | {suKien.san}
              </div>
            </div>

            <div className="sk-participants-row">
              <span>👥 Người tham gia</span>
              <div className="sk-avatars-group">
                <span className="avt-mini" style={{ background: "#f59e0b" }}>H</span>
                <span className="avt-mini" style={{ background: "#10b981" }}>M</span>
                <span className="avt-mini" style={{ background: "#3b82f6" }}>T</span>
                <span className="sk-count-badge">
                  {suKien.daThamGia}/{suKien.toiDa}
                </span>
                <span style={{ color: "#6b7280", fontWeight: 700 }}>›</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Số lượng vé muốn đặt */}
        <div className="ct-box ct-row-between">
          <b style={{ fontSize: 14, color: "#111827" }}>Số lượng vé muốn đặt</b>
          <div className="sk-qty-control">
            <button type="button" onClick={() => doiSoLuong(-1)}>−</button>
            <b>{soVe}</b>
            <button type="button" className="plus-green" onClick={() => doiSoLuong(1)}>+</button>
          </div>
        </div>

        {/* 4. Phương thức thanh toán */}
        <div className="ct-box">
          <div className="ct-row-between" style={{ marginBottom: 12 }}>
            <b style={{ color: "#0b7a38", fontSize: 14 }}>💲 Phương thức thanh toán</b>
            <span style={{ fontSize: 12, color: "#6b7280" }}>Xem tất cả ›</span>
          </div>

          {/* Lựa chọn 1: Chuyển khoản ngân hàng */}
          <div
            className={"sk-pay-option" + (phuongThuc === "bank" ? " selected" : "")}
            onClick={() => setPhuongThuc("bank")}
          >
            <div className="ct-row-between">
              <span style={{ fontWeight: 600, fontSize: 14 }}>🏦 Chuyển khoản ngân hàng</span>
              <input
                type="checkbox"
                checked={phuongThuc === "bank"}
                onChange={() => setPhuongThuc("bank")}
                style={{ accentColor: "#0b7a38", width: 17, height: 17 }}
              />
            </div>

            {phuongThuc === "bank" && (
              <div className="sk-pay-summary-box">
                <span>
                  Tổng tiền: <b style={{ color: "#0b7a38", textDecoration: "underline" }}>{tongTien.toLocaleString()} đ</b>
                </span>
                <b>{soVe} Vé</b>
              </div>
            )}
          </div>

          {/* Lựa chọn 2: Thẻ hội viên */}
          <div
            className={"sk-pay-option" + (phuongThuc === "membership" ? " selected" : "")}
            style={{ marginTop: 10 }}
            onClick={() => setPhuongThuc("membership")}
          >
            <div className="ct-row-between">
              <span style={{ fontWeight: 600, fontSize: 14 }}>
                👑 Thẻ hội viên <span className="badge-new-red">NEW</span>
              </span>
              <input
                type="checkbox"
                checked={phuongThuc === "membership"}
                onChange={() => setPhuongThuc("membership")}
                style={{ accentColor: "#0b7a38", width: 17, height: 17 }}
              />
            </div>

            {phuongThuc === "membership" && (
              <div className="sk-pay-summary-box">
                <span>
                  Giảm 10% hội viên: <b style={{ color: "#0b7a38" }}>{tongTien.toLocaleString()} đ</b>
                </span>
                <b>{soVe} Vé</b>
              </div>
            )}
          </div>
        </div>

        {/* 5. Ưu đãi */}
        <div className="ct-box ct-row-between" style={{ cursor: "pointer" }} onClick={chonUuDai}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>🏷️ Ưu đãi</span>
          <span style={{ color: "#0b7a38", fontWeight: 700, fontSize: 13 }}>
            {maUuDai ? `${maUuDai} (-${giamGia.toLocaleString()}đ) ›` : "Chọn ưu đãi áp dụng ›"}
          </span>
        </div>

        {/* 6. Dịch vụ */}
        <div className="ct-box ct-row-between">
          <div>
            <span style={{ fontWeight: 600, fontSize: 14 }}>🧾 Dịch vụ</span>
            {dichVuThem > 0 && (
              <small style={{ display: "block", color: "#0b7a38", fontSize: 12 }}>
                Đã chọn: Nước + Cầu giao lưu (+20.000đ)
              </small>
            )}
          </div>
          <button type="button" className="btn-them-dv" onClick={themDichVu}>
            {dichVuThem > 0 ? "✓ Đã thêm" : "+ Thêm dịch vụ"}
          </button>
        </div>

        {/* 7. Thông tin khách hàng */}
        <div className="sk-sec-title">Thông tin khách hàng</div>
        <div className="ct-box">
          <label className="ct-label" style={{ marginTop: 0 }}>
            Tên khách hàng <span style={{ color: "#dc2626" }}>*</span>
          </label>
          <input
            type="text"
            className="ct-input"
            value={tenKhach}
            onChange={(e) => setTenKhach(e.target.value)}
          />

          <label className="ct-label">
            Số điện thoại <span style={{ color: "#dc2626" }}>*</span>
          </label>
          <div className="ct-phone-input">
            <span className="ct-flag">🇻🇳 (+84)</span>
            <input
              type="text"
              value={sdtKhach}
              onChange={(e) => setSdtKhach(e.target.value)}
            />
            {sdtKhach && (
              <button
                type="button"
                onClick={() => setSdtKhach("")}
                style={{ background: "none", border: "none", paddingRight: 12, color: "#6b7280", cursor: "pointer" }}
              >
                ✕
              </button>
            )}
          </div>

          <label className="ct-label">Ghi chú</label>
          <textarea
            className="ct-input"
            rows="3"
            placeholder="Nhập ghi chú"
            value={ghiChu}
            onChange={(e) => setGhiChu(e.target.value)}
          />
        </div>
      </div>

      {/* Thanh tổng tiền & Xác nhận cố định dưới đáy */}
      <div className="ct-bottom-paybar">
        <div className="ct-bottom-inner">
          <div className="ct-total-row">
            <span>
              Tổng <span style={{ color: "#0b7a38" }}>({soVe} Vé) ⌄</span>
            </span>
            <b>{tongTien.toLocaleString()} đ</b>
          </div>
          <button type="button" className="ct-btn-pay-now" onClick={xacNhanDatVe}>
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
}