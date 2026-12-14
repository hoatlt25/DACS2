function GoiHoiVienKhamPha({
  daDangNhap,
  nguoiDung,
  chuyenTrang,
  userId,
  onDangKyXong,
}) {
  const [dsCoSo, setDsCoSo] = React.useState([]);
  const [dangTai, setDangTai] = React.useState(true);
  const [goiDangChon, setGoiDangChon] = React.useState(null);
  const [hienYeuCauDangNhap, setHienYeuCauDangNhap] = React.useState(false);

  // Xác định userId linh hoạt (dù gọi từ Khám phá hay Tài khoản)
  const idNguoiDung = nguoiDung?.userId || userId;
  const daLogin = Boolean(daDangNhap || idNguoiDung);

  // Lưu trạng thái kéo chuột để lướt ngang bằng chuột trái
  const dragRef = React.useRef({
    dangKeo: false,
    daDiChuyen: false,
    startX: 0,
    scrollLeft: 0,
    el: null,
  });

  const tachGiaSo = (raw) => {
    if (!raw) return 199000;
    const digits = String(raw).replace(/\D/g, "");
    const num = Number(digits);
    return num > 0 ? num : 199000;
  };

  const tachPhanTramGiam = (rawText) => {
    if (!rawText) return 10;
    const match = String(rawText).match(/(\d+)\s*%/);
    return match ? Number(match[1]) : 10;
  };

  React.useEffect(() => {
    let huy = false;

    const taiDuLieuHoiVien = async () => {
      try {
        setDangTai(true);
        const [resContents, resBranches] = await Promise.all([
          fetch("http://localhost:8080/api/contents"),
          fetch("http://localhost:8080/api/branches"),
        ]);

        if (!resContents.ok || huy) return;
        const allContents = await resContents.json();
        const branches = resBranches.ok ? await resBranches.json() : [];
        const mapCoSo = new Map(branches.map((b) => [Number(b.branchId), b]));

        // Lọc các gói hội viên do Staff/Admin tạo và nhóm theo từng cơ sở
        const goiTuDB = allContents
          .filter((item) => item.category === "GOI_HOI_VIEN")
          .sort((a, b) => Number(a.itemId || 0) - Number(b.itemId || 0))

        const nhomTheoCoSo = new Map();

        goiTuDB.forEach((item) => {
          const bId = Number(item.branchId || 1);
          const thongTinCoSo = mapCoSo.get(bId);

          if (!nhomTheoCoSo.has(bId)) {
            nhomTheoCoSo.set(bId, {
              id: `cs-${bId}`,
              branchId: bId,
              clb: thongTinCoSo?.branchName || `SmashZone Cơ sở #${bId}`,
              diaChi: thongTinCoSo?.address || "Đà Nẵng",
              moTa: "🔥 Ưu đãi gói hội viên mới",
              cacGoi: [],
            });
          }

          const giamPhanTram = tachPhanTramGiam(
            `${item.subtitle || ""} ${item.description || ""} ${item.priceOrDiscount || ""}`
          );

          nhomTheoCoSo.get(bId).cacGoi.push({
            id: item.itemId,
            loaiThe: item.subtitle || "Thẻ hội viên",
            tenGoi: item.title,
            moBan: item.eventDate || "Đang mở bán",
            gioApDung: "Không giới hạn",
            thoiHan: item.eventDate || "Theo gói đăng ký",
            mienPhi: `Giảm ${giamPhanTram}%`,
            loaiSan: "Cầu lông",
            gia: tachGiaSo(item.priceOrDiscount),
            giaHienThi: item.priceOrDiscount || null,
            moTaChiTiet: item.description || "",
            rankDb: item.title,
            discountDb: giamPhanTram,
          });
        });

        if (!huy) {
          setDsCoSo(Array.from(nhomTheoCoSo.values()));
        }
      } catch {
        if (!huy) setDsCoSo([]);
      } finally {
        if (!huy) setDangTai(false);
      }
    };

    taiDuLieuHoiVien();
    return () => {
      huy = true;
    };
  }, []);

  // Kéo chuột trái để lướt ngang
  const batDauKeoChuot = (e) => {
    const el = e.currentTarget;
    dragRef.current = {
      dangKeo: true,
      daDiChuyen: false,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      el,
    };
    el.style.scrollSnapType = "none";
    el.style.scrollBehavior = "auto";
  };

  const dangKeoChuot = (e) => {
    if (!dragRef.current.dangKeo || !dragRef.current.el) return;
    e.preventDefault();
    const el = dragRef.current.el;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - dragRef.current.startX) * 1.3;
    if (Math.abs(walk) > 5) {
      dragRef.current.daDiChuyen = true;
    }
    el.scrollLeft = dragRef.current.scrollLeft - walk;
  };

  const ketThucKeoChuot = () => {
    if (!dragRef.current.el) return;
    const el = dragRef.current.el;
    el.style.scrollSnapType = "x mandatory";
    el.style.scrollBehavior = "smooth";
    dragRef.current.dangKeo = false;
    setTimeout(() => {
      dragRef.current.daDiChuyen = false;
    }, 50);
  };

  const lanConLanChuot = (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.currentTarget.scrollLeft += e.deltaY;
    }
  };

  const moChiTietThe = (cs, goi) => {
    if (dragRef.current.daDiChuyen) return;
    if (!daLogin) {
      setHienYeuCauDangNhap(true);
      return;
    }
    setGoiDangChon({ coSo: cs, goi });
  };

  if (goiDangChon) {
    return (
      <ChiTietTheHoiVien
        goi={goiDangChon.goi}
        coSo={goiDangChon.coSo}
        nguoiDung={nguoiDung || { userId: idNguoiDung }}
        quayLai={() => setGoiDangChon(null)}
        hoanTatDangKy={(cardSaved) => {
          setGoiDangChon(null);
          if (onDangKyXong) {
            onDangKyXong(cardSaved);
          } else if (chuyenTrang) {
            chuyenTrang("taikhoan");
          }
        }}
      />
    );
  }

  if (dangTai) {
    return (
      <p style={{ textAlign: "center", padding: "24px 0", color: "#6b7280" }}>
        Đang tải gói hội viên từ cơ sở...
      </p>
    );
  }

  if (dsCoSo.length === 0) {
    return (
      <p style={{ textAlign: "center", padding: "24px 0", color: "#6b7280" }}>
        Hiện chưa có gói hội viên nào.
      </p>
    );
  }

  return (
    <>
      <div className="kp-luoi-sukien">
        {dsCoSo.map((cs) => (
          <div key={cs.id} className="the-sukien">
            {/* Header CLB */}
            <div className="sk-clb-head">
              <div className="sk-logo">🏸</div>
              <div style={{ overflow: "hidden", flex: 1 }}>
                <b>{cs.clb}</b>
                <small>📍 {cs.diaChi}</small>
              </div>
            </div>

            <p className="sk-hashtag">
              {cs.moTa} <br />
              <span style={{ color: "#0b7a38", fontWeight: 700 }}>#uudaigoihoivien</span>
            </p>

            {/* Danh sách thẻ hội viên: kéo chuột hoặc lăn chuột để lướt qua lại */}
            <div
              className="hv-carousel-scroll"
              onMouseDown={batDauKeoChuot}
              onMouseMove={dangKeoChuot}
              onMouseUp={ketThucKeoChuot}
              onMouseLeave={ketThucKeoChuot}
              onWheel={lanConLanChuot}
            >
              {cs.cacGoi.map((goi, idx) => (
                <div
                  key={goi.id}
                  className="hv-khung-the"
                  style={{ flex: cs.cacGoi.length > 1 ? "0 0 88%" : "1 0 100%" }}
                >
                  <div className="hv-ribbon">
                    <span className="hv-so-tron">{idx + 1}</span>
                    <span>Thẻ hội viên</span>
                  </div>

                  <div className="hv-noi-dung">
                    <div className="hv-sub-title">{goi.loaiThe}</div>
                    <h4>{goi.tenGoi}</h4>

                    <p className="hv-dong-meta">
                      📅 Áp dụng: <b>{goi.moBan}</b>
                    </p>
                    <p className="hv-dong-meta">
                      🕒 Giờ áp dụng: <b>{goi.gioApDung}</b>
                    </p>

                    <div className="hv-ba-thong-so">
                      <div className="hv-stat-item">
                        <span className="hv-stat-icon">🕒</span>
                        <div>
                          <small>Thời hạn</small>
                          <b>{goi.thoiHan}</b>
                        </div>
                      </div>
                      <div className="hv-stat-item">
                        <span className="hv-stat-icon">🎟</span>
                        <div>
                          <small>Ưu đãi</small>
                          <b>{goi.mienPhi}</b>
                        </div>
                      </div>
                      <div className="hv-stat-item">
                        <span className="hv-stat-icon">🏸</span>
                        <div>
                          <small>Loại sân</small>
                          <b>{goi.loaiSan}</b>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="hv-chan-the">
                    <span className="hv-gia">
                      {goi.giaHienThi || `${goi.gia.toLocaleString()} đ`}
                    </span>
                    <button
                      type="button"
                      className="btn-dang-ky-hv"
                      onClick={() => moChiTietThe(cs, goi)}
                    >
                      Đăng ký ›
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="hv-banner-day">
              <span className="banner-vot-trai">🏸</span>
              <span className="banner-chu">BADMINTON</span>
              <span className="banner-vot-phai">🏸</span>
            </div>
          </div>
        ))}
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
              👑
            </div>
            <h3 style={{ margin: "0 0 6px", fontSize: 17, color: "#111827" }}>
              Yêu cầu đăng nhập
            </h3>
            <p style={{ margin: "0 0 18px", fontSize: 14, color: "#4b5563" }}>
              Vui lòng đăng nhập để đăng ký gói hội viên!
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => {
                  setHienYeuCauDangNhap(false);
                  if (chuyenTrang) chuyenTrang("dangnhap");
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
                  if (chuyenTrang) chuyenTrang("dangki");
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
    </>
  );
}

// Dùng chung 1 component cho cả trang Tài khoản (<GoiHoiVien />) và Khám phá (<GoiHoiVienKhamPha />)
function GoiHoiVien(props) {
  return <GoiHoiVienKhamPha {...props} />;
}