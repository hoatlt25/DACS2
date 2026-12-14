function DatLichTrucQuan({ coSo, sanMacDinh, nguoiDung, quayLai, hoanTatDatSan, chuyenTrang }) {
  const uuDaiTuKhamPha = React.useMemo(() => {
    if (window.__UU_DAI_DAT_LICH__) return window.__UU_DAI_DAT_LICH__;
    try {
      const raw = sessionStorage.getItem("UU_DAI_DAT_LICH");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [buoc, setBuoc] = React.useState(1); // 1: Lưới chọn giờ | 2: Xác nhận & Thanh toán
  const [ngayChon, setNgayChon] = React.useState(() => new Date().toISOString().split("T")[0]);
  const [oDangChon, setODangChon] = React.useState([]);
  const [dsBookingDaDat, setDsBookingDaDat] = React.useState([]);

  // Dữ liệu bước 2 & Modal nhập mã ưu đãi
  const [maUuDai, setMaUuDai] = React.useState(() =>
    uuDaiTuKhamPha ? uuDaiTuKhamPha.badgeSale || uuDaiTuKhamPha.hanApDung || "ƯU ĐÃI SÂN" : ""
  );
  const [giamGia, setGiamGia] = React.useState(0);
  const [moKhungUuDai, setMoKhungUuDai] = React.useState(false);
  const [inputMaUuDai, setInputMaUuDai] = React.useState("");
  const [thongBaoUuDai, setThongBaoUuDai] = React.useState(null);

  const [tenKhach, setTenKhach] = React.useState(nguoiDung?.fullName || "");
  const [sdtKhach, setSdtKhach] = React.useState(nguoiDung?.phoneNumber || "");
  const [ghiChu, setGhiChu] = React.useState(() =>
    uuDaiTuKhamPha
      ? `Áp dụng ưu đãi: ${uuDaiTuKhamPha.tenSan || ""} (${uuDaiTuKhamPha.khungGio || ""})`
      : ""
  );
  const [anhHssv, setAnhHssv] = React.useState(null);
  const [dangLuu, setDangLuu] = React.useState(false);

  // Danh sách mã ưu đãi có sẵn (nhập tay trong modal)
  const DANH_SACH_MA_UU_DAI = React.useMemo(
    () => ({
      SMASH20: { loai: "tien", giaTri: 20000, moTa: "Giảm 20.000đ hóa đơn đặt sân" },
      HSSV: { loai: "tien", giaTri: 15000, moTa: "Ưu đãi HSSV giảm 15.000đ" },
      GIAM10: { loai: "phanTram", giaTri: 10, moTa: "Giảm 10% tổng tiền sân" },
      SILVER5: { loai: "phanTram", giaTri: 5, moTa: "Hội viên Bạc giảm 5%" },
    }),
    []
  );

  // Tải danh sách đơn đặt sân từ Backend để tô đỏ các khung giờ đã đặt
  React.useEffect(() => {
    let isMounted = true;
    fetch("http://localhost:8080/api/bookings")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setDsBookingDaDat(data);
        }
      })
      .catch(() => {
        if (isMounted) setDsBookingDaDat([]);
      });
    return () => {
      isMounted = false;
    };
  }, [ngayChon, buoc]);

  // Danh sách 21 ngày liên tiếp tính từ hôm nay
  const dsNgay = React.useMemo(() => {
    const arr = [];
    const tenThu = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    const base = new Date();
    for (let i = 0; i < 21; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const iso = d.toISOString().split("T")[0];
      const dd = String(d.getDate()).padStart(2, "0");
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      arr.push({
        iso,
        thu: i === 0 ? "Hôm nay" : tenThu[d.getDay()],
        ngayThang: `${dd}/${mm}`,
        laCuoiTuan: d.getDay() === 0 || d.getDay() === 6,
      });
    }
    return arr;
  }, []);

  // Đơn giá mỗi slot 30 phút nếu đi từ ưu đãi Khám phá
  const giaSlotUuDai30p = React.useMemo(() => {
    if (!uuDaiTuKhamPha || !Number(uuDaiTuKhamPha.giaGiam) || Number(uuDaiTuKhamPha.giaGiam) <= 0) {
      return null;
    }
    return Math.round(Number(uuDaiTuKhamPha.giaGiam) / 2);
  }, [uuDaiTuKhamPha]);

  // Danh sách khung giờ mỗi 30 phút từ 05:00 đến 22:00 (34 slot)
  const dsKhungGio = React.useMemo(() => {
    const slots = [];
    for (let h = 5; h < 22; h++) {
      const hh = String(h).padStart(2, "0");
      const hhNext = String(h + 1).padStart(2, "0");
      const gia30pMacDinh = h >= 17 ? 50000 : h >= 11 ? 40000 : 35000;
      const gia30p = giaSlotUuDai30p || gia30pMacDinh;
      slots.push({ index: slots.length, start: `${hh}:00`, end: `${hh}:30`, price: gia30p });
      slots.push({ index: slots.length, start: `${hh}:30`, end: `${hhNext}:00`, price: gia30p });
    }
    return slots;
  }, [giaSlotUuDai30p]);

  // Danh sách sân thuộc cơ sở đang chọn
  const dsSan = coSo?.courts?.length
    ? coSo.courts
    : [
        { courtId: 1, courtName: "Sân 1" },
        { courtId: 2, courtName: "Sân 2" },
        { courtId: 3, courtName: "Sân 3" },
        { courtId: 4, courtName: "Sân 4" },
      ];

  const doiSangPhut = (timeStr) => {
    if (!timeStr) return -1;
    const [h, m] = String(timeStr).split(":").map(Number);
    return h * 60 + (m || 0);
  };

  // Kiểm tra trạng thái ô (trống / đã đặt / khóa) dựa trên dữ liệu booking thật
  const layTrangThaiO = (san, slot) => {
    if (san.status === "MAINTENANCE" || san.courtName === "Sân 3") return "locked";

    const slotStartMin = doiSangPhut(slot.start);
    const slotEndMin = doiSangPhut(slot.end);

    const daCoNguoiDat = dsBookingDaDat.some((b) => {
      const status = String(b.status || "").toUpperCase();
      if (status === "CANCELLED" || status === "DA_HUY") return false;

      const cungNgay = String(b.bookingDate || "").startsWith(ngayChon);
      const bCourtId = Number(b.courtId || b.court?.courtId || 0);
      const cungSan =
        bCourtId === Number(san.courtId) ||
        (b.courtName && b.courtName === san.courtName);

      if (!cungNgay || !cungSan) return false;

      const bStartMin = doiSangPhut(b.startTime);
      const bEndMin = doiSangPhut(b.endTime);
      return slotStartMin < bEndMin && slotEndMin > bStartMin;
    });

    if (daCoNguoiDat) return "booked";
    return "available";
  };

  // Tích / bỏ tích ô khung giờ
  const toggleO = (san, slot) => {
    const trangThai = layTrangThaiO(san, slot);
    if (trangThai !== "available") return;

    setODangChon((prev) => {
      const tonTai = prev.some(
        (item) => item.courtId === san.courtId && item.slotIndex === slot.index
      );
      if (tonTai) {
        return prev.filter(
          (item) => !(item.courtId === san.courtId && item.slotIndex === slot.index)
        );
      }
      return [
        ...prev,
        {
          courtId: san.courtId,
          courtName: san.courtName,
          slotIndex: slot.index,
          start: slot.start,
          end: slot.end,
          price: slot.price,
        },
      ];
    });
  };

  // Gom các ô liên tiếp theo từng sân để hiển thị gọn (VD: Sân 1: 10:30 - 12:30)
  const danhSachDaGom = React.useMemo(() => {
    const theoSan = {};
    oDangChon.forEach((o) => {
      if (!theoSan[o.courtId]) theoSan[o.courtId] = [];
      theoSan[o.courtId].push(o);
    });

    const ketQua = [];
    Object.values(theoSan).forEach((list) => {
      list.sort((a, b) => a.slotIndex - b.slotIndex);
      let nhom = null;
      list.forEach((item) => {
        if (!nhom) {
          nhom = { ...item, soSlot: 1 };
        } else if (item.slotIndex === nhom.slotIndex + nhom.soSlot) {
          nhom.end = item.end;
          nhom.price += item.price;
          nhom.soSlot += 1;
        } else {
          ketQua.push(nhom);
          nhom = { ...item, soSlot: 1 };
        }
      });
      if (nhom) ketQua.push(nhom);
    });
    return ketQua;
  }, [oDangChon]);

  const tongSoSlot = oDangChon.length;
  const tongGioHienThi = `${Math.floor(tongSoSlot / 2)}h${tongSoSlot % 2 === 1 ? "30" : "00"}`;
  const tongTienGoc = oDangChon.reduce((sum, o) => sum + o.price, 0);
  const soTienThanhToan = Math.max(0, tongTienGoc - giamGia);

  const dinhDangNgayVN = (iso) => {
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  // Mở modal nhập/xem ưu đãi (không dùng alert/prompt)
  const apDungUuDai = () => {
    setInputMaUuDai(uuDaiTuKhamPha ? "" : maUuDai);
    if (!uuDaiTuKhamPha && !maUuDai) {
      setThongBaoUuDai({
        loai: "info",
        noiDung: "Hiện chưa có mã ưu đãi nào được áp dụng. Bạn có thể nhập mã bên dưới.",
      });
    } else {
      setThongBaoUuDai(null);
    }
    setMoKhungUuDai(true);
  };

  const xacNhanNhapMaUuDai = () => {
    const up = String(inputMaUuDai || "").trim().toUpperCase();

    if (!up) {
      setMaUuDai("");
      setGiamGia(0);
      setThongBaoUuDai({
        loai: "info",
        noiDung: "Hiện không có mã ưu đãi nào được áp dụng cho lịch đặt này.",
      });
      return;
    }

    const cfg = DANH_SACH_MA_UU_DAI[up];
    if (!cfg) {
      setThongBaoUuDai({
        loai: "error",
        noiDung: `Mã "${up}" không tồn tại hoặc không có ưu đãi khả dụng!`,
      });
      return;
    }

    const soTienGiam =
      cfg.loai === "phanTram"
        ? Math.round((tongTienGoc * cfg.giaTri) / 100)
        : Math.min(tongTienGoc, cfg.giaTri);

    setInputMaUuDai(up);
    setMaUuDai(up);
    setGiamGia(soTienGiam);
    setThongBaoUuDai({
      loai: "success",
      noiDung: `Đã áp dụng mã ${up}: ${cfg.moTa} (-${soTienGiam.toLocaleString()} đ).`,
    });
  };

  const huyMaUuDai = () => {
    setInputMaUuDai("");
    setMaUuDai("");
    setGiamGia(0);
    setThongBaoUuDai({
      loai: "info",
      noiDung: "Đã gỡ mã ưu đãi. Hiện không có mã ưu đãi nào được áp dụng.",
    });
  };

  const xoaUuDaiDaChon = () => {
    window.__UU_DAI_DAT_LICH__ = null;
    try {
      sessionStorage.removeItem("UU_DAI_DAT_LICH");
    } catch {}
  };

  const xuLyQuayLai = () => {
    if (buoc === 2) {
      setBuoc(1);
      return;
    }
    xoaUuDaiDaChon();
    if (typeof quayLai === "function") {
      quayLai();
    } else if (typeof chuyenTrang === "function") {
      chuyenTrang("khampha");
    }
  };

  // Gửi đơn đặt sân về Spring Boot -> lưu vào bảng Bookings SQL Server
  const xacNhanVaThanhToan = async () => {
    if (!tenKhach.trim() || !sdtKhach.trim()) {
      alert("Vui lòng nhập đầy đủ Tên và Số điện thoại!");
      return;
    }

    const tenClbHienThi = uuDaiTuKhamPha?.clb || coSo?.branchName || "SMASHZONE ĐÀ NẴNG";
    const branchIdGui = Number(uuDaiTuKhamPha?.branchId || coSo?.branchId || 1);

    try {
      setDangLuu(true);
      for (const item of danhSachDaGom) {
        await fetch("http://localhost:8080/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: nguoiDung?.userId || 1,
            branchId: branchIdGui,
            courtId: item.courtId,
            bookingDate: ngayChon,
            startTime: item.start,
            endTime: item.end,
            totalPrice: item.price,
            finalPrice: Math.max(0, item.price - Math.round(giamGia / danhSachDaGom.length)),
            paymentStatus: "PAID",
            note: maUuDai && !uuDaiTuKhamPha ? `${ghiChu} [Mã: ${maUuDai}]`.trim() : ghiChu,
          }),
        });
      }

      xoaUuDaiDaChon();
      alert(
        `Đặt sân thành công tại ${tenClbHienThi}!\nNgày: ${dinhDangNgayVN(ngayChon)}\nTổng thanh toán: ${soTienThanhToan.toLocaleString()} đ`
      );
      if (typeof hoanTatDatSan === "function") {
        hoanTatDatSan();
      } else if (typeof chuyenTrang === "function") {
        chuyenTrang("trangchu");
      }
    } catch {
      alert("Không thể kết nối tới Backend để lưu đơn đặt sân!");
    } finally {
      setDangLuu(false);
    }
  };

  const tenClb = uuDaiTuKhamPha?.clb || coSo?.branchName || "SMASHZONE ĐÀ NẴNG";
  const diaChiClb =
    uuDaiTuKhamPha?.diaChi || coSo?.address || "123 Nguyễn Văn Linh, Hải Châu, Đà Nẵng";

  return (
    <div className="dl-tq-page">
      {/* Header xanh đậm trên cùng */}
      <div className="dl-tq-topbar">
        <button type="button" className="ct-btn-icon" onClick={xuLyQuayLai}>
          ‹
        </button>
        <h3>ĐẶT LỊCH THEO SÂN - TRỰC QUAN</h3>
        <div style={{ width: 24 }}></div>
      </div>

      {/* ================= BƯỚC 1: LƯỚI CHỌN NGÀY & KHUNG GIỜ ================= */}
      {buoc === 1 && (
        <>
          <div className="dl-tq-green-panel">
            <div className="dl-tq-month-row">
              <b>Tháng 11 - 12, 2026 ⌄</b>
              <div className="dl-tq-arrows">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("dl-date-strip")
                      ?.scrollBy({ left: -260, behavior: "smooth" })
                  }
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("dl-date-strip")
                      ?.scrollBy({ left: 260, behavior: "smooth" })
                  }
                >
                  ›
                </button>
              </div>
            </div>

            {/* Dải chọn ngày */}
            <div id="dl-date-strip" className="dl-date-strip">
              {dsNgay.map((d) => {
                const active = d.iso === ngayChon;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    className={"dl-date-pill" + (active ? " active" : "")}
                    onClick={() => {
                      setNgayChon(d.iso);
                      setODangChon([]);
                    }}
                  >
                    <small style={{ color: !active && d.laCuoiTuan ? "#facc15" : undefined }}>
                      {d.thu}
                    </small>
                    <b>{d.ngayThang}</b>
                  </button>
                );
              })}
            </div>

            {/* Chú thích màu sắc */}
            <div className="dl-legend-row">
              <span>
                <i className="box-legend white"></i> Trống
              </span>
              <span>
                <i className="box-legend green"></i> Đang chọn
              </span>
              <span>
                <i className="box-legend red"></i> Đã đặt
              </span>
              <span>
                <i className="box-legend gray"></i> Khoá / Bảo trì
              </span>
              <span
                className="dl-price-link"
                onClick={() =>
                  alert(
                    uuDaiTuKhamPha && giaSlotUuDai30p
                      ? `Đang áp dụng ưu đãi (${uuDaiTuKhamPha.badgeSale}): ${(giaSlotUuDai30p * 2).toLocaleString()}đ/giờ (${uuDaiTuKhamPha.tenSan} • ${uuDaiTuKhamPha.khungGio})`
                      : "Giờ thường: 70k - 80k/h | Giờ vàng (17h-22h): 100k/h"
                  )
                }
              >
                Xem sân & bảng giá
              </span>
            </div>
          </div>

          <div className="dl-notice-bar">
            {uuDaiTuKhamPha ? (
              <>
                <b style={{ color: "#15803d" }}>Ưu đãi đang chọn:</b>{" "}
                <b>{uuDaiTuKhamPha.clb}</b> — {uuDaiTuKhamPha.tenSan} ({uuDaiTuKhamPha.khungGio}) •{" "}
                <b style={{ color: "#ea580c" }}>
                  {Number(uuDaiTuKhamPha.giaGiam || 0).toLocaleString()}đ/giờ
                </b>
              </>
            ) : (
              <>
                <b style={{ color: "#ea580c" }}>Lưu ý:</b> Nếu bạn cần đặt lịch cố định vui lòng
                liên hệ: <b>{coSo?.hotline || "0905123456"}</b> để được hỗ trợ.
              </>
            )}
          </div>

          {/* Bảng lưới khung giờ trực quan */}
          <div className="dl-grid-wrapper">
            <table className="dl-time-table">
              <thead>
                <tr>
                  <th className="sticky-col">Sân</th>
                  {dsKhungGio.map((slot) => (
                    <th key={slot.index}>
                      <span>{slot.start}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dsSan.map((san) => {
                  const laSanMacDinh = sanMacDinh && san.courtId === sanMacDinh.courtId;
                  return (
                    <tr key={san.courtId}>
                      <td className={"sticky-col" + (laSanMacDinh ? " highlight-court" : "")}>
                        <b>{san.courtName}</b>
                      </td>
                      {dsKhungGio.map((slot) => {
                        const status = layTrangThaiO(san, slot);
                        const daTich = oDangChon.some(
                          (o) => o.courtId === san.courtId && o.slotIndex === slot.index
                        );
                        return (
                          <td
                            key={slot.index}
                            className={`dl-cell ${status} ${daTich ? "selected" : ""}`}
                            title={`${san.courtName}: ${slot.start} - ${slot.end} (${slot.price.toLocaleString()}đ)`}
                            onClick={() => toggleO(san, slot)}
                          >
                            {daTich ? "✓" : ""}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Thanh nút TIẾP THEO màu vàng cố định dưới đáy */}
          <div className="dl-bottom-bar">
            {tongSoSlot > 0 && (
              <div className="dl-selected-summary">
                <span>
                  Đã chọn: <b>{tongSoSlot} ô ({tongGioHienThi})</b>
                  {danhSachDaGom[0] && (
                    <small style={{ marginLeft: 6, opacity: 0.9 }}>
                      ({danhSachDaGom[0].start} - {danhSachDaGom[0].end})
                    </small>
                  )}
                </span>
                <b>{tongTienGoc.toLocaleString()} đ</b>
              </div>
            )}
            <button
              type="button"
              className="btn-dl-yellow"
              disabled={tongSoSlot === 0}
              onClick={() => setBuoc(2)}
            >
              {tongSoSlot === 0 ? "VUI LÒNG CHỌN KHUNG GIỜ TRỐNG" : "TIẾP THEO"}
            </button>
          </div>
        </>
      )}

      {/* ================= BƯỚC 2: KHUNG XÁC NHẬN & THANH TOÁN ================= */}
      {buoc === 2 && (
        <div className="dl-step2-wrap">
          {/* 1. Thông tin sân */}
          <div className="dl-dark-card">
            <h4 className="dl-card-title">🗺️ Thông tin sân</h4>
            <p>
              Tên CLB: <b>{tenClb}</b>
            </p>
            <p>
              Địa chỉ: <b>{diaChiClb}</b>
            </p>
          </div>

          {/* 2. Thông tin lịch đặt */}
          <div className="dl-dark-card">
            <h4 className="dl-card-title">🎫 Thông tin lịch đặt</h4>
            <p>
              Ngày: <b>{dinhDangNgayVN(ngayChon)}</b>
            </p>
            {danhSachDaGom.map((item, idx) => (
              <p key={idx}>
                - {item.courtName}:{" "}
                <b>
                  {item.start} - {item.end}
                </b>{" "}
                |{" "}
                <span style={{ color: "#bef264", textDecoration: "underline" }}>
                  {item.price.toLocaleString()} đ
                </span>
              </p>
            ))}
            <p>
              Đối tượng: <b>Sân đánh</b>
            </p>
            <p>
              Tổng giờ: <b>{tongGioHienThi}</b>
            </p>
            <p>
              Tổng tiền:{" "}
              <b style={{ textDecoration: "underline" }}>
                {tongTienGoc.toLocaleString()} đ
              </b>
            </p>
          </div>

          {/* 3. Ưu đãi & Số tiền cần thanh toán */}
          <div className="dl-dark-card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="dl-promo-row" onClick={apDungUuDai}>
              <span>Ưu đãi</span>
              <span style={{ textDecoration: "underline", fontWeight: 600 }}>
                {maUuDai
                  ? giamGia > 0
                    ? `${maUuDai} (-${giamGia.toLocaleString()}đ) ›`
                    : `${maUuDai} (Đã áp dụng) ›`
                  : "Chọn ưu đãi áp dụng ›"}
              </span>
            </div>
            <div
              className="dl-promo-row"
              style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}
            >
              <span>Số tiền cần thanh toán</span>
              <b style={{ fontSize: 16, textDecoration: "underline" }}>
                {soTienThanhToan.toLocaleString()} đ
              </b>
            </div>
          </div>

          {/* 4. Form Tên, SĐT, Ghi chú, Thẻ HSSV */}
          <div className="dl-form-group">
            <label>TÊN CỦA BẠN</label>
            <div className="dl-white-input">
              <input
                type="text"
                value={tenKhach}
                onChange={(e) => setTenKhach(e.target.value)}
              />
              {tenKhach && (
                <button type="button" onClick={() => setTenKhach("")}>
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="dl-form-group">
            <label>SỐ ĐIỆN THOẠI</label>
            <div className="dl-white-input">
              <span className="dl-phone-prefix">🇻🇳 + 84</span>
              <input
                type="text"
                value={sdtKhach}
                onChange={(e) => setSdtKhach(e.target.value)}
              />
              {sdtKhach && (
                <button type="button" onClick={() => setSdtKhach("")}>
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="dl-form-group">
            <label>GHI CHÚ CHO CHỦ SÂN</label>
            <div className="dl-white-input">
              <input
                type="text"
                placeholder="Nhập ghi chú"
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
              />
            </div>
          </div>

          <div className="dl-form-group">
            <label>THẺ HSSV</label>
            <label className="dl-upload-box">
              <input
                type="file"
                accept="image/png, image/jpeg"
                style={{ display: "none" }}
                onChange={(e) => setAnhHssv(e.target.files?.[0]?.name || null)}
              />
              <span style={{ fontSize: 28 }}>🖼️</span>
              <b>{anhHssv ? `Đã chọn: ${anhHssv}` : "Tải ảnh xác minh HSSV"}</b>
              <small>PNG, JPG (tối đa 5MB)</small>
            </label>
          </div>

          {/* Nút XÁC NHẬN & THANH TOÁN cố định dưới đáy */}
          <div
            className="dl-bottom-bar"
            style={{ background: "#066a30", borderTop: "none" }}
          >
            <button
              type="button"
              className="btn-dl-yellow"
              disabled={dangLuu}
              onClick={xacNhanVaThanhToan}
            >
              {dangLuu ? "ĐANG LƯU ĐƠN ĐẶT SÂN..." : "XÁC NHẬN & THANH TOÁN"}
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL NHẬP / XEM MÃ ƯU ĐÃI TRONG APP ================= */}
      {moKhungUuDai && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
          onClick={() => setMoKhungUuDai(false)}
        >
          <div
            style={{
              background: "#fff",
              color: "#111827",
              borderRadius: 16,
              padding: 20,
              width: "100%",
              maxWidth: 420,
              boxShadow: "0 14px 36px rgba(0,0,0,0.28)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <h4 style={{ margin: 0, fontSize: 16, color: "#0b7a38" }}>
                🎁 Ưu đãi đặt sân
              </h4>
              <button
                type="button"
                onClick={() => setMoKhungUuDai(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 18,
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                ✕
              </button>
            </div>

            {uuDaiTuKhamPha ? (
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: 12,
                  padding: 12,
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  color: "#14532d",
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  {uuDaiTuKhamPha.badgeSale || "Ưu đãi sân đang áp dụng"}
                </div>
                <div>
                  • Sân áp dụng: <b>{uuDaiTuKhamPha.tenSan || "Tất cả sân"}</b>
                </div>
                <div>
                  • Khung giờ: <b>{uuDaiTuKhamPha.khungGio || "Theo khung giờ cơ sở"}</b>
                </div>
                <div>
                  • Đơn giá ưu đãi:{" "}
                  <b>{Number(uuDaiTuKhamPha.giaGiam || 0).toLocaleString()} đ/giờ</b>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                  <input
                    type="text"
                    placeholder="Nhập mã ưu đãi"
                    value={inputMaUuDai}
                    onChange={(e) => {
                      setInputMaUuDai(e.target.value.toUpperCase());
                      if (thongBaoUuDai) setThongBaoUuDai(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        xacNhanNhapMaUuDai();
                      }
                    }}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      borderRadius: 10,
                      border: "1px solid #d1d5db",
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  />
                  <button
                    type="button"
                    onClick={xacNhanNhapMaUuDai}
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "none",
                      background: "#0b7a38",
                      color: "#fff",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Áp dụng
                  </button>
                </div>

                {thongBaoUuDai && (
                  <div
                    style={{
                      padding: "9px 12px",
                      borderRadius: 10,
                      fontSize: 13,
                      marginBottom: 12,
                      background:
                        thongBaoUuDai.loai === "error"
                          ? "#fef2f2"
                          : thongBaoUuDai.loai === "success"
                          ? "#f0fdf4"
                          : "#f8fafc",
                      color:
                        thongBaoUuDai.loai === "error"
                          ? "#b91c1c"
                          : thongBaoUuDai.loai === "success"
                          ? "#15803d"
                          : "#475569",
                      border: `1px solid ${
                        thongBaoUuDai.loai === "error"
                          ? "#fecaca"
                          : thongBaoUuDai.loai === "success"
                          ? "#bbf7d0"
                          : "#e2e8f0"
                      }`,
                    }}
                  >
                    {thongBaoUuDai.noiDung}
                  </div>
                )}

                {maUuDai && (
                  <button
                    type="button"
                    onClick={huyMaUuDai}
                    style={{
                      marginTop: 4,
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: 10,
                      border: "1px solid #fecaca",
                      background: "#fef2f2",
                      color: "#b91c1c",
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Gỡ mã ưu đãi đang áp dụng
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => setMoKhungUuDai(false)}
              style={{
                marginTop: 12,
                width: "100%",
                padding: "10px 14px",
                borderRadius: 10,
                border: "none",
                background: "#eab308",
                color: "#111827",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Xong
            </button>
          </div>
        </div>
      )}
    </div>
  );
}