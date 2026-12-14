function ChiTietTheHoiVien({ goi, coSo, nguoiDung, quayLai, hoanTatDangKy }) {
  const [moThongTin, setMoThongTin] = React.useState(true);
  const [moChinhSach, setMoChinhSach] = React.useState(true);
  const [moQuyenLoi, setMoQuyenLoi] = React.useState(true);

  const homNay = new Date().toISOString().split("T")[0];
  const [hoTen, setHoTen] = React.useState(nguoiDung?.fullName || "");
  const [sdt, setSdt] = React.useState(nguoiDung?.phoneNumber || "");
  const [ngayBatDau, setNgayBatDau] = React.useState(homNay);
  const [ghiChu, setGhiChu] = React.useState("");
  const [dangXuLy, setDangXuLy] = React.useState(false);

  const chuanHoaRankDb = (goiItem) => {
    const raw = String(goiItem?.rankDb || goiItem?.tenGoi || "").trim().toLowerCase();
    if (raw.includes("kim cương") || raw.includes("diamond")) return "Kim Cương";
    if (raw.includes("vàng") || raw.includes("gold")) return "Vàng";
    if (raw.includes("bạc") || raw.includes("silver")) return "Bạc";
    if (raw.includes("chuẩn") || raw.includes("standard") || raw.includes("basic")) return "Chuẩn";
    return goiItem?.rankDb || "Chuẩn";
  };

  // Tính ngày kết thúc hợp đồng dựa trên ngày bắt đầu + thời hạn gói
  const tinhNgayKetThuc = (ngayStr, thoiHanStr) => {
    const d = new Date(ngayStr || homNay);
    const soThang = parseInt(thoiHanStr) || 1;
    d.setMonth(d.getMonth() + soThang);
    d.setDate(d.getDate() - 1);
    return d.toLocaleDateString("vi-VN");
  };

  const dinhDangNgayVN = (ngayStr) => {
    if (!ngayStr) return "";
    const [y, m, d] = ngayStr.split("-");
    return `${d}/${m}/${y}`;
  };

  const tachGiaTien = (giaRaw) => {
    if (typeof giaRaw === "number") return giaRaw;
    const raw = String(giaRaw || "").trim();
    // Chỉ lấy phần trước dấu "/" hoặc chữ "đ" / "vnd" (VD: "199.000đ / 6 tháng" -> "199.000")
    const phanTien = raw.split(/\/|đ|vnđ|vnd/i)[0] || "";
    const so = Number(phanTien.replace(/[^\d]/g, ""));
    return so > 0 ? so : 0;
  };

  const giaThucTe = React.useMemo(() => {
    if (!goi) return 0;
    // Ưu tiên lấy từ chuỗi giá gốc nếu có, tránh dùng goi.gia đã bị parse dính số từ màn trước
    if (goi.priceOrDiscount) return tachGiaTien(goi.priceOrDiscount);
    const val = tachGiaTien(goi.gia);
    // Nếu màn trước lỡ parse "199.000đ / 6 tháng" thành 1990006 -> cắt bớt chữ số lẻ cuối nếu không chia hết cho 1000
    if (val > 1000000 && val % 1000 !== 0) {
      return Math.floor(val / 10);
    }
    return val;
  }, [goi]);

const xuLyThanhToanNgay = async () => {
    setThongBao(null);

    if (!nguoiDung?.userId) {
      setThongBao({
        loai: "loi",
        noiDung: "Vui lòng đăng nhập tài khoản khách hàng để đăng ký thẻ hội viên!",
      });
      return;
    }

    if (!hoTen.trim() || !sdt.trim()) {
      setThongBao({
        loai: "loi",
        noiDung: "Vui lòng nhập đầy đủ Họ và tên và Số điện thoại!",
      });
      return;
    }

    const rawDiscount = Number(goi?.discountDb ?? 0);
    const discountGui = rawDiscount > 1 ? rawDiscount / 100 : rawDiscount;

    try {
      setDangXuLy(true);
      const res = await fetch("http://localhost:8080/api/memberships/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: nguoiDung.userId,
          cardRank: chuanHoaRankDb(goi),
          discountRate: discountGui,
        }),
      });

      if (!res.ok) {
        setThongBao({
          loai: "loi",
          noiDung: "Thanh toán & kích hoạt thẻ thất bại!",
        });
        return;
      }

      setThongBao({
        loai: "thanhcong",
        noiDung: `Thanh toán thành công ${giaThucTe.toLocaleString()} đ! Thẻ "${goi.tenGoi}" đã được kích hoạt từ ngày ${dinhDangNgayVN(ngayBatDau)}.`,
      });

      setTimeout(() => {
        if (typeof hoanTatDangKy === "function") {
          hoanTatDangKy();
        }
      }, 1500);
    } catch {
      setThongBao({
        loai: "loi",
        noiDung: "Không kết nối được tới máy chủ Backend!",
      });
    } finally {
      setDangXuLy(false);
    }
  };

  return (
    <div className="trang-ct-the">
      {/* Thanh tiêu đề xanh lá cố định trên cùng */}
      <div className="ct-the-topbar">
        <button type="button" className="ct-btn-icon" onClick={quayLai}>
          ‹
        </button>
        <h3>Chi tiết Thẻ hội viên</h3>
        <button
          type="button"
          className="ct-btn-icon"
          onClick={() => alert("Đã sao chép liên kết chia sẻ gói hội viên!")}
        >
          🔗
        </button>
      </div>

      <div className="ct-the-container">
        {/* 1. Thẻ hội viên nổi bật */}
        <div className="ct-card-banner">
          <div className="ct-card-green-head">
            <div className="ct-card-logo">🏸</div>
            <b>{coSo.clb}</b>
            <span className="ct-brand-tag">SMASHZONE</span>
          </div>

          <div className="ct-card-body">
            <small>{goi.loaiThe}</small>
            <h2>{goi.tenGoi}</h2>

            <div className="ct-card-stats">
              <div>
                <span>🕒 Thời hạn</span>
                <b>{goi.thoiHan}</b>
              </div>
              <div>
                <span>🎟 Ưu đãi</span>
                <b>{goi.mienPhi}</b>
              </div>
              <div>
                <span>🏸 Loại sân</span>
                <b>{goi.loaiSan}</b>
              </div>
            </div>
          </div>
          <div className="ct-card-bottom-stripe"></div>
        </div>

        {/* 2. Thời gian mở bán & Giới hạn sử dụng */}
        <div className="ct-box">
          <div className="ct-row-between">
            <span>📅 Thời gian mở bán</span>
            <b>{goi.moBan}</b>
          </div>
          <div
            className="ct-row-left"
            style={{ marginTop: 10, paddingBottom: 12, borderBottom: "1px solid #f1f5f9" }}
          >
            <span>
              🕒 Giờ áp dụng: <b>{goi.gioApDung}</b>
            </span>
          </div>

          <p style={{ fontSize: 13, fontWeight: 600, color: "#374151", margin: "12px 0 10px" }}>
            ⏱ Giới hạn sử dụng
          </p>
          <div className="ct-limit-grid">
            <div className="ct-limit-item">
              <small>📅 Buổi</small>
              <b>Không giới hạn</b>
            </div>
            <div className="ct-limit-item">
              <small>📅 Ngày</small>
              <b>Không giới hạn</b>
            </div>
            <div className="ct-limit-item">
              <small>📅 Tháng</small>
              <b>Không giới hạn</b>
            </div>
          </div>
        </div>

        {/* 3. Thông tin cơ sở */}
        <div className="ct-box">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div className="sk-logo" style={{ width: 38, height: 38 }}>
              🏸
            </div>
            <b>{coSo.clb}</b>
          </div>
          <p className="ct-info-line">
            📍 <span style={{ color: "#15803d", fontWeight: 600 }}>({coSo.khoangCach})</span>{" "}
            {coSo.diaChi}
          </p>
          <p className="ct-info-line">🕒 05:00 - 22:00</p>
          <div
            className="ct-row-between"
            style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid #f1f5f9" }}
          >
            <span>🏸 Loại sân</span>
            <span className="ct-badge-san">🏸 {goi.loaiSan}</span>
          </div>
        </div>

        {/* 4. Thông tin chương trình */}
        <div className="ct-box">
          <div className="ct-accordion-head" onClick={() => setMoThongTin(!moThongTin)}>
            <span>ℹ️ Thông tin chương trình</span>
            <span>{moThongTin ? "⌃" : "⌄"}</span>
          </div>
          {moThongTin && (
            <p className="ct-accordion-body">
              Áp dụng giảm giá trực tiếp <b>{goi.mienPhi}</b> khi đặt sân online tại hệ thống
              SmashZone trong suốt thời hạn thẻ.
            </p>
          )}
        </div>

        {/* 5. Chính sách chương trình */}
        <div className="ct-box">
          <div className="ct-accordion-head" onClick={() => setMoChinhSach(!moChinhSach)}>
            <span>📋 Chính sách chương trình</span>
            <span>{moChinhSach ? "⌃" : "⌄"}</span>
          </div>
          {moChinhSach && (
            <div className="ct-accordion-body">
              <p>• Thẻ được áp dụng cho mọi khung giờ đặt sân trong ngày.</p>
              <p>• Khách hàng vui lòng đặt lịch trước qua ứng dụng để giữ sân.</p>
              <p>• Xuất trình mã thẻ hội viên trong mục Tài khoản khi check-in tại quầy.</p>
            </div>
          )}
        </div>

        {/* 6. Quyền lợi đi kèm */}
        <div className="ct-box">
          <div className="ct-accordion-head" onClick={() => setMoQuyenLoi(!moQuyenLoi)}>
            <span>🎁 Quyền lợi đi kèm</span>
            <span>{moQuyenLoi ? "⌃" : "⌄"}</span>
          </div>
          {moQuyenLoi && (
            <p className="ct-accordion-body">
              Tích điểm thưởng tự động cho mỗi hóa đơn đặt sân và ưu tiên giữ khung giờ vàng cuối
              tuần.
            </p>
          )}
        </div>

        {/* 7. Form Thông tin khách hàng */}
        <div className="ct-box">
          <h4 style={{ margin: "0 0 14px", fontSize: 15, color: "#111827" }}>
            Thông tin khách hàng
          </h4>

          <label className="ct-label">
            Họ và tên <span style={{ color: "#dc2626" }}>*</span>
          </label>
          <input
            type="text"
            className="ct-input"
            value={hoTen}
            onChange={(e) => setHoTen(e.target.value)}
          />

          <label className="ct-label">
            Số điện thoại <span style={{ color: "#dc2626" }}>*</span>
          </label>
          <div className="ct-phone-input">
            <span className="ct-flag">🇻🇳 (+84)</span>
            <input type="text" value={sdt} onChange={(e) => setSdt(e.target.value)} />
          </div>

          <label className="ct-label">
            Ngày bắt đầu sử dụng <span style={{ color: "#dc2626" }}>*</span>
          </label>
          <input
            type="date"
            className="ct-input"
            value={ngayBatDau}
            onChange={(e) => setNgayBatDau(e.target.value)}
          />

          {/* Khung xanh Chu kì linh hoạt */}
          <div className="ct-chu-ki-box">
            <span>📅</span>
            <div>
              <b>Chu kì linh hoạt</b>
              <small>
                Thời gian hợp đồng:{" "}
                <b>
                  {dinhDangNgayVN(ngayBatDau)} - {tinhNgayKetThuc(ngayBatDau, goi.thoiHan)}
                </b>
              </small>
            </div>
          </div>

          <label className="ct-label">Ghi chú</label>
          <input
            type="text"
            className="ct-input"
            placeholder="Nhập ghi chú"
            value={ghiChu}
            onChange={(e) => setGhiChu(e.target.value)}
          />
        </div>

        {/* Nút Xem các gói hội viên khác của chi nhánh */}
        <button type="button" className="ct-btn-xem-khac" onClick={quayLai}>
          🏸 Xem các gói hội viên khác của chi nhánh ›
        </button>
      </div>

      {/* Thanh thanh toán cố định dưới đáy màn hình */}
      <div className="ct-bottom-paybar">
        <div className="ct-bottom-inner">
          <div className="ct-total-row">
            <span>Tổng tiền</span>
            <b>{giaThucTe.toLocaleString()} đ</b>
          </div>
          <button
            type="button"
            className="ct-btn-pay-now"
            disabled={dangXuLy}
            onClick={xuLyThanhToanNgay}
          >
            {dangXuLy ? "Đang xử lý thanh toán..." : "Thanh toán ngay"}
          </button>
        </div>
      </div>
    </div>
  );
}