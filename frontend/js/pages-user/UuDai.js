function UuDai({ daDangNhap, nguoiDung, chuyenTrang }) {
  const [dsSanUuDai, setDsSanUuDai] = React.useState([]);
  const [dangTai, setDangTai] = React.useState(true);

  const daXacThuc =
    Boolean(daDangNhap) ||
    Boolean(nguoiDung) ||
    Boolean(typeof docNguoiDungTab === "function" && docNguoiDungTab()) ||
    Boolean(
      window.tabSession &&
        typeof window.tabSession.getUser === "function" &&
        window.tabSession.getUser()
    );

  const phanTichMoTaUuDai = (item) => {
    let san = "";
    let hashtagLine = "";
    let ghiChu = "";

    if (item.description) {
      try {
        const parsed = JSON.parse(item.description);
        if (parsed && typeof parsed === "object") {
          san = parsed.san || "";
          hashtagLine = parsed.hashtagLine || "";
          ghiChu = parsed.ghiChu || "";
        } else {
          ghiChu = item.description;
        }
      } catch {
        ghiChu = item.description;
      }
    }

    if (!san && item.subtitle) {
      san = item.subtitle.replace(/^Áp dụng:\s*/i, "").trim();
    }

    return {
      san: san || "Tất cả sân cơ sở",
      hashtagLine: hashtagLine || item.title || "Ưu đãi đặt sân #uudaidatsan #giamgia",
      ghiChu,
    };
  };

  const renderNoiDungHashtag = (text) => {
    if (!text) return null;
    if (typeof renderHashtagText === "function") {
      return renderHashtagText(text);
    }
    return text.split(/(#[^\s#]+)/g).map((part, idx) =>
      part.startsWith("#") ? (
        <span key={idx} style={{ color: "#0b7a38", fontWeight: 600 }}>
          {part}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  const tinhGiaUuDai = (mucGiamText, giaSanCoSo) => {
    const raw = String(mucGiamText || "").trim();
    const giaGocMacDinh = Number(giaSanCoSo) > 0 ? Number(giaSanCoSo) : 90000;

    // Trường hợp nhập phần trăm (VD: "Giảm 30%" hoặc "30%")
    const matchPhanTram = raw.match(/(\d+(?:[.,]\d+)?)\s*%/);
    if (matchPhanTram) {
      const phanTram = Math.min(99, Math.max(1, parseFloat(matchPhanTram[1].replace(",", "."))));
      const giaGiam = Math.round((giaGocMacDinh * (100 - phanTram)) / 100);
      return {
        badgeSale: `🔥 GIẢM ${phanTram}%`,
        giaGoc: giaGocMacDinh,
        giaGiam,
        hienThiTextGia: null,
      };
    }

    // Trường hợp nhập số tiền giảm trực tiếp (VD: "Giảm 30.000đ" hoặc "30000")
    const soTienGiam = Number(raw.replace(/[^\d]/g, ""));
    if (soTienGiam > 0 && soTienGiam < giaGocMacDinh) {
      const phanTramUocLuong = Math.round((soTienGiam / giaGocMacDinh) * 100);
      return {
        badgeSale: `🔥 GIẢM ${soTienGiam.toLocaleString()}đ`,
        giaGoc: giaGocMacDinh,
        giaGiam: giaGocMacDinh - soTienGiam,
        phanTramGiam: phanTramUocLuong,
        hienThiTextGia: null,
      };
    }

    return {
      badgeSale: raw ? `🔥 ${raw.toUpperCase()}` : "🔥 ƯU ĐÃI ĐẶC BIỆT",
      giaGoc: giaGocMacDinh,
      giaGiam: giaGocMacDinh,
      hienThiTextGia: raw || "Liên hệ quầy",
    };
  };

  React.useEffect(() => {
    let isMounted = true;

    const taiDuLieuUuDai = async () => {
      try {
        setDangTai(true);
        const [resContents, resBranches, resCourts] = await Promise.all([
          fetch("http://localhost:8080/api/contents"),
          fetch("http://localhost:8080/api/branches").catch(() => null),
          fetch("http://localhost:8080/api/courts").catch(() => null),
        ]);

        if (!resContents.ok) {
          if (isMounted) setDsSanUuDai([]);
          return;
        }

        const contents = await resContents.json();
        const branches = resBranches && resBranches.ok ? await resBranches.json() : [];
        const courts = resCourts && resCourts.ok ? await resCourts.json() : [];

        const branchMap = {};
        (Array.isArray(branches) ? branches : []).forEach((b) => {
          branchMap[Number(b.branchId)] = b;
        });

        const giaTrungBinhTheoCoSo = {};
        (Array.isArray(courts) ? courts : []).forEach((c) => {
          const bId = Number(c.branchId);
          const gia = Number(c.pricePerHour || c.hourlyRate || c.price || 0);
          if (bId && gia > 0 && !giaTrungBinhTheoCoSo[bId]) {
            giaTrungBinhTheoCoSo[bId] = gia;
          }
        });

        const danhSachDaChuyenDoi = (Array.isArray(contents) ? contents : [])
          .filter((item) => item.category === "UU_DAI")
          .sort((a, b) => Number(b.itemId || 0) - Number(a.itemId || 0))
          .map((item) => {
            const bId = Number(item.branchId);
            const branch = branchMap[bId] || {};
            const meta = phanTichMoTaUuDai(item);
            const thongTinGia = tinhGiaUuDai(
              item.priceOrDiscount,
              giaTrungBinhTheoCoSo[bId]
            );

            const tienIchList = meta.ghiChu
              ? meta.ghiChu
                  .split(/[\n•|;]+/)
                  .map((s) => s.trim())
                  .filter(Boolean)
              : ["Thảm tiêu chuẩn", "Đèn LED chống chói", "Wifi & Bãi xe"];

            return {
              id: item.itemId,
              branchId: bId,
              clb: branch.branchName || item.branchName || `Cơ sở #${bId || 1}`,
              khoangCach: branch.distance || "Gần bạn",
              diaChi: branch.address || "Đà Nẵng",
              thoiGianDang: item.createdAt || "Ưu đãi đang mở",
              hashtagLine: meta.hashtagLine,
              tenSan: meta.san,
              khungGio: item.eventDate || "Áp dụng theo khung giờ cơ sở",
              tienIch: tienIchList,
              badgeSale: thongTinGia.badgeSale,
              giaGoc: thongTinGia.giaGoc,
              giaGiam: thongTinGia.giaGiam,
              hienThiTextGia: thongTinGia.hienThiTextGia,
              hanApDung: item.promoCode ? `Mã: ${item.promoCode}` : "Đang áp dụng",
              imageUrl: item.imageUrl || "",
            };
          });

        if (isMounted) {
          setDsSanUuDai(danhSachDaChuyenDoi);
        }
      } catch {
        if (isMounted) setDsSanUuDai([]);
      } finally {
        if (isMounted) setDangTai(false);
      }
    };

    taiDuLieuUuDai();
    return () => {
      isMounted = false;
    };
  }, []);

  const xuLyDatSanUuDai = (san) => {
  if (!daXacThuc) {
    alert("Vui lòng đăng nhập để áp dụng ưu đãi đặt sân!");
    if (chuyenTrang) chuyenTrang("dangnhap");
    return;
  }

  const payloadUuDai = {
    id: san.id,
    branchId: san.branchId,
    clb: san.clb,
    diaChi: san.diaChi,
    tenSan: san.tenSan,
    khungGio: san.khungGio,
    badgeSale: san.badgeSale,
    giaGoc: san.giaGoc,
    giaGiam: san.giaGiam,
    hienThiTextGia: san.hienThiTextGia,
    hanApDung: san.hanApDung,
    createdAt: Date.now(),
  };

  window.__UU_DAI_DAT_LICH__ = payloadUuDai;
  try {
    sessionStorage.setItem("UU_DAI_DAT_LICH", JSON.stringify(payloadUuDai));
  } catch {}

  if (chuyenTrang) {
    if (typeof TRANG_PHU !== "undefined" && TRANG_PHU.datlichtrucquan) {
      chuyenTrang("datlichtrucquan");
    } else if (typeof DatLichTrucQuan !== "undefined") {
      chuyenTrang("datlichtrucquan");
    } else {
      chuyenTrang("trangchu");
    }
  }
};

  if (dangTai) {
    return (
      <div style={{ textAlign: "center", padding: "32px 16px", color: "#6b7280" }}>
        Đang tải danh sách ưu đãi từ cơ sở...
      </div>
    );
  }

  if (dsSanUuDai.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "32px 16px", color: "#6b7280" }}>
        Hiện chưa có chương trình ưu đãi sân nào được đăng.
      </div>
    );
  }

  return (
    <div className="kp-luoi-sukien">
      {dsSanUuDai.map((san) => (
        <div key={san.id} className="the-sukien">
          {/* Header cơ sở */}
          <div className="sk-clb-head">
            <div className="sk-logo">🏸</div>
            <div style={{ overflow: "hidden", flex: 1 }}>
              <b>{san.clb}</b>
              <small>
                📍 <span style={{ color: "#15803d", fontWeight: 600 }}>({san.khoangCach})</span>{" "}
                {san.diaChi}
              </small>
              <small style={{ color: "#9ca3af", fontSize: 11 }}>{san.thoiGianDang}</small>
            </div>
          </div>

          <p className="sk-hashtag">{renderNoiDungHashtag(san.hashtagLine)}</p>

          {/* Khung thông tin chi tiết sân + Giá gạch ngang -> Giá giảm */}
          <div className="ud-khung-san">
            <div className="ud-top-badges">
              <span className="ud-badge-sale">{san.badgeSale}</span>
              <span className="ud-badge-han">⏳ {san.hanApDung}</span>
            </div>

            <h4 className="ud-ten-san">{san.tenSan}</h4>

            <p className="ud-dong-info">
              ⏰ Khung giờ ưu đãi: <b>{san.khungGio}</b>
            </p>

            {/* Danh sách tiện ích của sân */}
            <div className="ud-tien-ich-list">
              {san.tienIch.map((ti, i) => (
                <span key={i} className="ud-tag-tienich">
                  ✓ {ti}
                </span>
              ))}
            </div>

            {/* Khu vực so sánh giá gốc bị gạch & giá giảm mới */}
            <div className="ud-hop-gia">
              <div className="ud-cot-gia">
                {san.hienThiTextGia ? (
                  <div className="ud-gia-moi-row">
                    <b className="ud-gia-moi">{san.hienThiTextGia}</b>
                  </div>
                ) : (
                  <>
                    <span className="ud-gia-goc">
                      {san.giaGoc.toLocaleString()} đ/giờ
                    </span>
                    <div className="ud-gia-moi-row">
                      <b className="ud-gia-moi">{san.giaGiam.toLocaleString()} đ</b>
                      <span>/ giờ</span>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                className="btn-dat-uudai"
                onClick={() => xuLyDatSanUuDai(san)}
              >
                Đặt sân ngay ›
              </button>
            </div>
          </div>

          {/* Banner đáy thẻ */}
          <div className="kh-banner-day">
            <span className="banner-vot-trai">🏸</span>
            <span className="banner-chu">ƯU ĐÃI SÂN</span>
            <span className="banner-vot-phai">🏸</span>
          </div>
        </div>
      ))}
    </div>
  );
}