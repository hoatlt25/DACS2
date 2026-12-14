function TabQuanLyNoiDung({
  branchId,
  dsSan,
  dsNoiDung,
  dangLuu,
  setDangLuu,
  hienNhan,
  taiDuLieuCoSo,
  moChinhSuaAnh,
  yeuCauXoa,
}) {
  const [hangHoiVien, setHangHoiVien] = React.useState("Bạc");
  const [formND, setFormND] = React.useState({
    category: "SU_KIEN",
    title: "",
    subtitle: "",
    priceOrDiscount: "",
    promoCode: "",
    eventDate: "",
    description: "",
    imageUrl: "",
  });

  // State riêng cho Sự kiện
  const [moTaHashtag, setMoTaHashtag] = React.useState("Sự kiện từ cơ sở #sukiensocial");
  const [sanToChucChon, setSanToChucChon] = React.useState([]);
  const [soNguoiToiDa, setSoNguoiToiDa] = React.useState(20);

  // State riêng cho Khóa học
  const [tenHLV, setTenHLV] = React.useState("");
  const [sdtHLV, setSdtHLV] = React.useState("");
  const [hashtagKhoaHoc, setHashtagKhoaHoc] = React.useState("Khóa học cầu lông #khoahoc");

  // State riêng cho Ưu đãi
  const [sanUuDai, setSanUuDai] = React.useState("");
  const [hashtagUuDai, setHashtagUuDai] = React.useState("Ưu đãi hấp dẫn #uudai");

  const [locLoaiND, setLocLoaiND] = React.useState("ALL");
  const [baiDangSua, setBaiDangSua] = React.useState(null);

  const apDungHangHoiVien = (hang) => {
    const cfg = CAU_HINH_HANG_HOI_VIEN[hang] || CAU_HINH_HANG_HOI_VIEN["Bạc"];
    setHangHoiVien(hang);
    setFormND((prev) => ({
      ...prev,
      title: cfg.tieuDe,
      subtitle: cfg.phuDe,
      priceOrDiscount: cfg.gia,
      eventDate: cfg.thoiGian,
      promoCode: cfg.maUuDai,
      description: prev.description || cfg.moTa,
    }));
  };

  const doiDanhMucDang = (catMoi) => {
    if (catMoi === "GOI_HOI_VIEN") {
      const cfg = CAU_HINH_HANG_HOI_VIEN[hangHoiVien] || CAU_HINH_HANG_HOI_VIEN["Bạc"];
      setFormND((prev) => ({
        ...prev,
        category: "GOI_HOI_VIEN",
        title: cfg.tieuDe,
        subtitle: cfg.phuDe,
        priceOrDiscount: cfg.gia,
        eventDate: cfg.thoiGian,
        promoCode: cfg.maUuDai,
        description: prev.description || cfg.moTa,
      }));
    } else {
      setFormND((prev) => ({
        ...prev,
        category: catMoi,
        title: prev.category === "GOI_HOI_VIEN" ? "" : prev.title,
        subtitle: prev.category === "GOI_HOI_VIEN" ? "" : prev.subtitle,
        priceOrDiscount: prev.category === "GOI_HOI_VIEN" ? "" : prev.priceOrDiscount,
        eventDate: prev.category === "GOI_HOI_VIEN" ? "" : prev.eventDate,
        promoCode: prev.category === "GOI_HOI_VIEN" ? "" : prev.promoCode,
      }));
    }
  };

  const toggleChonSanSuKien = (tenSan) => {
    setSanToChucChon((prev) =>
      prev.includes(tenSan) ? prev.filter((s) => s !== tenSan) : [...prev, tenSan]
    );
  };

  const dangNoiDungMoi = async (e) => {
    e.preventDefault();
    const tieuDeMacDinhUuDai = sanUuDai.trim()
      ? `Ưu đãi ${sanUuDai.trim()}`
      : formND.priceOrDiscount.trim()
      ? `Ưu đãi ${formND.priceOrDiscount.trim()}`
      : "";

    const tieuDeGui =
      formND.category === "GOI_HOI_VIEN"
        ? formND.title.trim() || CAU_HINH_HANG_HOI_VIEN[hangHoiVien]?.tieuDe || "Hạng Bạc"
        : formND.category === "UU_DAI"
        ? formND.title.trim() || tieuDeMacDinhUuDai
        : formND.title.trim();

    if (!tieuDeGui) {
      hienNhan("Vui lòng nhập tiêu đề hoặc thông tin ưu đãi!", "error");
      return;
    }

    if (formND.category === "KHOA_HOC") {
      if (!tenHLV.trim()) {
        hienNhan("Vui lòng nhập tên huấn luyện viên!", "error");
        return;
      }
      if (!sdtHLV.trim()) {
        hienNhan("Vui lòng nhập số điện thoại liên hệ khóa học!", "error");
        return;
      }
    }

    const chuoiSan =
      sanToChucChon.length > 0 ? sanToChucChon.join(" - ") : "Sân tiêu chuẩn cơ sở";
    const toiDaSo = Math.max(2, Number(soNguoiToiDa) || 20);

    let moTaGuiDi = formND.description;
    let subtitleGuiDi = formND.subtitle;
    let promoCodeGuiDi = formND.promoCode;

    if (formND.category === "SU_KIEN") {
      moTaGuiDi = JSON.stringify({
        san: chuoiSan,
        toiDa: toiDaSo,
        hashtagLine: moTaHashtag.trim() || "Sự kiện từ cơ sở #sukiensocial",
        ghiChu: formND.description || "",
      });
    } else if (formND.category === "KHOA_HOC") {
      subtitleGuiDi = `HLV: ${tenHLV.trim()}`;
      promoCodeGuiDi = "";
      moTaGuiDi = JSON.stringify({
        hlv: tenHLV.trim(),
        sdt: sdtHLV.trim(),
        hashtagLine: hashtagKhoaHoc.trim() || "Khóa học cầu lông #khoahoc",
        ghiChu: formND.description || "",
      });
    } else if (formND.category === "UU_DAI") {
      subtitleGuiDi = sanUuDai.trim() ? `Áp dụng: ${sanUuDai.trim()}` : "";
      moTaGuiDi = JSON.stringify({
        san: sanUuDai.trim() || "Tất cả sân cơ sở",
        hashtagLine: hashtagUuDai.trim() || "Ưu đãi hấp dẫn #uudai",
        ghiChu: formND.description || "",
      });
    }

    try {
      setDangLuu(true);
      const res = await fetch("http://localhost:8080/api/contents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formND,
          branchId,
          title: tieuDeGui,
          subtitle: subtitleGuiDi,
          promoCode: promoCodeGuiDi,
          description: moTaGuiDi,
        }),
      });
      if (!res.ok) {
        hienNhan("Đăng bài thất bại! Vui lòng kiểm tra lại.", "error");
        return;
      }

      const tenDanhMuc =
        formND.category === "SU_KIEN"
          ? "sự kiện"
          : formND.category === "GOI_HOI_VIEN"
          ? "gói hội viên"
          : formND.category === "KHOA_HOC"
          ? "khóa học"
          : "ưu đãi";

      hienNhan(`Đã đăng ${tenDanhMuc} "${tieuDeGui}" thành công!`);

      if (formND.category === "GOI_HOI_VIEN") {
        const cfg = CAU_HINH_HANG_HOI_VIEN[hangHoiVien] || CAU_HINH_HANG_HOI_VIEN["Bạc"];
        setFormND({
          category: "GOI_HOI_VIEN",
          title: cfg.tieuDe,
          subtitle: cfg.phuDe,
          priceOrDiscount: cfg.gia,
          eventDate: cfg.thoiGian,
          promoCode: cfg.maUuDai,
          description: "",
          imageUrl: "",
        });
      } else {
        setFormND({
          category: formND.category,
          title: "",
          subtitle: "",
          priceOrDiscount: "",
          promoCode: "",
          eventDate: "",
          description: "",
          imageUrl: "",
        });
      }

      setMoTaHashtag("Sự kiện từ cơ sở #sukiensocial");
      setSanToChucChon([]);
      setSoNguoiToiDa(20);
      setTenHLV("");
      setSdtHLV("");
      setHashtagKhoaHoc("Khóa học cầu lông #khoahoc");
      setSanUuDai("");
      setHashtagUuDai("Ưu đãi hấp dẫn #uudai");
      taiDuLieuCoSo();
    } catch {
      hienNhan("Không kết nối được tới Backend!", "error");
    } finally {
      setDangLuu(false);
    }
  };

  const phanTichMoTaHienThi = (item) => {
    if (!item.description) {
      return {
        san: "",
        toiDa: 20,
        hashtagLine: "",
        hlv: "",
        sdt: "",
        ghiChu: "",
      };
    }

    if (item.category === "SU_KIEN") {
      try {
        const parsed = JSON.parse(item.description);
        if (parsed && typeof parsed === "object") {
          return {
            san: parsed.san || "",
            toiDa: Number(parsed.toiDa) || 20,
            hashtagLine: parsed.hashtagLine || "",
            hlv: "",
            sdt: "",
            ghiChu: parsed.ghiChu || "",
          };
        }
      } catch {}
    }

    if (item.category === "KHOA_HOC") {
      try {
        const parsed = JSON.parse(item.description);
        if (parsed && typeof parsed === "object") {
          return {
            san: "",
            toiDa: 20,
            hashtagLine: parsed.hashtagLine || "",
            hlv: parsed.hlv || "",
            sdt: parsed.sdt || "",
            ghiChu: parsed.ghiChu || "",
          };
        }
      } catch {}
    }

    if (item.category === "UU_DAI") {
      try {
        const parsed = JSON.parse(item.description);
        if (parsed && typeof parsed === "object") {
          return {
            san: parsed.san || "",
            toiDa: 20,
            hashtagLine: parsed.hashtagLine || "",
            hlv: "",
            sdt: "",
            ghiChu: parsed.ghiChu || "",
          };
        }
      } catch {}
    }

    return {
      san: "",
      toiDa: 20,
      hashtagLine: "",
      hlv: "",
      sdt: "",
      ghiChu: item.description,
    };
  };

  const moSuaBaiDang = (item) => {
    const meta = phanTichMoTaHienThi(item);
    const danhSachSanDaChon = meta.san
      ? meta.san
          .split(" - ")
          .map((s) => s.trim())
          .filter((s) => s && s !== "Sân tiêu chuẩn cơ sở")
      : [];

    const hlvMacDinh =
      meta.hlv ||
      (item.subtitle && item.subtitle.startsWith("HLV:")
        ? item.subtitle.replace(/^HLV:\s*/i, "")
        : "");

    const sanUuDaiMacDinh =
      meta.san ||
      (item.subtitle && item.subtitle.startsWith("Áp dụng:")
        ? item.subtitle.replace(/^Áp dụng:\s*/i, "")
        : "");

    const hashtagMacDinh =
      item.category === "UU_DAI"
        ? meta.hashtagLine || "Ưu đãi hấp dẫn #uudai"
        : item.category === "KHOA_HOC"
        ? meta.hashtagLine || "Khóa học cầu lông #khoahoc"
        : meta.hashtagLine || "Sự kiện từ cơ sở #sukiensocial";

    setBaiDangSua({
      itemId: item.itemId,
      branchId: Number(item.branchId || branchId),
      category: item.category,
      title: item.title || "",
      subtitle: item.subtitle || "",
      priceOrDiscount: item.priceOrDiscount || "",
      promoCode: item.promoCode || "",
      eventDate: item.eventDate || "",
      imageUrl: item.imageUrl || "",
      hashtagLine: hashtagMacDinh,
      toiDa: meta.toiDa || 20,
      sanChon: danhSachSanDaChon,
      hlv: hlvMacDinh,
      sdt: meta.sdt || "",
      sanUuDai: sanUuDaiMacDinh,
      ghiChu:
        item.category === "SU_KIEN" ||
        item.category === "KHOA_HOC" ||
        item.category === "UU_DAI"
          ? meta.ghiChu
          : item.description || "",
    });
  };

  const toggleChonSanSuaSuKien = (tenSan) => {
    setBaiDangSua((prev) => {
      if (!prev) return prev;
      const hienTai = prev.sanChon || [];
      const moi = hienTai.includes(tenSan)
        ? hienTai.filter((s) => s !== tenSan)
        : [...hienTai, tenSan];
      return { ...prev, sanChon: moi };
    });
  };

  const luuChinhSuaBaiDang = async (e) => {
    e.preventDefault();
    if (!baiDangSua?.title?.trim()) {
      hienNhan("Tiêu đề bài đăng không được để trống!", "error");
      return;
    }

    if (baiDangSua.category === "KHOA_HOC") {
      if (!baiDangSua.hlv?.trim()) {
        hienNhan("Vui lòng nhập tên huấn luyện viên!", "error");
        return;
      }
      if (!baiDangSua.sdt?.trim()) {
        hienNhan("Vui lòng nhập số điện thoại liên hệ!", "error");
        return;
      }
    }

    const chuoiSan =
      baiDangSua.sanChon && baiDangSua.sanChon.length > 0
        ? baiDangSua.sanChon.join(" - ")
        : "Sân tiêu chuẩn cơ sở";
    const toiDaSo = Math.max(2, Number(baiDangSua.toiDa) || 20);

    let moTaGuiDi = baiDangSua.ghiChu || "";
    let subtitleGuiDi = baiDangSua.subtitle || "";
    let promoCodeGuiDi = baiDangSua.promoCode ? baiDangSua.promoCode.toUpperCase() : "";

    if (baiDangSua.category === "SU_KIEN") {
      moTaGuiDi = JSON.stringify({
        san: chuoiSan,
        toiDa: toiDaSo,
        hashtagLine: baiDangSua.hashtagLine?.trim() || "Sự kiện từ cơ sở #sukiensocial",
        ghiChu: baiDangSua.ghiChu || "",
      });
    } else if (baiDangSua.category === "KHOA_HOC") {
      subtitleGuiDi = `HLV: ${baiDangSua.hlv.trim()}`;
      promoCodeGuiDi = "";
      moTaGuiDi = JSON.stringify({
        hlv: baiDangSua.hlv.trim(),
        sdt: baiDangSua.sdt.trim(),
        hashtagLine: baiDangSua.hashtagLine?.trim() || "Khóa học cầu lông #khoahoc",
        ghiChu: baiDangSua.ghiChu || "",
      });
    } else if (baiDangSua.category === "UU_DAI") {
      subtitleGuiDi = baiDangSua.sanUuDai?.trim()
        ? `Áp dụng: ${baiDangSua.sanUuDai.trim()}`
        : "";
      moTaGuiDi = JSON.stringify({
        san: baiDangSua.sanUuDai?.trim() || "Tất cả sân cơ sở",
        hashtagLine: baiDangSua.hashtagLine?.trim() || "Ưu đãi hấp dẫn #uudai",
        ghiChu: baiDangSua.ghiChu || "",
      });
    }

    try {
      setDangLuu(true);
      const res = await fetch(`http://localhost:8080/api/contents/${baiDangSua.itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId: baiDangSua.branchId,
          category: baiDangSua.category,
          title: baiDangSua.title.trim(),
          subtitle: subtitleGuiDi,
          priceOrDiscount: baiDangSua.priceOrDiscount || "",
          promoCode: promoCodeGuiDi,
          eventDate: baiDangSua.eventDate || "",
          imageUrl: baiDangSua.imageUrl || "",
          description: moTaGuiDi,
        }),
      });

      if (!res.ok) {
        hienNhan("Cập nhật bài đăng thất bại!", "error");
        return;
      }

      hienNhan(`Đã cập nhật bài đăng "${baiDangSua.title.trim()}"!`);
      setBaiDangSua(null);
      taiDuLieuCoSo();
    } catch {
      hienNhan("Lỗi kết nối máy chủ Backend!", "error");
    } finally {
      setDangLuu(false);
    }
  };

  const nhanDanhMuc = (cat) => {
    switch (cat) {
      case "SU_KIEN":
        return { label: "🏆 Sự kiện / Giải đấu", bg: "#dbeafe", color: "#1d4ed8" };
      case "GOI_HOI_VIEN":
        return { label: "👑 Gói hội viên", bg: "#fef9c3", color: "#a16207" };
      case "KHOA_HOC":
        return { label: "🎓 Khóa học cầu lông", bg: "#f3e8ff", color: "#7e22ce" };
      default:
        return { label: "🎁 Ưu đãi / Khuyến mãi", bg: "#dcfce7", color: "#15803d" };
    }
  };

  const dsNoiDungHienThi = dsNoiDung.filter((item) =>
    locLoaiND === "ALL" ? true : item.category === locLoaiND
  );

  return (
    <>
      <div className="staff-card">
        <h3 className="staff-card-title">
          📢 Đăng Bài Mới (Hiển thị trên mục Khám phá & Nổi bật của Khách hàng)
        </h3>
        <form className="staff-form-grid" onSubmit={dangNoiDungMoi}>
          <div className="staff-field">
            <label>Danh mục đăng *</label>
            <select
              className="staff-select"
              value={formND.category}
              onChange={(e) => doiDanhMucDang(e.target.value)}
            >
              <option value="SU_KIEN">🏆 Sự kiện / Giải đấu giao lưu</option>
              <option value="GOI_HOI_VIEN">👑 Gói hội viên / Thẻ tháng</option>
              <option value="KHOA_HOC">🎓 Khóa học cầu lông</option>
              <option value="UU_DAI">🎁 Ưu đãi / Mã giảm giá</option>
            </select>
          </div>

          {formND.category === "GOI_HOI_VIEN" ? (
            <>
              <div className="staff-field">
                <label>Hạng hội viên *</label>
                <select
                  className="staff-select"
                  value={hangHoiVien}
                  onChange={(e) => apDungHangHoiVien(e.target.value)}
                >
                  <option value="Bạc">🥈 Hạng Bạc</option>
                  <option value="Vàng">🥇 Hạng Vàng</option>
                  <option value="Kim Cương">💎 Hạng Kim Cương</option>
                </select>
              </div>

              <div className="staff-field">
                <label>Giá gói (tự động theo hạng)</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: 199.000đ / 6 tháng"
                  value={formND.priceOrDiscount}
                  onChange={(e) => setFormND({ ...formND, priceOrDiscount: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Thời gian áp dụng (tự động theo hạng)</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: 6 tháng / 12 tháng"
                  value={formND.eventDate}
                  onChange={(e) => setFormND({ ...formND, eventDate: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Mã ưu đãi (tự động theo hạng)</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: SILVER5 / GOLD10 / DIAMOND15"
                  value={formND.promoCode}
                  onChange={(e) =>
                    setFormND({ ...formND, promoCode: e.target.value.toUpperCase() })
                  }
                />
              </div>

              <div className="staff-field">
                <label>Quyền lợi / Phụ đề</label>
                <input
                  type="text"
                  className="staff-input"
                  value={formND.subtitle}
                  onChange={(e) => setFormND({ ...formND, subtitle: e.target.value })}
                />
              </div>
            </>
          ) : formND.category === "KHOA_HOC" ? (
            <>
              <div className="staff-field">
                <label>Tiêu đề *</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: Khóa Học Cầu Lông Cơ Bản Tối 2-5-7"
                  value={formND.title}
                  onChange={(e) => setFormND({ ...formND, title: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Giá</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: 1.200.000đ / tháng"
                  value={formND.priceOrDiscount}
                  onChange={(e) => setFormND({ ...formND, priceOrDiscount: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Thời gian</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: 16:00-18:00 | T2,T5,T7"
                  value={formND.eventDate}
                  onChange={(e) => setFormND({ ...formND, eventDate: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Tên huấn luyện viên *</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: HLV Nguyễn Văn A"
                  value={tenHLV}
                  onChange={(e) => setTenHLV(e.target.value)}
                />
              </div>

              <div className="staff-field">
                <label>SĐT *</label>
                <input
                  type="tel"
                  className="staff-input"
                  placeholder="VD: 0905 123 456"
                  value={sdtHLV}
                  onChange={(e) => setSdtHLV(e.target.value)}
                />
              </div>

              <div className="staff-field" style={{ gridColumn: "1 / -1" }}>
                <label>
                  Hashtag{" "}
                  <small style={{ fontWeight: 500, color: "#6b7280" }}>
                    (Từ dính liền sau dấu <b>#</b> sẽ tự tô xanh & in đậm)
                  </small>
                </label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: Luyện cơ bản cho người mới #khoahoc #caulongdanang"
                  value={hashtagKhoaHoc}
                  onChange={(e) => setHashtagKhoaHoc(e.target.value)}
                />
                {hashtagKhoaHoc.trim() && (
                  <div
                    style={{
                      marginTop: 6,
                      fontSize: 13,
                      background: "#f8fafc",
                      border: "1px dashed #cbd5e1",
                      borderRadius: 8,
                      padding: "6px 10px",
                      color: "#1f2937",
                    }}
                  >
                    <small style={{ color: "#6b7280", marginRight: 6 }}>Xem trước:</small>
                    {renderHashtagText(hashtagKhoaHoc)}
                  </div>
                )}
              </div>
            </>
          ) : formND.category === "UU_DAI" ? (
            <>
              <div className="staff-field">
                <label>Sân nào *</label>
                <input
                  list="ds-san-uu-dai"
                  type="text"
                  className="staff-input"
                  placeholder="VD: Sân 1, Sân 2 hoặc Tất cả sân"
                  value={sanUuDai}
                  onChange={(e) => setSanUuDai(e.target.value)}
                />
                <datalist id="ds-san-uu-dai">
                  <option value="Tất cả sân cơ sở" />
                  {dsSan.map((s) => (
                    <option key={s.courtId} value={s.courtName} />
                  ))}
                </datalist>
              </div>

              <div className="staff-field">
                <label>Thời gian ưu đãi</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: 08:00 - 16:00 • 01/12 - 31/12"
                  value={formND.eventDate}
                  onChange={(e) => setFormND({ ...formND, eventDate: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Mức giảm là bao nhiêu *</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: Giảm 20% hoặc Giảm 30.000đ"
                  value={formND.priceOrDiscount}
                  onChange={(e) => setFormND({ ...formND, priceOrDiscount: e.target.value })}
                />
              </div>

              <div className="staff-field" style={{ gridColumn: "1 / -1" }}>
                <label>
                  Hashtag{" "}
                  <small style={{ fontWeight: 500, color: "#6b7280" }}>
                    (Từ dính liền sau dấu <b>#</b> sẽ tự tô xanh & in đậm)
                  </small>
                </label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: Giờ vàng giảm sâu #uudai #caulongdanang"
                  value={hashtagUuDai}
                  onChange={(e) => setHashtagUuDai(e.target.value)}
                />
                {hashtagUuDai.trim() && (
                  <div
                    style={{
                      marginTop: 6,
                      fontSize: 13,
                      background: "#f8fafc",
                      border: "1px dashed #cbd5e1",
                      borderRadius: 8,
                      padding: "6px 10px",
                      color: "#1f2937",
                    }}
                  >
                    <small style={{ color: "#6b7280", marginRight: 6 }}>Xem trước:</small>
                    {renderHashtagText(hashtagUuDai)}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="staff-field">
                <label>Tiêu đề *</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: Giải Cầu Lông SmashZone Mở Rộng T12"
                  value={formND.title}
                  onChange={(e) => setFormND({ ...formND, title: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Trình độ / Phụ đề</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: Trung bình - Khá / Mọi trình độ"
                  value={formND.subtitle}
                  onChange={(e) => setFormND({ ...formND, subtitle: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Giá vé / Giá gói / Mức giảm</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: 50.000đ hoặc Giảm 20%"
                  value={formND.priceOrDiscount}
                  onChange={(e) => setFormND({ ...formND, priceOrDiscount: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Mã vé / Mã ưu đãi (nếu có)</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: #9694 hoặc SMASH20"
                  value={formND.promoCode}
                  onChange={(e) =>
                    setFormND({ ...formND, promoCode: e.target.value.toUpperCase() })
                  }
                />
              </div>

              <div className="staff-field">
                <label>Khung giờ & Ngày (VD: 14:00 - 18:00 • 26/11)</label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: 14:00 - 18:00 • 26/11"
                  value={formND.eventDate}
                  onChange={(e) => setFormND({ ...formND, eventDate: e.target.value })}
                />
              </div>
            </>
          )}

          {formND.category === "SU_KIEN" && (
            <>
              <div className="staff-field">
                <label>Số người tham gia tối đa</label>
                <input
                  type="number"
                  min="2"
                  max="200"
                  className="staff-input"
                  value={soNguoiToiDa}
                  onChange={(e) => setSoNguoiToiDa(e.target.value)}
                />
              </div>

              <div className="staff-field" style={{ gridColumn: "1 / -1" }}>
                <label>
                  Dòng giới thiệu & Hashtag{" "}
                  <small style={{ fontWeight: 500, color: "#6b7280" }}>
                    (Từ dính liền sau dấu <b>#</b> sẽ tự tô xanh & in đậm)
                  </small>
                </label>
                <input
                  type="text"
                  className="staff-input"
                  placeholder="VD: Xé vé giao lưu chiều nay #giaoluu #caulongdanang"
                  value={moTaHashtag}
                  onChange={(e) => setMoTaHashtag(e.target.value)}
                />
                {moTaHashtag.trim() && (
                  <div
                    style={{
                      marginTop: 6,
                      fontSize: 13,
                      background: "#f8fafc",
                      border: "1px dashed #cbd5e1",
                      borderRadius: 8,
                      padding: "6px 10px",
                      color: "#1f2937",
                    }}
                  >
                    <small style={{ color: "#6b7280", marginRight: 6 }}>Xem trước:</small>
                    {renderHashtagText(moTaHashtag)}
                  </div>
                )}
              </div>

              <div className="staff-field" style={{ gridColumn: "1 / -1" }}>
                <label>
                  Chọn sân tổ chức sự kiện{" "}
                  {sanToChucChon.length > 0 && (
                    <span style={{ color: "#0b7a38", fontWeight: 700 }}>
                      ({sanToChucChon.join(" - ")})
                    </span>
                  )}
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                  {dsSan.length > 0 ? (
                    dsSan.map((s) => {
                      const daChon = sanToChucChon.includes(s.courtName);
                      return (
                        <button
                          key={s.courtId}
                          type="button"
                          onClick={() => toggleChonSanSuKien(s.courtName)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: 8,
                            border: daChon ? "1.5px solid #0b7a38" : "1px solid #d1d5db",
                            background: daChon ? "#dcfce7" : "#f9fafb",
                            color: daChon ? "#0b7a38" : "#374151",
                            fontWeight: 700,
                            fontSize: 12.5,
                            cursor: "pointer",
                          }}
                        >
                          {daChon ? "✓ " : "+ "}
                          {s.courtName}
                        </button>
                      );
                    })
                  ) : (
                    <small style={{ color: "#6b7280" }}>
                      Chưa có danh sách sân — sẽ dùng mặc định "Sân tiêu chuẩn cơ sở".
                    </small>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="staff-field">
            <label>Ảnh minh họa trong vé / bài đăng</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                moChinhSuaAnh(e.target.files?.[0], (kq) =>
                  setFormND({ ...formND, imageUrl: kq.src })
                )
              }
            />
          </div>

          <div className="staff-field" style={{ gridColumn: "1 / -1" }}>
            <label>Ghi chú / Thể lệ / Quyền lợi</label>
            <textarea
              rows="3"
              className="staff-input"
              placeholder="Nhập ghi chú thêm, nội dung khóa học, thể lệ giải đấu hoặc điều kiện áp dụng..."
              value={formND.description}
              onChange={(e) => setFormND({ ...formND, description: e.target.value })}
            />
          </div>

          {formND.imageUrl && (
            <div className="staff-preview-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <small style={{ color: "#6b7280" }}>Ảnh gốc đã chọn:</small>
                <button
                  type="button"
                  onClick={() => setFormND({ ...formND, imageUrl: "" })}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#dc2626",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Xóa ảnh
                </button>
              </div>
              <img
                src={formND.imageUrl}
                alt="Preview"
                style={{ objectFit: "contain", background: "#f3f4f6" }}
              />
            </div>
          )}

          <div className="staff-form-actions">
            <button type="submit" className="btn-staff-primary" disabled={dangLuu}>
              {dangLuu ? "Đang đăng..." : "Đăng bài ngay"}
            </button>
          </div>
        </form>
      </div>

      <div className="staff-card">
        <div className="staff-booking-toolbar">
          <h3 className="staff-card-title" style={{ margin: 0 }}>
            Danh sách bài đã đăng ({dsNoiDungHienThi.length})
          </h3>
          <select
            className="staff-select"
            style={{ width: "auto" }}
            value={locLoaiND}
            onChange={(e) => setLocLoaiND(e.target.value)}
          >
            <option value="ALL">Tất cả danh mục</option>
            <option value="SU_KIEN">🏆 Sự kiện</option>
            <option value="GOI_HOI_VIEN">👑 Gói hội viên</option>
            <option value="KHOA_HOC">🎓 Khóa học</option>
            <option value="UU_DAI">🎁 Ưu đãi</option>
          </select>
        </div>

        {dsNoiDungHienThi.length === 0 ? (
          <p style={{ color: "#6b7280", textAlign: "center", padding: "20px 0" }}>
            Chưa có bài đăng nào trong danh mục này.
          </p>
        ) : (
          <div className="staff-courts-grid" style={{ marginTop: 10 }}>
            {dsNoiDungHienThi.map((item) => {
              const tag = nhanDanhMuc(item.category);
              const meta = phanTichMoTaHienThi(item);

              return (
                <div
                  key={item.itemId}
                  className="staff-court-card"
                  style={{ border: "1px solid #e5e7eb" }}
                >
                  <div
                    className="staff-court-banner"
                    style={
                      item.imageUrl
                        ? {
                            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.1)), url("${item.imageUrl}")`,
                          }
                        : undefined
                    }
                  >
                    <span
                      style={{
                        background: tag.bg,
                        color: tag.color,
                        fontSize: 11,
                        fontWeight: 700,
                        padding: "4px 10px",
                        borderRadius: 12,
                      }}
                    >
                      {tag.label}
                    </span>
                    {item.priceOrDiscount && (
                      <span
                        style={{
                          background: "#eab308",
                          color: "#fff",
                          fontSize: 11,
                          fontWeight: 800,
                          padding: "4px 10px",
                          borderRadius: 12,
                        }}
                      >
                        {item.priceOrDiscount}
                      </span>
                    )}
                  </div>

                  <div className="staff-court-body">
                    {meta.hashtagLine && (
                      <p style={{ margin: "0 0 6px", fontSize: 12.5, color: "#374151" }}>
                        {renderHashtagText(meta.hashtagLine)}
                      </p>
                    )}
                    <h4 style={{ marginBottom: 4 }}>{item.title}</h4>

                    {item.category === "KHOA_HOC" ? (
                      <>
                        {(meta.hlv || item.subtitle) && (
                          <small style={{ display: "block", color: "#0b7a38", fontWeight: 700, marginBottom: 4 }}>
                            🧑‍🏫 HLV: <b>{meta.hlv || item.subtitle.replace(/^HLV:\s*/i, "")}</b>
                          </small>
                        )}
                        {meta.sdt && (
                          <small style={{ display: "block", color: "#374151", marginBottom: 4 }}>
                            📞 SĐT: <b>{meta.sdt}</b>
                          </small>
                        )}
                      </>
                    ) : item.category === "UU_DAI" ? (
                      (meta.san || item.subtitle) && (
                        <small style={{ display: "block", color: "#0b7a38", fontWeight: 700, marginBottom: 4 }}>
                          🏸 Sân: <b>{meta.san || item.subtitle.replace(/^Áp dụng:\s*/i, "")}</b>
                        </small>
                      )
                    ) : (
                      item.subtitle && (
                        <p
                          style={{
                            margin: "0 0 6px",
                            fontSize: 12.5,
                            color: "#0b7a38",
                            fontWeight: 600,
                          }}
                        >
                          {item.subtitle}
                        </p>
                      )
                    )}

                    {item.category === "SU_KIEN" && meta.san && (
                      <small style={{ display: "block", color: "#374151", marginBottom: 4 }}>
                        🏸 Sân: <b>{meta.san}</b> • Tối đa: <b>{meta.toiDa}</b> người
                      </small>
                    )}
                    {item.eventDate && (
                      <small style={{ display: "block", color: "#6b7280", marginBottom: 4 }}>
                        🕒 {item.eventDate}
                      </small>
                    )}
                    {item.promoCode &&
                      item.category !== "KHOA_HOC" &&
                      item.category !== "UU_DAI" && (
                        <small
                          style={{
                            display: "inline-block",
                            background: "#f3faf5",
                            border: "1px dashed #0b7a38",
                            padding: "2px 8px",
                            borderRadius: 6,
                            fontWeight: 700,
                            color: "#0b7a38",
                            marginBottom: 6,
                          }}
                        >
                          Mã: {item.promoCode}
                        </small>
                      )}
                    {meta.ghiChu && (
                      <p
                        style={{
                          margin: "4px 0 12px",
                          fontSize: 12.5,
                          color: "#4b5563",
                          lineHeight: 1.45,
                        }}
                      >
                        {meta.ghiChu}
                      </p>
                    )}
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="btn-court-toggle"
                        style={{
                          flex: 1,
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          borderColor: "#bfdbfe",
                        }}
                        onClick={() => moSuaBaiDang(item)}
                      >
                        ✏️ Chỉnh sửa
                      </button>
                      <button
                        type="button"
                        className="btn-court-delete"
                        style={{ flex: 1 }}
                        onClick={() => yeuCauXoa({ loai: "noidung", duLieu: item })}
                      >
                        Xóa bài đăng
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {baiDangSua && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.52)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
          onClick={() => setBaiDangSua(null)}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 22,
              width: "100%",
              maxWidth: 540,
              maxHeight: "88vh",
              overflowY: "auto",
              boxShadow: "0 14px 36px rgba(0,0,0,0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="staff-card-title" style={{ marginBottom: 14 }}>
              ✏️ Chỉnh Sửa Bài Đăng ({nhanDanhMuc(baiDangSua.category).label})
            </h3>

            <form onSubmit={luuChinhSuaBaiDang} style={{ display: "grid", gap: 12 }}>
              <div className="staff-field">
                <label>Tiêu đề *</label>
                <input
                  type="text"
                  className="staff-input"
                  value={baiDangSua.title}
                  onChange={(e) => setBaiDangSua({ ...baiDangSua, title: e.target.value })}
                />
              </div>

              {baiDangSua.category === "KHOA_HOC" ? (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div className="staff-field">
                      <label>Giá</label>
                      <input
                        type="text"
                        className="staff-input"
                        placeholder="VD: 1.200.000đ / tháng"
                        value={baiDangSua.priceOrDiscount}
                        onChange={(e) =>
                          setBaiDangSua({ ...baiDangSua, priceOrDiscount: e.target.value })
                        }
                      />
                    </div>

                    <div className="staff-field">
                      <label>Thời gian</label>
                      <input
                        type="text"
                        className="staff-input"
                        placeholder="VD: 16:00-18:00 | T2,T5,T7"
                        value={baiDangSua.eventDate}
                        onChange={(e) =>
                          setBaiDangSua({ ...baiDangSua, eventDate: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div className="staff-field">
                      <label>Tên huấn luyện viên *</label>
                      <input
                        type="text"
                        className="staff-input"
                        value={baiDangSua.hlv}
                        onChange={(e) => setBaiDangSua({ ...baiDangSua, hlv: e.target.value })}
                      />
                    </div>

                    <div className="staff-field">
                      <label>SĐT *</label>
                      <input
                        type="tel"
                        className="staff-input"
                        value={baiDangSua.sdt}
                        onChange={(e) => setBaiDangSua({ ...baiDangSua, sdt: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="staff-field">
                    <label>Hashtag</label>
                    <input
                      type="text"
                      className="staff-input"
                      value={baiDangSua.hashtagLine}
                      onChange={(e) =>
                        setBaiDangSua({ ...baiDangSua, hashtagLine: e.target.value })
                      }
                    />
                  </div>
                </>
              ) : baiDangSua.category === "UU_DAI" ? (
                <>
                  <div className="staff-field">
                    <label>Sân nào *</label>
                    <input
                      list="ds-san-uu-dai-sua"
                      type="text"
                      className="staff-input"
                      value={baiDangSua.sanUuDai}
                      onChange={(e) =>
                        setBaiDangSua({ ...baiDangSua, sanUuDai: e.target.value })
                      }
                    />
                    <datalist id="ds-san-uu-dai-sua">
                      <option value="Tất cả sân cơ sở" />
                      {dsSan.map((s) => (
                        <option key={s.courtId} value={s.courtName} />
                      ))}
                    </datalist>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div className="staff-field">
                      <label>Thời gian ưu đãi</label>
                      <input
                        type="text"
                        className="staff-input"
                        value={baiDangSua.eventDate}
                        onChange={(e) =>
                          setBaiDangSua({ ...baiDangSua, eventDate: e.target.value })
                        }
                      />
                    </div>

                    <div className="staff-field">
                      <label>Mức giảm là bao nhiêu *</label>
                      <input
                        type="text"
                        className="staff-input"
                        value={baiDangSua.priceOrDiscount}
                        onChange={(e) =>
                          setBaiDangSua({ ...baiDangSua, priceOrDiscount: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="staff-field">
                    <label>Hashtag</label>
                    <input
                      type="text"
                      className="staff-input"
                      value={baiDangSua.hashtagLine}
                      onChange={(e) =>
                        setBaiDangSua({ ...baiDangSua, hashtagLine: e.target.value })
                      }
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="staff-field">
                    <label>Trình độ / Phụ đề / Quyền lợi</label>
                    <input
                      type="text"
                      className="staff-input"
                      value={baiDangSua.subtitle}
                      onChange={(e) => setBaiDangSua({ ...baiDangSua, subtitle: e.target.value })}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div className="staff-field">
                      <label>Giá vé / Giá gói / Mức giảm</label>
                      <input
                        type="text"
                        className="staff-input"
                        value={baiDangSua.priceOrDiscount}
                        onChange={(e) =>
                          setBaiDangSua({ ...baiDangSua, priceOrDiscount: e.target.value })
                        }
                      />
                    </div>

                    <div className="staff-field">
                      <label>Mã vé / Mã ưu đãi</label>
                      <input
                        type="text"
                        className="staff-input"
                        value={baiDangSua.promoCode}
                        onChange={(e) =>
                          setBaiDangSua({
                            ...baiDangSua,
                            promoCode: e.target.value.toUpperCase(),
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="staff-field">
                    <label>Khung giờ & Ngày / Thời gian áp dụng</label>
                    <input
                      type="text"
                      className="staff-input"
                      value={baiDangSua.eventDate}
                      onChange={(e) => setBaiDangSua({ ...baiDangSua, eventDate: e.target.value })}
                    />
                  </div>
                </>
              )}

              {baiDangSua.category === "SU_KIEN" && (
                <>
                  <div className="staff-field">
                    <label>Số người tham gia tối đa</label>
                    <input
                      type="number"
                      min="2"
                      max="200"
                      className="staff-input"
                      value={baiDangSua.toiDa}
                      onChange={(e) => setBaiDangSua({ ...baiDangSua, toiDa: e.target.value })}
                    />
                  </div>

                  <div className="staff-field">
                    <label>Dòng giới thiệu & Hashtag</label>
                    <input
                      type="text"
                      className="staff-input"
                      value={baiDangSua.hashtagLine}
                      onChange={(e) =>
                        setBaiDangSua({ ...baiDangSua, hashtagLine: e.target.value })
                      }
                    />
                  </div>

                  <div className="staff-field">
                    <label>Sân tổ chức sự kiện</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                      {dsSan.map((s) => {
                        const daChon = (baiDangSua.sanChon || []).includes(s.courtName);
                        return (
                          <button
                            key={s.courtId}
                            type="button"
                            onClick={() => toggleChonSanSuaSuKien(s.courtName)}
                            style={{
                              padding: "5px 10px",
                              borderRadius: 8,
                              border: daChon ? "1.5px solid #0b7a38" : "1px solid #d1d5db",
                              background: daChon ? "#dcfce7" : "#f9fafb",
                              color: daChon ? "#0b7a38" : "#374151",
                              fontWeight: 700,
                              fontSize: 12,
                              cursor: "pointer",
                            }}
                          >
                            {daChon ? "✓ " : "+ "}
                            {s.courtName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <div className="staff-field">
                <label>Đổi ảnh minh họa</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    moChinhSuaAnh(e.target.files?.[0], (kq) =>
                      setBaiDangSua({ ...baiDangSua, imageUrl: kq.src })
                    )
                  }
                />
              </div>

              {baiDangSua.imageUrl && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <small style={{ color: "#6b7280" }}>Ảnh hiện tại:</small>
                    <button
                      type="button"
                      onClick={() => setBaiDangSua({ ...baiDangSua, imageUrl: "" })}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#dc2626",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Gỡ ảnh
                    </button>
                  </div>
                  <img
                    src={baiDangSua.imageUrl}
                    alt="Ảnh bài đăng"
                    style={{
                      width: "100%",
                      height: 130,
                      objectFit: "cover",
                      borderRadius: 10,
                      border: "1px solid #d1d5db",
                    }}
                  />
                </div>
              )}

              <div className="staff-field">
                <label>Ghi chú / Thể lệ / Quyền lợi</label>
                <textarea
                  rows="3"
                  className="staff-input"
                  value={baiDangSua.ghiChu}
                  onChange={(e) => setBaiDangSua({ ...baiDangSua, ghiChu: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn-staff-outline"
                  onClick={() => setBaiDangSua(null)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-staff-primary" disabled={dangLuu}>
                  {dangLuu ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}