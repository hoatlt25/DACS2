function StaffDashboard({ nguoiDung, dangXuat }) {
  const [tab, setTab] = React.useState("san");
  const [dsSan, setDsSan] = React.useState([]);
  const [dsDon, setDsDon] = React.useState([]);
  const [dsNoiDung, setDsNoiDung] = React.useState([]);
  const [tenCoSo, setTenCoSo] = React.useState("Đang tải thông tin cơ sở...");
  const [diaChiCoSo, setDiaChiCoSo] = React.useState("");
  const [dangLuu, setDangLuu] = React.useState(false);

  const [nhanThongBao, setNhanThongBao] = React.useState(null);
  const [xacNhanXoa, setXacNhanXoa] = React.useState(null);
  const [anhChoCat, setAnhChoCat] = React.useState(null);

  const branchIdCuaStaff = Number(nguoiDung?.branchId || 1);

  const hienNhan = (noiDung, loai = "success") => {
    setNhanThongBao({ noiDung, loai, id: Date.now() });
  };

  React.useEffect(() => {
    if (!nhanThongBao) return;
    const timer = setTimeout(() => setNhanThongBao(null), 3600);
    return () => clearTimeout(timer);
  }, [nhanThongBao]);

  const taiDuLieuCoSo = React.useCallback(async () => {
    try {
      const resBranches = await fetch("http://localhost:8080/api/branches");
      if (resBranches.ok) {
        const branches = await resBranches.json();
        const coSo = branches.find((b) => Number(b.branchId) === branchIdCuaStaff);
        if (coSo) {
          setTenCoSo(coSo.branchName);
          setDiaChiCoSo(coSo.address || "");
        } else {
          setTenCoSo(`Cơ sở #${branchIdCuaStaff}`);
        }
      }
    } catch {
      setTenCoSo(`Cơ sở #${branchIdCuaStaff}`);
    }

    let sanCuaToi = [];
    try {
      const resCourts = await fetch("http://localhost:8080/api/courts");
      if (resCourts.ok) {
        const allCourts = await resCourts.json();
        sanCuaToi = allCourts.filter((c) => Number(c.branchId) === branchIdCuaStaff);
        setDsSan(sanCuaToi);
      }
    } catch (e) {
      console.error("Lỗi gọi /api/courts:", e);
    }

    try {
      const resBookings = await fetch("http://localhost:8080/api/bookings");
      if (resBookings.ok) {
        const allBookings = await resBookings.json();
        const idsSan = sanCuaToi.map((s) => Number(s.courtId));
        const donCoSo = allBookings
          .filter((b) => idsSan.includes(Number(b.courtId)))
          .sort((a, b) => Number(b.bookingId || 0) - Number(a.bookingId || 0));
        setDsDon(donCoSo);
      }
    } catch (e) {
      console.error("Lỗi gọi /api/bookings:", e);
    }

    try {
      const resContents = await fetch("http://localhost:8080/api/contents");
      if (resContents.ok) {
        const allContents = await resContents.json();
        setDsNoiDung(
          allContents
            .filter((item) => Number(item.branchId) === branchIdCuaStaff)
            .sort((a, b) => Number(a.itemId || 0) - Number(b.itemId || 0))
        );
      }
    } catch (e) {
      console.warn("API /api/contents chưa sẵn sàng:", e);
    }
  }, [branchIdCuaStaff]);

  React.useEffect(() => {
    taiDuLieuCoSo();
  }, [taiDuLieuCoSo]);

  const moChinhSuaAnh = (file, onDone) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAnhChoCat({ src: reader.result, onDone });
    reader.readAsDataURL(file);
  };

  const thucHienXoa = async (mucXoa) => {
    setXacNhanXoa(null);
    if (!mucXoa) return;

    if (mucXoa.loai === "san") {
      try {
        const res = await fetch(`http://localhost:8080/api/courts/${mucXoa.duLieu.courtId}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          hienNhan("Không thể xóa sân (đang gắn với lịch đặt cũ)!", "error");
          return;
        }
        hienNhan(`Đã xóa "${mucXoa.duLieu.courtName}" khỏi cơ sở.`);
        taiDuLieuCoSo();
      } catch {
        hienNhan("Lỗi kết nối máy chủ Backend!", "error");
      }
    } else {
      try {
        await fetch(`http://localhost:8080/api/contents/${mucXoa.duLieu.itemId}`, {
          method: "DELETE",
        });
        hienNhan(`Đã xóa bài đăng "${mucXoa.duLieu.title}".`);
        taiDuLieuCoSo();
      } catch {
        hienNhan("Lỗi xóa bài đăng!", "error");
      }
    }
  };

  const soSanHoatDong = dsSan.filter((s) => !s.isMaintenance).length;
  const doanhThuCoSo = dsDon
    .filter((d) => d.bookingStatus !== "CANCELLED")
    .reduce((sum, d) => sum + Number(d.finalPrice || 0), 0);

  return (
    <div className="staff-page">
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
              padding: "0 2px",
            }}
          >
            ✕
          </button>
        </div>
      )}

      <div className="staff-header">
        <div className="staff-header-inner">
          <div>
            <span className="staff-role-badge">🏸 CỔNG QUẢN LÝ CHỦ SÂN (STAFF)</span>
            <h2 className="staff-branch-title">{tenCoSo}</h2>
            {diaChiCoSo && <small className="staff-header-sub">📍 {diaChiCoSo}</small>}
            <small className="staff-header-sub">
              Nhân sự trực: <b>{nguoiDung?.fullName}</b> • SĐT: {nguoiDung?.phoneNumber}
            </small>
          </div>
          <button type="button" className="btn-staff-logout" onClick={dangXuat}>
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="staff-container">
        <div className="staff-stats-grid">
          <div className="staff-stat-card">
            <small>Tổng số sân</small>
            <h3>{dsSan.length} sân</h3>
          </div>
          <div className="staff-stat-card green">
            <small>Đang hoạt động</small>
            <h3>
              {soSanHoatDong} / {dsSan.length} sân
            </h3>
          </div>
          <div className="staff-stat-card yellow">
            <small>Tổng lượt đặt sân</small>
            <h3>{dsDon.length} đơn</h3>
          </div>
          <div className="staff-stat-card blue">
            <small>Doanh thu cơ sở</small>
            <h3>{doanhThuCoSo.toLocaleString()} đ</h3>
          </div>
        </div>

        <div className="staff-tabs">
          <button
            type="button"
            className={"staff-tab-btn" + (tab === "san" ? " active" : "")}
            onClick={() => setTab("san")}
          >
            🏸 Quản lý Sân & Ảnh Sân ({dsSan.length})
          </button>
          <button
            type="button"
            className={"staff-tab-btn" + (tab === "don" ? " active" : "")}
            onClick={() => setTab("don")}
          >
            📅 Lịch Đặt Sân ({dsDon.length})
          </button>
          <button
            type="button"
            className={"staff-tab-btn" + (tab === "noidung" ? " active" : "")}
            onClick={() => setTab("noidung")}
          >
            📢 Sự kiện, Hội viên, Khóa học & Ưu đãi ({dsNoiDung.length})
          </button>
        </div>

        {tab === "san" && (
          <TabQuanLySan
            branchId={branchIdCuaStaff}
            dsSan={dsSan}
            dangLuu={dangLuu}
            setDangLuu={setDangLuu}
            hienNhan={hienNhan}
            taiDuLieuCoSo={taiDuLieuCoSo}
            moChinhSuaAnh={moChinhSuaAnh}
            yeuCauXoa={setXacNhanXoa}
          />
        )}

        {tab === "don" && (
          <TabLichDatSan
            tenCoSo={tenCoSo}
            dsSan={dsSan}
            dsDon={dsDon}
            hienNhan={hienNhan}
            taiDuLieuCoSo={taiDuLieuCoSo}
          />
        )}

        {tab === "noidung" && (
          <TabQuanLyNoiDung
            branchId={branchIdCuaStaff}
            dsSan={dsSan}
            dsNoiDung={dsNoiDung}
            dangLuu={dangLuu}
            setDangLuu={setDangLuu}
            hienNhan={hienNhan}
            taiDuLieuCoSo={taiDuLieuCoSo}
            moChinhSuaAnh={moChinhSuaAnh}
            yeuCauXoa={setXacNhanXoa}
          />
        )}
      </div>

      <ModalXacNhanXoa
        xacNhanXoa={xacNhanXoa}
        onHuy={() => setXacNhanXoa(null)}
        onXacNhan={thucHienXoa}
      />

      {anhChoCat && (
        <ChinhSuaAnhModal
          srcAnh={anhChoCat.src}
          onHuy={() => setAnhChoCat(null)}
          onXacNhan={(kq) => {
            anhChoCat.onDone(kq);
            setAnhChoCat(null);
          }}
        />
      )}
    </div>
  );
}