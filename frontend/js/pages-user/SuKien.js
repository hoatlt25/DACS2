function SuKien({ daDangNhap, nguoiDung, chuyenTrang }) {
  const [veDangChon, setVeDangChon] = React.useState({});
  const [suKienThanhToan, setSuKienThanhToan] = React.useState(null);
  const [suKienXemChiTiet, setSuKienXemChiTiet] = React.useState(null);
  const [dangXuLy, setDangXuLy] = React.useState(false);
  const [dangTai, setDangTai] = React.useState(true);
  const [dsSuKien, setDsSuKien] = React.useState([]);

  // Nhãn thông báo nổi & modal yêu cầu đăng nhập
  const [nhanThongBao, setNhanThongBao] = React.useState(null);
  const [hienYeuCauDangNhap, setHienYeuCauDangNhap] = React.useState(false);

  React.useEffect(() => {
    if (!nhanThongBao) return;
    const timer = setTimeout(() => setNhanThongBao(null), 3500);
    return () => clearTimeout(timer);
  }, [nhanThongBao]);

  // Tô xanh và in đậm các từ dính liền sau dấu #
  const renderHashtagText = (text) => {
    const chuoi = String(text || "Sự kiện từ cơ sở #sukiensocial");
    const parts = chuoi.split(/(#[\p{L}\p{N}_]+)/gu);
    return parts.map((part, idx) => {
      if (part.startsWith("#") && part.length > 1) {
        return (
          <span key={idx} style={{ color: "#0b7a38", fontWeight: 700 }}>
            {part}
          </span>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const tachGiaVe = (raw) => {
    if (!raw) return 50000;
    const digits = String(raw).replace(/\D/g, "");
    const num = Number(digits);
    return num > 0 ? num : 50000;
  };

  const tachThoiGian = (eventDate) => {
    if (!eventDate) {
      return { gioBatDau: "18:00", gioKetThuc: "21:00", ngay: "Sắp diễn ra" };
    }
    const timeMatch = String(eventDate).match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
    const dateMatch = String(eventDate).match(/(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/);
    return {
      gioBatDau: timeMatch ? timeMatch[1] : "18:00",
      gioKetThuc: timeMatch ? timeMatch[2] : "21:00",
      ngay: dateMatch ? dateMatch[1] : String(eventDate),
    };
  };

  const tachMetaSuKien = (rawDesc) => {
    if (!rawDesc) {
      return {
        san: "Sân tiêu chuẩn cơ sở",
        toiDa: 20,
        hashtagLine: "Sự kiện từ cơ sở #sukiensocial",
        ghiChu: "",
      };
    }
    try {
      const parsed = JSON.parse(rawDesc);
      if (parsed && typeof parsed === "object") {
        return {
          san: parsed.san || "Sân tiêu chuẩn cơ sở",
          toiDa: Math.max(1, Number(parsed.toiDa) || 20),
          hashtagLine: parsed.hashtagLine || "Sự kiện từ cơ sở #sukiensocial",
          ghiChu: parsed.ghiChu || "",
        };
      }
    } catch {}
    return {
      san: "Sân tiêu chuẩn cơ sở",
      toiDa: 20,
      hashtagLine: "Sự kiện từ cơ sở #sukiensocial",
      ghiChu: String(rawDesc),
    };
  };

  React.useEffect(() => {
    let huy = false;

    const taiSuKienTuDB = async () => {
      try {
        setDangTai(true);
        const [resContents, resBranches] = await Promise.all([
          fetch("http://localhost:8080/api/contents"),
          fetch("http://localhost:8080/api/branches"),
        ]);

        if (!resContents.ok || huy) return;
        const allContents = await resContents.json();
        const branches = resBranches.ok ? await resBranches.json() : [];

        const mapCoSo = new Map(
          (Array.isArray(branches) ? branches : []).map((b) => [Number(b.branchId), b])
        );

        const suKienTuDB = (Array.isArray(allContents) ? allContents : [])
          .filter((item) => item && item.category === "SU_KIEN")
          .sort((a, b) => Number(b.itemId || 0) - Number(a.itemId || 0))
          .map((item) => {
            const coSo = mapCoSo.get(Number(item.branchId));
            const thoiGian = tachThoiGian(item.eventDate);
            const meta = tachMetaSuKien(item.description);
            const rawCode = String(item.promoCode || "").trim();
            const maChuan = rawCode
              ? rawCode.startsWith("#")
                ? rawCode
                : `#${rawCode}`
              : `#EV${item.itemId}`;

            return {
              id: item.itemId,
              itemId: item.itemId,
              clb: coSo?.branchName || `SmashZone Cơ sở #${item.branchId || 1}`,
              diaChi: coSo?.address || "Đà Nẵng",
              maVe: maChuan,
              tenSuKien: item.title || "Sự kiện SmashZone",
              gioBatDau: thoiGian.gioBatDau,
              gioKetThuc: thoiGian.gioKetThuc,
              ngay: thoiGian.ngay,
              trinhDo: item.subtitle || "Mọi trình độ",
              san: meta.san,
              hashtagLine: meta.hashtagLine,
              ghiChu: meta.ghiChu,
              giaVe: tachGiaVe(item.priceOrDiscount),
              giaHienThi: item.priceOrDiscount || null,
              imageUrl: item.imageUrl || null,
              daThamGia: 0,
              toiDa: meta.toiDa,
            };
          });

        if (!huy) {
          setDsSuKien(suKienTuDB);
        }
      } catch {
        if (!huy) setDsSuKien([]);
      } finally {
        if (!huy) setDangTai(false);
      }
    };

    taiSuKienTuDB();
    return () => {
      huy = true;
    };
  }, []);

  const batDauDatCho = (sk) => {
    if (!daDangNhap) {
      setHienYeuCauDangNhap(true);
      return;
    }
    const conTrong = sk.toiDa - sk.daThamGia;
    if (conTrong <= 0) {
      setNhanThongBao({
        loai: "error",
        noiDung: "Sự kiện đã đủ số lượng người tham gia!",
      });
      return;
    }
    setVeDangChon((prev) => ({ ...prev, [sk.id]: 1 }));
  };

  const doiSoVe = (sk, delta) => {
    setVeDangChon((prev) => {
      const hienTai = prev[sk.id] || 1;
      const moi = hienTai + delta;
      if (moi <= 0) {
        const banSao = { ...prev };
        delete banSao[sk.id];
        return banSao;
      }
      const conTrong = sk.toiDa - sk.daThamGia;
      if (moi > conTrong) {
        setNhanThongBao({
          loai: "error",
          noiDung: `Sự kiện chỉ còn ${conTrong} chỗ trống!`,
        });
        return prev;
      }
      return { ...prev, [sk.id]: moi };
    });
  };

  const xacNhanMuaVe = () => {
    if (!suKienThanhToan) return;
    setDangXuLy(true);

    setDsSuKien((prev) =>
      prev.map((item) =>
        item.id === suKienThanhToan.id
          ? { ...item, daThamGia: item.daThamGia + suKienThanhToan.soVe }
          : item
      )
    );

    setVeDangChon((prev) => {
      const banSao = { ...prev };
      delete banSao[suKienThanhToan.id];
      return banSao;
    });

    setNhanThongBao({
      loai: "success",
      noiDung: `Đặt thành công ${suKienThanhToan.soVe} vé "${suKienThanhToan.tenSuKien}" (${suKienThanhToan.tongTien.toLocaleString()} đ)!`,
    });
    setSuKienThanhToan(null);
    setDangXuLy(false);
  };

  if (suKienXemChiTiet) {
    return (
      <ChiTietSuKien
        suKien={suKienXemChiTiet}
        nguoiDung={nguoiDung}
        quayLai={() => setSuKienXemChiTiet(null)}
        hoanTatDatVe={(idSuKien, soVeDat, tongTien) => {
          setDsSuKien((prev) =>
            prev.map((item) =>
              item.id === idSuKien
                ? { ...item, daThamGia: item.daThamGia + soVeDat }
                : item
            )
          );
          setNhanThongBao({
            loai: "success",
            noiDung: `Đặt thành công ${soVeDat} vé "${suKienXemChiTiet.tenSuKien}" (${tongTien.toLocaleString()} đ)!`,
          });
          setSuKienXemChiTiet(null);
        }}
      />
    );
  }

  if (dangTai) {
    return (
      <p style={{ textAlign: "center", padding: "24px 0", color: "#6b7280" }}>
        Đang tải sự kiện từ cơ sở...
      </p>
    );
  }

  if (dsSuKien.length === 0) {
    return (
      <p style={{ textAlign: "center", padding: "24px 0", color: "#6b7280" }}>
        Hiện chưa có sự kiện nào được đăng từ các cơ sở.
      </p>
    );
  }

  return (
    <>
      {/* NHÃN THÔNG BÁO NỔI */}
      {nhanThongBao && (
        <div
          style={{
            position: "fixed",
            top: 18,
            right: 18,
            zIndex: 11000,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 16px",
            borderRadius: 12,
            background: nhanThongBao.loai === "error" ? "#fef2f2" : "#ecfdf5",
            border:
              nhanThongBao.loai === "error"
                ? "1.5px solid #ef4444"
                : "1.5px solid #16a34a",
            color: nhanThongBao.loai === "error" ? "#991b1b" : "#065f46",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.14)",
            maxWidth: 380,
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              background: nhanThongBao.loai === "error" ? "#ef4444" : "#16a34a",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {nhanThongBao.loai === "error" ? "!" : "✓"}
          </span>
          <span style={{ flex: 1, lineHeight: 1.4 }}>{nhanThongBao.noiDung}</span>
          <button
            type="button"
            onClick={() => setNhanThongBao(null)}
            style={{
              background: "none",
              border: "none",
              color: "inherit",
              fontSize: 15,
              cursor: "pointer",
              opacity: 0.7,
            }}
          >
            ✕
          </button>
        </div>
      )}

      <div className="kp-luoi-sukien">
        {dsSuKien.map((sk) => {
          const soVe = veDangChon[sk.id];

          return (
            <div key={sk.id} className="the-sukien" style={{ minWidth: 0 }}>
              {/* Header CLB */}
              <div className="sk-clb-head">
                <div className="sk-logo">🏸</div>
                <div style={{ overflow: "hidden", flex: 1 }}>
                  <b>{sk.clb}</b>
                  <small>📍 {sk.diaChi}</small>
                </div>
              </div>

              {/* Dòng giới thiệu & hashtag của Staff */}
              <p className="sk-hashtag">{renderHashtagText(sk.hashtagLine)}</p>

              {/* Khung vé màu xanh nhạt — ảnh co giãn linh hoạt theo khung thông báo */}
              <div className="sk-khung-ve" style={{ overflow: "hidden" }}>
                <div className="sk-badges">
                  <span className="badge-xeve">🎫 Sự kiện</span>
                  <span className="badge-ma">{sk.maVe}</span>
                </div>

                <div
                  className="sk-thong-tin-chinh"
                  style={{
                    display: "flex",
                    alignItems: "stretch",
                    justifyContent: "space-between",
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      flex: "1 1 58%",
                      minWidth: 0,
                    }}
                  >
                    <div className="sk-gio-cot" style={{ flexShrink: 0 }}>
                      <b>{sk.gioBatDau}</b>
                      <span>|</span>
                      <b>{sk.gioKetThuc}</b>
                      <small>📅 {sk.ngay}</small>
                    </div>

                    <div className="sk-chi-tiet-cot" style={{ flex: 1, minWidth: 0 }}>
                      <h4 style={{ wordBreak: "break-word" }}>{sk.tenSuKien}</h4>
                      <span className="badge-trinhdo">🏅 {sk.trinhDo}</span>
                      <p style={{ wordBreak: "break-word" }}>🏸 {sk.san}</p>
                      <div className="sk-gia">
                        {sk.giaHienThi ? (
                          sk.giaHienThi
                        ) : (
                          <>
                            {sk.giaVe.toLocaleString()} đ <span>/ vé</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {sk.imageUrl && (
  <div
    style={{
      width: 132,
      height: 92,
      flexShrink: 0,
      marginTop: -24,
      marginRight: -4,
      overflow: "hidden",
      borderRadius: "0 12px 12px 0",
      clipPath: "polygon(16% 0%, 100% 0%, 100% 100%, 0% 100%)",
      WebkitClipPath: "polygon(16% 0%, 100% 0%, 100% 100%, 0% 100%)",
      background: "#e5e7eb",
    }}
  >
    <img
      src={sk.imageUrl}
      alt={sk.tenSuKien}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        display: "block",
      }}
    />
  </div>
)}
                </div>

                {/* Số người đã tham gia */}
                <div className="sk-so-cho">
                  <span>
                    {sk.daThamGia}/{sk.toiDa} người tham gia
                  </span>
                </div>

                {/* Hàng nút điều khiển */}
                <div className="sk-hanh-dong">
                  <button
                    type="button"
                    className="btn-xem-chitiet"
                    onClick={() => {
                      if (!daDangNhap) {
                        setHienYeuCauDangNhap(true);
                        return;
                      }
                      setSuKienXemChiTiet(sk);
                    }}
                  >
                    👁 Xem chi tiết
                  </button>

                  {!soVe ? (
                    <button
                      type="button"
                      className="btn-dat-cho"
                      onClick={() => batDauDatCho(sk)}
                    >
                      + Đặt chỗ
                    </button>
                  ) : (
                    <div className="bo-chon-so-ve">
                      <button type="button" onClick={() => doiSoVe(sk, -1)}>−</button>
                      <b>{soVe}</b>
                      <button type="button" onClick={() => doiSoVe(sk, 1)}>+</button>
                    </div>
                  )}
                </div>

                {soVe && (
                  <div className="sk-khung-thanhtoan">
                    <div className="sk-tam-tinh">
                      {(sk.giaVe * soVe).toLocaleString()} đ <span>/ {soVe} vé</span>
                    </div>
                    <button
                      type="button"
                      className="btn-thanh-toan-ve"
                      onClick={() =>
                        setSuKienThanhToan({
                          ...sk,
                          soVe,
                          tongTien: sk.giaVe * soVe,
                        })
                      }
                    >
                      💳 Thanh toán
                    </button>
                  </div>
                )}
              </div>

              {/* Banner đáy thẻ */}
              <div className="hv-banner-day">
                <span className="banner-vot-trai">🏸</span>
                <span className="banner-chu">BADMINTON</span>
                <span className="banner-vot-phai">🏸</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL YÊU CẦU ĐĂNG NHẬP */}
      {hienYeuCauDangNhap && (
        <div
          onClick={() => setHienYeuCauDangNhap(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: "22px 24px",
              width: "100%",
              maxWidth: 360,
              textAlign: "center",
              boxShadow: "0 12px 32px rgba(0,0,0,0.2)",
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: "#dcfce7",
                color: "#0b7a38",
                fontSize: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 12px",
              }}
            >
              🏸
            </div>
            <h3 style={{ margin: "0 0 6px", fontSize: 17, color: "#111827" }}>
              Yêu cầu đăng nhập
            </h3>
            <p style={{ margin: "0 0 18px", fontSize: 14, color: "#4b5563" }}>
              Vui lòng đăng nhập để xem chi tiết & đặt chỗ sự kiện!
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => {
                  setHienYeuCauDangNhap(false);
                  chuyenTrang("dangnhap");
                }}
                style={{
                  flex: 1,
                  background: "#0b7a38",
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setHienYeuCauDangNhap(false);
                  chuyenTrang("dangki");
                }}
                style={{
                  flex: 1,
                  background: "#f3faf5",
                  color: "#0b7a38",
                  border: "1.5px solid #0b7a38",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Đăng ký
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL: XÁC NHẬN MUA VÉ NHANH */}
      {suKienThanhToan && (
        <div className="modal-nen-toi" onClick={() => setSuKienThanhToan(null)}>
          <div className="modal-xac-nhan-ve" onClick={(e) => e.stopPropagation()}>
            <div className="modal-ve-header">
              <h3>Xác nhận mua vé</h3>
              <button type="button" onClick={() => setSuKienThanhToan(null)}>✕</button>
            </div>

            <p className="modal-nhan">Thông tin của bạn</p>
            <div className="modal-hop-user">
              <div className="modal-avatar">🏸</div>
              <div>
                <b>{nguoiDung?.fullName || "Khách hàng"}</b>
                <small>📞 {nguoiDung?.phoneNumber || "Chưa có SĐT"}</small>
              </div>
            </div>

            <div className="modal-dong-chi-tiet">
              <span>📅 Sự kiện</span>
              <b>{suKienThanhToan.tenSuKien}</b>
            </div>

            <div className="modal-dong-chi-tiet">
              <span>🎫 Số vé</span>
              <b>{suKienThanhToan.soVe} vé</b>
            </div>

            <div className="modal-tong-tien">
              <span>Tổng tiền</span>
              <b>{suKienThanhToan.tongTien.toLocaleString()} đ</b>
            </div>

            <div className="modal-hang-nut">
              <button
                type="button"
                className="btn-huy-ve"
                onClick={() => setSuKienThanhToan(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="btn-xac-nhan-ve"
                disabled={dangXuLy}
                onClick={xacNhanMuaVe}
              >
                {dangXuLy ? "Đang xử lý..." : "Xác nhận thanh toán"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}