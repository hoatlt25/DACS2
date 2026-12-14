const CAU_HINH_HANG_HOI_VIEN = {
  "Bạc": {
    tieuDe: "Thẻ Hội Viên Hạng Bạc",
    phuDe: "Giảm 5% phí đặt sân • Tích điểm tiêu chuẩn",
    gia: "199.000đ / 6 tháng",
    thoiGian: "6 tháng",
    maUuDai: "SILVER5",
    moTa: "Áp dụng cho toàn bộ khung giờ đặt sân tại cơ sở.",
  },
  "Vàng": {
    tieuDe: "Thẻ Hội Viên Hạng Vàng",
    phuDe: "Giảm 10% phí đặt sân • Ưu tiên giữ khung giờ đẹp",
    gia: "349.000đ / 6 tháng",
    thoiGian: "6 tháng",
    maUuDai: "GOLD10",
    moTa: "Giảm 10% mọi hóa đơn đặt sân và hỗ trợ đổi lịch linh hoạt.",
  },
  "Kim Cương": {
    tieuDe: "Thẻ Hội Viên Hạng Kim Cương",
    phuDe: "Giảm 15% phí đặt sân • Quyền lợi VIP toàn hệ thống",
    gia: "599.000đ / 12 tháng",
    thoiGian: "12 tháng",
    maUuDai: "DIAMOND15",
    moTa: "Ưu đãi cao nhất dành cho hội viên thân thiết của SmashZone.",
  },
};

