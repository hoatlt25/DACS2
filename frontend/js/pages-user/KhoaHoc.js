function KhoaHoc() {
  const [dsKhoaHoc, setDsKhoaHoc] = React.useState([]);
  const [dangTai, setDangTai] = React.useState(true);
  const [hlvLienHe, setHlvLienHe] = React.useState(null);
  const [nhanThongBao, setNhanThongBao] = React.useState(null);

  React.useEffect(() => {
    if (!nhanThongBao) return;
    const timer = setTimeout(() => setNhanThongBao(null), 3000);
    return () => clearTimeout(timer);
  }, [nhanThongBao]);

  const tachThongTinKhoaHoc = (item, coSo) => {
    // 1. Tách giờ học & ngày học từ eventDate (VD: "18:30 - 20:00 • T2, T4, T6")
    const rawDate = String(item.eventDate || "").trim();
    const timeMatch = rawDate.match(/(\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2})/);
    const gioHoc = timeMatch ? timeMatch[1] : "18:00 - 20:00";
    const ngayHoc = rawDate
      ? rawDate.replace(gioHoc, "").replace(/^[•\-|\s]+|[•\-|\s]+$/g, "") || "Lịch linh hoạt"
      : "T2, T4, T6";

    // 2. Tách SĐT từ description (nếu Staff ghi SĐT trong mô tả) hoặc lấy hotline cơ sở
    const desc = String(item.description || "");
    const phoneMatch = desc.match(/(0\d{9}|\+84\s?\d{9})/);
    const sdtRaw = phoneMatch
      ? phoneMatch[0].replace(/\s+/g, "")
      : coSo?.hotline || "0905123456";

    const sdtGoc = sdtRaw.startsWith("+84")
      ? "0" + sdtRaw.slice(3)
      : sdtRaw;
    const sdtHienThi = sdtGoc.startsWith("0")
      ? `+84 ${sdtGoc.slice(1)}`
      : sdtGoc;

    // 3. Tên huấn luyện viên lấy từ subtitle
    const hlv = item.subtitle?.trim() || "HLV Chuyên môn SmashZone";

    return {
      id: item.itemId,
      clb: coSo?.branchName || `SmashZone Cơ sở #${item.branchId || 1}`,
      diaChi: coSo?.address || "Đà Nẵng",
      moTa: "🔥 Khoá học mới tại cơ sở",
      tenKhoa: item.title,
      gioHoc,
      ngayHoc,
      hocPhi: item.priceOrDiscount?.trim() || "Liên hệ cơ sở",
      sdt: sdtHienThi,
      sdtGoc,
      hlv,
      chiTiet: desc,
      imageUrl: item.imageUrl || null,
    };
  };

  React.useEffect(() => {
    let huy = false;

    const taiKhoaHocTuDB = async () => {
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

        const dsTuDB = allContents
          .filter((item) => item.category === "KHOA_HOC")
          .sort((a, b) => Number(b.itemId || 0) - Number(a.itemId || 0))
          .map((item) => {
            const coSo = mapCoSo.get(Number(item.branchId));
            return tachThongTinKhoaHoc(item, coSo);
          });

        if (!huy) {
          setDsKhoaHoc(dsTuDB);
        }
      } catch {
        if (!huy) setDsKhoaHoc([]);
      } finally {
        if (!huy) setDangTai(false);
      }
    };

    taiKhoaHocTuDB();
    return () => {
      huy = true;
    };
  }, []);

  const saoChepSdt = (sdt) => {
    navigator.clipboard?.writeText(sdt);
    setNhanThongBao(`Đã sao chép số điện thoại: ${sdt}`);
  };

  if (dangTai) {
    return (
      <p style={{ textAlign: "center", padding: "24px 0", color: "#6b7280" }}>
        Đang tải danh sách khoá học từ cơ sở...
      </p>
    );
  }

  if (dsKhoaHoc.length === 0) {
    return (
      <p style={{ textAlign: "center", padding: "24px 0", color: "#6b7280" }}>
        Hiện chưa có khoá học nào được đăng từ các cơ sở.
      </p>
    );
  }

  return (
    <>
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
            padding: "11px 16px",
            borderRadius: 12,
            background: "#ecfdf5",
            border: "1.5px solid #16a34a",
            color: "#065f46",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.14)",
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          <span>✓</span>
          <span>{nhanThongBao}</span>
        </div>
      )}

      <div className="kp-luoi-sukien">
        {dsKhoaHoc.map((kh, idx) => (
          <div key={kh.id} className="the-sukien">
            {/* Header CLB */}
            <div className="sk-clb-head">
              <div className="sk-logo">🏸</div>
              <div style={{ overflow: "hidden", flex: 1 }}>
                <b>{kh.clb}</b>
                <small>📍 {kh.diaChi}</small>
              </div>
            </div>

            <p className="sk-hashtag">
              {kh.moTa} <br />
              <span style={{ color: "#0b7a38", fontWeight: 700 }}>
                #thongbaokhoahoc #academy
              </span>
            </p>

            {/* Khung thẻ khoá học */}
            <div className="kh-khung-the">
              <div className="kh-noi-dung">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="kh-badge-row">
                    <span
                      className="hv-so-tron"
                      style={{ background: "#0b7a38", color: "#fff" }}
                    >
                      {idx + 1}
                    </span>
                    <span className="kh-nhan-do">Khoá học</span>
                  </div>

                  <h4 className="kh-tieu-de">{kh.tenKhoa}</h4>

                  <p className="kh-dong-lich">
                    <b>{kh.gioHoc}</b> <span style={{ color: "#9ca3af" }}>|</span>{" "}
                    <span>{kh.ngayHoc}</span>
                  </p>

                  <p className="kh-dong-gia">
                    💲 <b>{kh.hocPhi}</b>
                  </p>

                  <p className="kh-dong-sdt">
                    📞 <b>{kh.sdt}</b>
                  </p>
                </div>

                {kh.imageUrl ? (
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 12,
                      overflow: "hidden",
                      flexShrink: 0,
                      border: "1px solid #d1d5db",
                    }}
                  >
                    <img
                      src={kh.imageUrl}
                      alt={kh.tenKhoa}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                ) : (
                  <div className="kh-huy-hieu">🏆</div>
                )}
              </div>

              {/* Chân thẻ: Huấn luyện viên + nút Liên hệ ngay > */}
              <div className="kh-chan-the">
                <div className="kh-hlv-info">
                  <span>👤</span>
                  <div>
                    <small>Huấn luyện viên:</small>
                    <b>{kh.hlv}</b>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-lien-he-hlv"
                  onClick={() => setHlvLienHe(kh)}
                >
                  Liên hệ ngay ›
                </button>
              </div>
            </div>

            {/* Banner CẦU LÔNG đáy thẻ */}
            <div className="kh-banner-day">
              <span className="banner-vot-trai">🏸</span>
              <span className="banner-chu">CẦU LÔNG</span>
              <span className="banner-vot-phai">🏸</span>
            </div>
          </div>
        ))}
      </div>

      {/* POPUP MODAL: LIÊN HỆ HUẤN LUYỆN VIÊN */}
      {hlvLienHe && (
        <div className="modal-nen-toi" onClick={() => setHlvLienHe(null)}>
          <div className="modal-hlv-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-hlv-close"
              onClick={() => setHlvLienHe(null)}
            >
              ✕
            </button>

            <div className="modal-hlv-icon">📞</div>
            <h3>Liên hệ huấn luyện viên!</h3>
            <p className="modal-hlv-sub">
              Huấn luyện viên: <b>{hlvLienHe.hlv}</b>
            </p>
            {hlvLienHe.chiTiet && (
              <p
                style={{
                  fontSize: 13,
                  color: "#4b5563",
                  margin: "0 0 12px",
                  lineHeight: 1.45,
                }}
              >
                {hlvLienHe.chiTiet}
              </p>
            )}

            <div className="modal-hlv-phone-row">
              <b>{hlvLienHe.sdt}</b>
              <button
                type="button"
                className="btn-copy-sdt"
                title="Sao chép số điện thoại"
                onClick={() => saoChepSdt(hlvLienHe.sdt)}
              >
                📋
              </button>
            </div>

            <div className="modal-hlv-actions">
              <a
                href={`https://zalo.me/${hlvLienHe.sdtGoc}`}
                target="_blank"
                rel="noreferrer"
                className="btn-hlv-zalo"
              >
                <span className="zalo-badge">Zalo</span> Zalo
              </a>
              <a href={`tel:${hlvLienHe.sdtGoc}`} className="btn-hlv-goi">
                📞 Gọi
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}