function renderHashtagText(text) {
  if (!text) return null;
  const parts = String(text).split(/(#[A-Za-z0-9_\u00C0-\u024F-]+)/g);
  return parts.map((part, idx) =>
    part.startsWith("#") ? (
      <span key={idx} style={{ color: "#0b7a38", fontWeight: 700 }}>
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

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

  const [moTaHashtag, setMoTaHashtag] = React.useState("Sự kiện từ cơ sở #sukiensocial");
  const [sanToChucChon, setSanToChucChon] = React.useState([]);
  const [soNguoiToiDa, setSoNguoiToiDa] = React.useState(20);

  const [tenHLV, setTenHLV] = React.useState("");
  const [sdtHLV, setSdtHLV] = React.useState("");
  const [hashtagKhoaHoc, setHashtagKhoaHoc] = React.useState("Khóa học cầu lông #khoahoc");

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
      return { san: "", toiDa: 20, hashtagLine: "", hlv: "", sdt: "", ghiChu: "" };
    }
    if (["SU_KIEN", "KHOA_HOC", "UU_DAI"].includes(item.category)) {
      try {
        const parsed = JSON.parse(item.description);
        if (parsed && typeof parsed === "object") {
          return {
            san: parsed.san || "",
            toiDa: Number(parsed.toiDa) || 20,
            hashtagLine: parsed.hashtagLine || "",
            hlv: parsed.hlv || "",
            sdt: parsed.sdt || "",
            ghiChu: parsed.ghiChu || "",
          };
        }
      } catch {}
    }
    return { san: "", toiDa: 20, hashtagLine: "", hlv: "", sdt: "", ghiChu: item.description };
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
      ghiChu: ["SU_KIEN", "KHOA_HOC", "UU_DAI"].includes(item.category)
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
      <div className="admin-card" style={{ marginBottom: 18 }}>
        <h3>📢 Đăng Bài Mới (Sự kiện, Hội viên, Khóa học & Ưu đãi)</h3>
        <form className="admin-grid-2" onSubmit={dangNoiDungMoi}>
          <div className="admin-field">
            <label>Danh mục đăng *</label>
            <select
              className="admin-input"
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
              <div className="admin-field">
                <label>Hạng hội viên *</label>
                <select
                  className="admin-input"
                  value={hangHoiVien}
                  onChange={(e) => apDungHangHoiVien(e.target.value)}
                >
                  <option value="Bạc">🥈 Hạng Bạc</option>
                  <option value="Vàng">🥇 Hạng Vàng</option>
                  <option value="Kim Cương">💎 Hạng Kim Cương</option>
                </select>
              </div>
              <div className="admin-field">
                <label>Giá gói</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.priceOrDiscount}
                  onChange={(e) => setFormND({ ...formND, priceOrDiscount: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Thời gian áp dụng</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.eventDate}
                  onChange={(e) => setFormND({ ...formND, eventDate: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Mã ưu đãi</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.promoCode}
                  onChange={(e) =>
                    setFormND({ ...formND, promoCode: e.target.value.toUpperCase() })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Quyền lợi / Phụ đề</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.subtitle}
                  onChange={(e) => setFormND({ ...formND, subtitle: e.target.value })}
                />
              </div>
            </>
          ) : formND.category === "KHOA_HOC" ? (
            <>
              <div className="admin-field">
                <label>Tiêu đề *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: Khóa Học Cầu Lông Cơ Bản"
                  value={formND.title}
                  onChange={(e) => setFormND({ ...formND, title: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Giá</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: 1.200.000đ / tháng"
                  value={formND.priceOrDiscount}
                  onChange={(e) => setFormND({ ...formND, priceOrDiscount: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Thời gian</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: 16:00-18:00 | T2,T5,T7"
                  value={formND.eventDate}
                  onChange={(e) => setFormND({ ...formND, eventDate: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Tên huấn luyện viên *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: HLV Nguyễn Văn A"
                  value={tenHLV}
                  onChange={(e) => setTenHLV(e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>SĐT *</label>
                <input
                  type="tel"
                  className="admin-input"
                  placeholder="VD: 0905 123 456"
                  value={sdtHLV}
                  onChange={(e) => setSdtHLV(e.target.value)}
                />
              </div>
              <div className="admin-field" style={{ gridColumn: "1 / -1" }}>
                <label>Hashtag</label>
                <input
                  type="text"
                  className="admin-input"
                  value={hashtagKhoaHoc}
                  onChange={(e) => setHashtagKhoaHoc(e.target.value)}
                />
                {hashtagKhoaHoc.trim() && (
                  <div style={{ marginTop: 6, fontSize: 13 }}>
                    <small className="admin-muted" style={{ marginRight: 6 }}>
                      Xem trước:
                    </small>
                    {renderHashtagText(hashtagKhoaHoc)}
                  </div>
                )}
              </div>
            </>
          ) : formND.category === "UU_DAI" ? (
            <>
              <div className="admin-field">
                <label>Sân nào *</label>
                <input
                  list="admin-ds-san-uu-dai"
                  type="text"
                  className="admin-input"
                  placeholder="VD: Sân 1 hoặc Tất cả sân"
                  value={sanUuDai}
                  onChange={(e) => setSanUuDai(e.target.value)}
                />
                <datalist id="admin-ds-san-uu-dai">
                  <option value="Tất cả sân cơ sở" />
                  {dsSan.map((s) => (
                    <option key={s.courtId} value={s.courtName} />
                  ))}
                </datalist>
              </div>
              <div className="admin-field">
                <label>Thời gian ưu đãi</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.eventDate}
                  onChange={(e) => setFormND({ ...formND, eventDate: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Mức giảm *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: Giảm 20%"
                  value={formND.priceOrDiscount}
                  onChange={(e) => setFormND({ ...formND, priceOrDiscount: e.target.value })}
                />
              </div>
              <div className="admin-field" style={{ gridColumn: "1 / -1" }}>
                <label>Hashtag</label>
                <input
                  type="text"
                  className="admin-input"
                  value={hashtagUuDai}
                  onChange={(e) => setHashtagUuDai(e.target.value)}
                />
                {hashtagUuDai.trim() && (
                  <div style={{ marginTop: 6, fontSize: 13 }}>
                    <small className="admin-muted" style={{ marginRight: 6 }}>
                      Xem trước:
                    </small>
                    {renderHashtagText(hashtagUuDai)}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="admin-field">
                <label>Tiêu đề *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="VD: Giải Cầu Lông Mở Rộng"
                  value={formND.title}
                  onChange={(e) => setFormND({ ...formND, title: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Trình độ / Phụ đề</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.subtitle}
                  onChange={(e) => setFormND({ ...formND, subtitle: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Giá vé / Giá gói / Mức giảm</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.priceOrDiscount}
                  onChange={(e) => setFormND({ ...formND, priceOrDiscount: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Mã vé / Mã ưu đãi</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.promoCode}
                  onChange={(e) =>
                    setFormND({ ...formND, promoCode: e.target.value.toUpperCase() })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Khung giờ & Ngày</label>
                <input
                  type="text"
                  className="admin-input"
                  value={formND.eventDate}
                  onChange={(e) => setFormND({ ...formND, eventDate: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Số người tham gia tối đa</label>
                <input
                  type="number"
                  min="2"
                  max="200"
                  className="admin-input"
                  value={soNguoiToiDa}
                  onChange={(e) => setSoNguoiToiDa(e.target.value)}
                />
              </div>
              <div className="admin-field" style={{ gridColumn: "1 / -1" }}>
                <label>Dòng giới thiệu & Hashtag</label>
                <input
                  type="text"
                  className="admin-input"
                  value={moTaHashtag}
                  onChange={(e) => setMoTaHashtag(e.target.value)}
                />
                {moTaHashtag.trim() && (
                  <div style={{ marginTop: 6, fontSize: 13 }}>
                    <small className="admin-muted" style={{ marginRight: 6 }}>
                      Xem trước:
                    </small>
                    {renderHashtagText(moTaHashtag)}
                  </div>
                )}
              </div>
              <div className="admin-field" style={{ gridColumn: "1 / -1" }}>
                <label>Chọn sân tổ chức sự kiện</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                  {dsSan.map((s) => {
                    const daChon = sanToChucChon.includes(s.courtName);
                    return (
                      <button
                        key={s.courtId}
                        type="button"
                        onClick={() => toggleChonSanSuKien(s.courtName)}
                        className="admin-btn"
                        style={{
                          border: daChon ? "1.5px solid #0b7a38" : "1px solid #d1d5db",
                          background: daChon ? "#dcfce7" : "#f9fafb",
                          color: daChon ? "#0b7a38" : "#374151",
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

          <div className="admin-field">
            <label>Ảnh minh họa</label>
            <input
              type="file"
              accept="image/*"
              className="admin-input"
              onChange={(e) =>
                moChinhSuaAnh(e.target.files?.[0], (kq) =>
                  setFormND({ ...formND, imageUrl: kq.src })
                )
              }
            />
          </div>

          <div className="admin-field" style={{ gridColumn: "1 / -1" }}>
            <label>Ghi chú / Thể lệ / Quyền lợi</label>
            <textarea
              rows="3"
              className="admin-input"
              value={formND.description}
              onChange={(e) => setFormND({ ...formND, description: e.target.value })}
            />
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={dangLuu}>
              {dangLuu ? "Đang đăng..." : "Đăng bài ngay"}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-card-head">
          <h3>Danh sách bài đã đăng ({dsNoiDungHienThi.length})</h3>
          <select
            className="admin-input admin-filter-select"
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

        <div className="admin-promo-list">
          {dsNoiDungHienThi.map((item) => {
            const tag = nhanDanhMuc(item.category);
            const meta = phanTichMoTaHienThi(item);
            return (
              <div key={item.itemId} className="admin-promo-card">
                <div>
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title} className="admin-promo-thumb" />
                  )}
                  <div className="admin-promo-body">
                    <div className="admin-promo-top">
                      <span
                        style={{
                          background: tag.bg,
                          color: tag.color,
                          fontSize: 11.5,
                          fontWeight: 700,
                          padding: "3px 9px",
                          borderRadius: 10,
                        }}
                      >
                        {tag.label}
                      </span>
                      {item.priceOrDiscount && <b>{item.priceOrDiscount}</b>}
                    </div>
                    {meta.hashtagLine && (
                      <p style={{ margin: "0 0 6px", fontSize: 12.5 }}>
                        {renderHashtagText(meta.hashtagLine)}
                      </p>
                    )}
                    <h4 className="admin-promo-title">{item.title}</h4>
                    {item.subtitle && <div className="admin-promo-sub">{item.subtitle}</div>}
                    {meta.sdt && <div className="admin-muted">📞 {meta.sdt}</div>}
                    {item.category === "SU_KIEN" && meta.san && (
                      <div className="admin-muted">
                        🏸 {meta.san} • Tối đa {meta.toiDa} người
                      </div>
                    )}
                    {item.eventDate && <div className="admin-muted">🕒 {item.eventDate}</div>}
                    {meta.ghiChu && <p className="admin-promo-desc">{meta.ghiChu}</p>}
                  </div>
                </div>
                <div className="admin-promo-foot">
                  <button
                    type="button"
                    className="admin-btn admin-btn-blue"
                    onClick={() => moSuaBaiDang(item)}
                  >
                    ✏️ Sửa
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger"
                    onClick={() => yeuCauXoa({ loai: "noidung", duLieu: item })}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            );
          })}
        </div>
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
            className="admin-card"
            style={{ width: "100%", maxWidth: 520, maxHeight: "88vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>✏️ Chỉnh Sửa Bài Đăng</h3>
            <form onSubmit={luuChinhSuaBaiDang}>
              <div className="admin-field">
                <label>Tiêu đề *</label>
                <input
                  type="text"
                  className="admin-input"
                  value={baiDangSua.title}
                  onChange={(e) => setBaiDangSua({ ...baiDangSua, title: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Giá / Mức giảm</label>
                <input
                  type="text"
                  className="admin-input"
                  value={baiDangSua.priceOrDiscount}
                  onChange={(e) =>
                    setBaiDangSua({ ...baiDangSua, priceOrDiscount: e.target.value })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Thời gian / Khung giờ</label>
                <input
                  type="text"
                  className="admin-input"
                  value={baiDangSua.eventDate}
                  onChange={(e) => setBaiDangSua({ ...baiDangSua, eventDate: e.target.value })}
                />
              </div>
              {baiDangSua.category === "KHOA_HOC" && (
                <div className="admin-grid-2 admin-field">
                  <div>
                    <label>HLV *</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={baiDangSua.hlv}
                      onChange={(e) => setBaiDangSua({ ...baiDangSua, hlv: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>SĐT *</label>
                    <input
                      type="tel"
                      className="admin-input"
                      value={baiDangSua.sdt}
                      onChange={(e) => setBaiDangSua({ ...baiDangSua, sdt: e.target.value })}
                    />
                  </div>
                </div>
              )}
              {baiDangSua.category === "SU_KIEN" && (
                <div className="admin-field">
                  <label>Chọn sân tổ chức</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                    {dsSan.map((s) => {
                      const daChon = (baiDangSua.sanChon || []).includes(s.courtName);
                      return (
                        <button
                          key={s.courtId}
                          type="button"
                          onClick={() => toggleChonSanSuaSuKien(s.courtName)}
                          className="admin-btn"
                          style={{
                            border: daChon ? "1.5px solid #0b7a38" : "1px solid #d1d5db",
                            background: daChon ? "#dcfce7" : "#f9fafb",
                            color: daChon ? "#0b7a38" : "#374151",
                          }}
                        >
                          {daChon ? "✓ " : "+ "}
                          {s.courtName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="admin-field">
                <label>Hashtag</label>
                <input
                  type="text"
                  className="admin-input"
                  value={baiDangSua.hashtagLine}
                  onChange={(e) =>
                    setBaiDangSua({ ...baiDangSua, hashtagLine: e.target.value })
                  }
                />
              </div>
              <div className="admin-field last">
                <label>Ghi chú / Thể lệ / Quyền lợi</label>
                <textarea
                  rows="3"
                  className="admin-input"
                  value={baiDangSua.ghiChu}
                  onChange={(e) => setBaiDangSua({ ...baiDangSua, ghiChu: e.target.value })}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button
                  type="button"
                  className="admin-btn"
                  style={{ background: "#e5e7eb", color: "#374151" }}
                  onClick={() => setBaiDangSua(null)}
                >
                  Hủy
                </button>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={dangLuu}>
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

function AdminDashboard({ nguoiDung, dangXuat, chuyenTrang }) {
  const API_ADMIN = "http://localhost:8080/api/admin";

  const [tab, setTab] = React.useState("tongquan");
  const [dangTai, setDangTai] = React.useState(true);
  const [dangLuu, setDangLuu] = React.useState(false);
  const [thongBao, setThongBao] = React.useState(null);

  const [stats, setStats] = React.useState({
    totalRevenue: 0,
    totalBookings: 0,
    pendingBookings: 0,
    totalUsers: 0,
    activeCards: 0,
    activeCourts: 0,
    totalCourts: 0,
  });

  const [branches, setBranches] = React.useState([]);
  const [courts, setCourts] = React.useState([]);
  const [bookings, setBookings] = React.useState([]);
  const [users, setUsers] = React.useState([]);
  const [memberships, setMemberships] = React.useState([]);
  const [promotions, setPromotions] = React.useState([]);
  const [chiNhanhChon, setChiNhanhChon] = React.useState(1);

  const [locTrangThaiDon, setLocTrangThaiDon] = React.useState("ALL");
  const [tuKhoaUser, setTuKhoaUser] = React.useState("");

  const [sanMoi, setSanMoi] = React.useState({
    branchId: 1,
    courtName: "",
    courtType: "Sân Thảm Tiêu Chuẩn",
    imageUrl: "",
  });

  const hienThongBao = React.useCallback((loai, noiDung) => {
    setThongBao({ loai, noiDung });
    setTimeout(() => setThongBao(null), 3000);
  }, []);

  const hienNhan = React.useCallback(
    (noiDung, loai = "success") => {
      hienThongBao(loai === "error" ? "loi" : "thanhcong", noiDung);
    },
    [hienThongBao]
  );

  const taiDuLieuAdmin = React.useCallback(async () => {
    try {
      setDangTai(true);
      const [resStats, resOverview] = await Promise.all([
        fetch(`${API_ADMIN}/stats`),
        fetch(`${API_ADMIN}/overview`),
      ]);

      if (resStats.ok) {
        setStats(await resStats.json());
      }
      if (resOverview.ok) {
        const data = await resOverview.json();
        const dsBranch = data.branches || [];
        setBranches(dsBranch);
        setCourts(data.courts || []);
        setBookings((data.bookings || []).slice().reverse());
        setUsers(data.users || []);
        setMemberships(data.memberships || []);
        setPromotions((data.promotions || []).slice().reverse());

        if (dsBranch.length > 0) {
          setChiNhanhChon((prev) => prev || dsBranch[0].branchId);
          setSanMoi((prev) => ({ ...prev, branchId: prev.branchId || dsBranch[0].branchId }));
        }
      }
    } catch {
      hienThongBao("loi", "Không kết nối được tới API Admin Backend!");
    } finally {
      setDangTai(false);
    }
  }, [API_ADMIN, hienThongBao]);

  React.useEffect(() => {
    taiDuLieuAdmin();
  }, [taiDuLieuAdmin]);

  const moChinhSuaAnh = (file, callback) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof callback === "function") callback({ src: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const yeuCauXoa = async ({ loai, duLieu }) => {
    if (loai === "noidung" && duLieu?.itemId) {
      try {
        setDangLuu(true);
        const res = await fetch(`${API_ADMIN}/promotions/${duLieu.itemId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error();
        hienThongBao("thanhcong", "Đã xóa bài đăng!");
        await taiDuLieuAdmin();
      } catch {
        hienThongBao("loi", "Xóa bài đăng thất bại!");
      } finally {
        setDangLuu(false);
      }
    }
  };

  const tenChiNhanh = (branchId) =>
    branches.find((b) => b.branchId === branchId)?.branchName || `Chi nhánh #${branchId}`;

  const tenSan = (courtId) =>
    courts.find((c) => c.courtId === courtId)?.courtName || `Sân #${courtId}`;

  const thongTinUser = (userId) => users.find((u) => u.userId === userId);
  const theCuaUser = (userId) => memberships.find((m) => m.userId === userId);

  const capNhatDon = async (bookingId, bookingStatus, paymentStatus) => {
    try {
      const res = await fetch(`${API_ADMIN}/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingStatus, paymentStatus }),
      });
      if (!res.ok) throw new Error();
      hienThongBao("thanhcong", `Đã cập nhật đơn #${bookingId}`);
      taiDuLieuAdmin();
    } catch {
      hienThongBao("loi", "Cập nhật trạng thái đơn thất bại!");
    }
  };

  const doiTrangThaiBaoTri = async (court) => {
    try {
      const res = await fetch(`${API_ADMIN}/courts/${court.courtId}/maintenance`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isMaintenance: !court.isMaintenance }),
      });
      if (!res.ok) throw new Error();
      hienThongBao(
        "thanhcong",
        `Đã chuyển "${court.courtName}" sang ${!court.isMaintenance ? "Bảo trì" : "Hoạt động"}`
      );
      taiDuLieuAdmin();
    } catch {
      hienThongBao("loi", "Không thể đổi trạng thái sân!");
    }
  };

  const themSanMoi = async (e) => {
    e.preventDefault();
    if (!sanMoi.courtName.trim()) {
      hienThongBao("loi", "Vui lòng nhập tên sân!");
      return;
    }
    try {
      const res = await fetch(`${API_ADMIN}/courts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId: Number(sanMoi.branchId),
          courtName: sanMoi.courtName.trim(),
          courtType: sanMoi.courtType,
          imageUrl: sanMoi.imageUrl.trim() || null,
          isMaintenance: false,
        }),
      });
      if (!res.ok) throw new Error();
      setSanMoi((prev) => ({ ...prev, courtName: "", imageUrl: "" }));
      hienThongBao("thanhcong", "Thêm sân mới thành công!");
      taiDuLieuAdmin();
    } catch {
      hienThongBao("loi", "Thêm sân mới thất bại!");
    }
  };

  const doiRoleUser = async (userId, roleMoi) => {
    try {
      const res = await fetch(`${API_ADMIN}/users/${userId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: roleMoi }),
      });
      if (!res.ok) throw new Error();
      hienThongBao("thanhcong", `Đã đổi quyền tài khoản #${userId} thành ${roleMoi}`);
      taiDuLieuAdmin();
    } catch {
      hienThongBao("loi", "Không thể cập nhật quyền tài khoản!");
    }
  };

  const donDaLoc = bookings.filter((b) =>
    locTrangThaiDon === "ALL" ? true : b.bookingStatus === locTrangThaiDon
  );

  const userDaLoc = users.filter((u) => {
    const q = tuKhoaUser.trim().toLowerCase();
    if (!q) return true;
    return (
      String(u.fullName || "").toLowerCase().includes(q) ||
      String(u.phoneNumber || "").includes(q) ||
      String(u.email || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-page">
      {thongBao && (
        <div className={`admin-toast ${thongBao.loai}`}>
          {thongBao.loai === "thanhcong" ? "✓ " : "⚠ "}
          {thongBao.noiDung}
        </div>
      )}

      <header className="admin-header">
        <div className="admin-brand">
          <span className="admin-brand-icon">🏸</span>
          <div>
            <h2>SMASHZONE ADMIN</h2>
            <small>Hệ thống quản trị sân cầu lông & hội viên</small>
          </div>
        </div>

        <div className="admin-header-actions">
          <span className="admin-greeting">
            Xin chào, <b>{nguoiDung?.fullName || "Quản trị viên"}</b>
          </span>
          <button type="button" onClick={taiDuLieuAdmin} className="admin-btn admin-btn-ghost">
            ↻ Làm mới
          </button>
          {typeof chuyenTrang === "function" && (
            <button
              type="button"
              onClick={() => chuyenTrang("trangchu")}
              className="admin-btn admin-btn-white"
            >
              Về trang đặt sân
            </button>
          )}
          {typeof dangXuat === "function" && (
            <button type="button" onClick={dangXuat} className="admin-btn admin-btn-danger">
              Đăng xuất
            </button>
          )}
        </div>
      </header>

      <nav className="admin-nav">
        {[
          { id: "tongquan", label: "📊 Tổng quan" },
          { id: "datlich", label: `📅 Đơn đặt sân (${bookings.length})` },
          { id: "san", label: `🏸 Quản lý sân (${courts.length})` },
          { id: "nguoidung", label: `👥 Khách hàng & Thẻ (${users.length})` },
          { id: "khuyenmai", label: `🎁 Khuyến mãi & Sự kiện (${promotions.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`admin-tab-btn ${tab === item.id ? "active" : ""}`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main className="admin-main">
        {dangTai ? (
          <div className="admin-loading">Đang tải dữ liệu từ SQL Server...</div>
        ) : (
          <>
            {tab === "tongquan" && (
              <div>
                <div className="admin-stats-grid">
                  <div className="admin-card">
                    <small className="admin-stat-label">💰 Tổng doanh thu (Đã thanh toán)</small>
                    <h2 className="admin-stat-value green">
                      {Number(stats.totalRevenue || 0).toLocaleString()} đ
                    </h2>
                  </div>
                  <div className="admin-card">
                    <small className="admin-stat-label">📅 Tổng đơn đặt sân</small>
                    <h2 className="admin-stat-value blue">
                      {stats.totalBookings}{" "}
                      <span className="admin-stat-sub">({stats.pendingBookings} chờ duyệt)</span>
                    </h2>
                  </div>
                  <div className="admin-card">
                    <small className="admin-stat-label">🏸 Sân đang hoạt động</small>
                    <h2 className="admin-stat-value dark">
                      {stats.activeCourts} / {stats.totalCourts} sân
                    </h2>
                  </div>
                  <div className="admin-card">
                    <small className="admin-stat-label">👥 Thành viên / Thẻ hội viên</small>
                    <h2 className="admin-stat-value purple">
                      {stats.totalUsers} user · {stats.activeCards} thẻ
                    </h2>
                  </div>
                </div>

                <div className="admin-card">
                  <h3>🏢 Danh sách chi nhánh hệ thống</h3>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Tên chi nhánh</th>
                          <th>Địa chỉ</th>
                          <th>Giờ mở cửa</th>
                          <th>Hotline</th>
                        </tr>
                      </thead>
                      <tbody>
                        {branches.map((b) => (
                          <tr key={b.branchId}>
                            <td>#{b.branchId}</td>
                            <td>
                              <b>{b.branchName}</b>
                            </td>
                            <td>{b.address}</td>
                            <td>
                              {b.openTime} - {b.closeTime}
                            </td>
                            <td>{b.hotline}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === "datlich" && (
              <div className="admin-card">
                <div className="admin-card-head">
                  <h3>📅 Quản lý lịch đặt sân</h3>
                  <select
                    value={locTrangThaiDon}
                    onChange={(e) => setLocTrangThaiDon(e.target.value)}
                    className="admin-input admin-filter-select"
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="PENDING">Chờ xác nhận (PENDING)</option>
                    <option value="CONFIRMED">Đã xác nhận (CONFIRMED)</option>
                    <option value="COMPLETED">Hoàn thành (COMPLETED)</option>
                    <option value="CANCELLED">Đã hủy (CANCELLED)</option>
                  </select>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Mã</th>
                        <th>Khách hàng</th>
                        <th>Sân</th>
                        <th>Ngày & Giờ</th>
                        <th>Tổng tiền</th>
                        <th>Thanh toán</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {donDaLoc.map((b) => {
                        const u = thongTinUser(b.userId);
                        return (
                          <tr key={b.bookingId}>
                            <td>
                              <b>#{b.bookingId}</b>
                            </td>
                            <td>
                              <div>{u?.fullName || `User #${b.userId}`}</div>
                              <small className="admin-muted">{u?.phoneNumber || ""}</small>
                            </td>
                            <td>{tenSan(b.courtId)}</td>
                            <td>
                              <div>{b.bookingDate}</div>
                              <small className="admin-time-text">
                                {String(b.startTime || "").slice(0, 5)} -{" "}
                                {String(b.endTime || "").slice(0, 5)}
                              </small>
                            </td>
                            <td>
                              <b>{Number(b.finalPrice || 0).toLocaleString()} đ</b>
                            </td>
                            <td>
                              <span
                                className={`admin-badge ${
                                  b.paymentStatus === "PAID" ? "paid" : "unpaid"
                                }`}
                              >
                                {b.paymentStatus || "UNPAID"}
                              </span>
                            </td>
                            <td>
                              <b>{b.bookingStatus}</b>
                            </td>
                            <td className="admin-actions-cell">
                              {b.bookingStatus !== "CONFIRMED" && b.bookingStatus !== "CANCELLED" && (
                                <button
                                  type="button"
                                  className="admin-btn admin-btn-primary"
                                  onClick={() => capNhatDon(b.bookingId, "CONFIRMED", b.paymentStatus)}
                                >
                                  Duyệt
                                </button>
                              )}
                              {b.paymentStatus !== "PAID" && b.bookingStatus !== "CANCELLED" && (
                                <button
                                  type="button"
                                  className="admin-btn admin-btn-blue"
                                  onClick={() => capNhatDon(b.bookingId, "CONFIRMED", "PAID")}
                                >
                                  Thu tiền
                                </button>
                              )}
                              {b.bookingStatus !== "CANCELLED" && (
                                <button
                                  type="button"
                                  className="admin-btn admin-btn-danger"
                                  onClick={() => capNhatDon(b.bookingId, "CANCELLED", b.paymentStatus)}
                                >
                                  Hủy
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "san" && (
              <div className="admin-split-grid">
                <form className="admin-card" onSubmit={themSanMoi}>
                  <h3>➕ Thêm sân mới</h3>
                  <div className="admin-field">
                    <label>Chi nhánh</label>
                    <select
                      value={sanMoi.branchId}
                      onChange={(e) => setSanMoi({ ...sanMoi, branchId: e.target.value })}
                      className="admin-input"
                    >
                      {branches.map((b) => (
                        <option key={b.branchId} value={b.branchId}>
                          {b.branchName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Tên sân *</label>
                    <input
                      type="text"
                      placeholder="VD: Sân 5 - Khu A"
                      value={sanMoi.courtName}
                      onChange={(e) => setSanMoi({ ...sanMoi, courtName: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Loại sân</label>
                    <input
                      type="text"
                      value={sanMoi.courtType}
                      onChange={(e) => setSanMoi({ ...sanMoi, courtType: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div className="admin-field last">
                    <label>Link ảnh sân (tùy chọn)</label>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={sanMoi.imageUrl}
                      onChange={(e) => setSanMoi({ ...sanMoi, imageUrl: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <button type="submit" className="admin-btn admin-btn-primary admin-btn-full">
                    Lưu sân mới
                  </button>
                </form>

                <div className="admin-card">
                  <h3>🏸 Danh sách sân & Trạng thái bảo trì</h3>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Tên sân</th>
                          <th>Chi nhánh</th>
                          <th>Loại sân</th>
                          <th>Trạng thái</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {courts.map((c) => (
                          <tr key={c.courtId}>
                            <td>#{c.courtId}</td>
                            <td>
                              <b>{c.courtName}</b>
                            </td>
                            <td>{tenChiNhanh(c.branchId)}</td>
                            <td>{c.courtType}</td>
                            <td>
                              <span
                                className={`admin-badge ${c.isMaintenance ? "maint" : "ready"}`}
                              >
                                {c.isMaintenance ? "Đang bảo trì" : "Sẵn sàng"}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`admin-btn ${
                                  c.isMaintenance ? "admin-btn-primary" : "admin-btn-warning"
                                }`}
                                onClick={() => doiTrangThaiBaoTri(c)}
                              >
                                {c.isMaintenance ? "Mở lại sân" : "Bật bảo trì"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === "nguoidung" && (
              <div className="admin-card">
                <div className="admin-card-head">
                  <h3>👥 Danh sách người dùng & Hạng thẻ hội viên</h3>
                  <input
                    type="text"
                    placeholder="Tìm tên, SĐT, email..."
                    value={tuKhoaUser}
                    onChange={(e) => setTuKhoaUser(e.target.value)}
                    className="admin-input admin-search-input"
                  />
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Họ tên</th>
                        <th>Số điện thoại</th>
                        <th>Điểm thưởng</th>
                        <th>Thẻ hội viên</th>
                        <th>Phân quyền (Role)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userDaLoc.map((u) => {
                        const card = theCuaUser(u.userId);
                        return (
                          <tr key={u.userId}>
                            <td>#{u.userId}</td>
                            <td>
                              <b>{u.fullName}</b>
                              <div className="admin-muted">{u.email || "—"}</div>
                            </td>
                            <td>{u.phoneNumber}</td>
                            <td>{u.rewardPoints ?? 0} điểm</td>
                            <td>
                              {card ? (
                                <span className="admin-badge unpaid">
                                  {card.cardRank} (Giảm {Math.round((card.discountRate || 0) * 100)}%)
                                </span>
                              ) : (
                                <span className="admin-muted">Chưa có thẻ</span>
                              )}
                            </td>
                            <td>
                              <select
                                value={u.role || "CUSTOMER"}
                                onChange={(e) => doiRoleUser(u.userId, e.target.value)}
                                className="admin-input"
                                style={{ width: 140 }}
                              >
                                <option value="CUSTOMER">CUSTOMER</option>
                                <option value="STAFF">STAFF</option>
                                <option value="ADMIN">ADMIN</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "khuyenmai" && (
              <div>
                {branches.length > 0 && (
                  <div
                    className="admin-card"
                    style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}
                  >
                    <b>Chọn chi nhánh đăng bài:</b>
                    <select
                      className="admin-input"
                      style={{ width: 260 }}
                      value={chiNhanhChon}
                      onChange={(e) => setChiNhanhChon(Number(e.target.value))}
                    >
                      {branches.map((b) => (
                        <option key={b.branchId} value={b.branchId}>
                          {b.branchName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <TabQuanLyNoiDung
                  branchId={chiNhanhChon}
                  dsSan={courts.filter((c) => Number(c.branchId) === Number(chiNhanhChon))}
                  dsNoiDung={promotions}
                  dangLuu={dangLuu}
                  setDangLuu={setDangLuu}
                  hienNhan={hienNhan}
                  taiDuLieuCoSo={taiDuLieuAdmin}
                  moChinhSuaAnh={moChinhSuaAnh}
                  yeuCauXoa={yeuCauXoa}
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}