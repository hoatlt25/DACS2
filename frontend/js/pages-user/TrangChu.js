function TrangChu({ daDangNhap, nguoiDung, chuyenTrang }) {
  const [tuKhoa, setTuKhoa] = React.useState("");
  const [chiLocYeuThich, setChiLocYeuThich] = React.useState(false);
  const [dsYeuThich, setDsYeuThich] = React.useState([]);
  const [dsCoSo, setDsCoSo] = React.useState([]);
  const [duLieuDatLich, setDuLieuDatLich] = React.useState(null);
  const [hienThongBaoDangNhap, setHienThongBaoDangNhap] = React.useState(false);

  const duLieuCoSoMacDinh = [
    {
      branchId: 1,
      branchName: "SmashZone - Cơ sở Hải Châu",
      address: "123 Nguyễn Văn Linh, Hải Châu, Đà Nẵng",
      openHours: "05:00 - 23:00",
      hotline: "0905123456",
      courts: [
        { courtId: 1, courtName: "Sân 1", type: "Thảm tiêu chuẩn", hours: "05:00 - 23:00", isMaintenance: false },
        { courtId: 2, courtName: "Sân 2", type: "Thảm tiêu chuẩn", hours: "05:00 - 23:00", isMaintenance: false },
        { courtId: 3, courtName: "Sân 3", type: "Sân VIP thi đấu", hours: "05:00 - 23:00", isMaintenance: true },
        { courtId: 4, courtName: "Sân 4", type: "Thảm tiêu chuẩn", hours: "05:00 - 23:00", isMaintenance: false },
      ],
    },
    {
      branchId: 2,
      branchName: "SmashZone - Cơ sở Ngũ Hành Sơn",
      address: "456 Nam Kỳ Khởi Nghĩa, Ngũ Hành Sơn, Đà Nẵng",
      openHours: "05:00 - 23:00",
      hotline: "0905654321",
      courts: [
        { courtId: 5, courtName: "Sân 1", type: "Thảm tiêu chuẩn", hours: "05:00 - 23:00", isMaintenance: false },
        { courtId: 6, courtName: "Sân 2", type: "Sân VIP thi đấu", hours: "05:00 - 23:00", isMaintenance: false },
      ],
    },
  ];

  // Tải danh sách cơ sở & tự động ghép danh sách sân tương ứng
  React.useEffect(() => {
    fetch("http://localhost:8080/api/branches")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(async (data) => {
        if (Array.isArray(data) && data.length > 0) {
          let tatCaSan = [];
          try {
            const resCourts = await fetch("http://localhost:8080/api/courts");
            if (resCourts.ok) tatCaSan = await resCourts.json();
          } catch {}

          const daGhepSan = data.map((cs, index) => {
            const sanCuaCoSo =
              cs.courts && cs.courts.length > 0
                ? cs.courts
                : tatCaSan.filter(
                    (s) =>
                      Number(s.branchId) === Number(cs.branchId) ||
                      Number(s.branch?.branchId) === Number(cs.branchId)
                  );

            return {
              ...cs,
              courts:
                sanCuaCoSo.length > 0
                  ? sanCuaCoSo
                  : duLieuCoSoMacDinh[index]?.courts || duLieuCoSoMacDinh[0].courts,
            };
          });
          setDsCoSo(daGhepSan);
        } else {
          setDsCoSo(duLieuCoSoMacDinh);
        }
      })
      .catch(() => {
        setDsCoSo(duLieuCoSoMacDinh);
      });
  }, []);

  const ngayHienTaiText = React.useMemo(() => {
    const thu = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    return `${thu[now.getDay()]}, ${dd}/${mm}/${yyyy}`;
  }, []);

  const toggleYeuThich = (courtId) => {
    setDsYeuThich((prev) =>
      prev.includes(courtId) ? prev.filter((id) => id !== courtId) : [...prev, courtId]
    );
  };

  // Bấm nút ĐẶT LỊCH trên thẻ sân
  const moTrangDatLich = (cs, san) => {
    if (!daDangNhap) {
      setHienThongBaoDangNhap(true);
      return;
    }
    setDuLieuDatLich({ coSo: cs, san });
  };

  if (duLieuDatLich) {
    return (
      <DatLichTrucQuan
        coSo={duLieuDatLich.coSo}
        sanMacDinh={duLieuDatLich.san}
        nguoiDung={nguoiDung}
        quayLai={() => setDuLieuDatLich(null)}
        hoanTatDatSan={() => {
          setDuLieuDatLich(null);
          chuyenTrang("taikhoan");
        }}
      />
    );
  }

  const dsCoSoDaLoc = dsCoSo.filter((cs) => {
    const key = tuKhoa.trim().toLowerCase();
    if (!key) return true;
    return (
      cs.branchName.toLowerCase().includes(key) ||
      cs.address.toLowerCase().includes(key)
    );
  });

  return (
    <div className="trang-chu-wrap" style={{ paddingBottom: 90, background: "#f3f6f4", minHeight: "100vh" }}>
      {/* Header xanh lá chào người dùng */}
      <div
        className="tc-header-green"
        style={{
          background: "linear-gradient(135deg, #0b6e31, #16a34a)",
          color: "#fff",
          padding: "16px 22px 28px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              onClick={() => chuyenTrang(daDangNhap ? "taikhoan" : "dangnhap")}
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                border: "2px solid rgba(255,255,255,0.8)",
                background: "rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              🏸
            </div>

            <div>
              <small style={{ opacity: 0.9, fontSize: 13, display: "block" }}>{ngayHienTaiText}</small>
              {daDangNhap && nguoiDung?.fullName ? (
                <h3 style={{ margin: "2px 0 0", fontSize: 18 }}>{nguoiDung.fullName}</h3>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                  <button
                    type="button"
                    onClick={() => chuyenTrang("dangnhap")}
                    style={{
                      background: "#ffffff",
                      color: "#0b6e31",
                      border: "none",
                      borderRadius: 8,
                      padding: "6px 14px",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
                    }}
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => chuyenTrang("dangki")}
                    style={{
                      background: "rgba(255,255,255,0.16)",
                      color: "#ffffff",
                      border: "1.5px solid rgba(255,255,255,0.85)",
                      borderRadius: 8,
                      padding: "5px 14px",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Đăng ký
                  </button>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: 14, fontSize: 20 }}>
            <span style={{ cursor: "pointer" }} onClick={() => chuyenTrang("khampha")} title="Tin nhắn & Khám phá">
              💬
            </span>
            <span
              style={{ cursor: "pointer" }}
              onClick={() => (daDangNhap ? chuyenTrang("taikhoan") : setHienThongBaoDangNhap(true))}
              title="Thông báo"
            >
              🔔
            </span>
          </div>
        </div>
      </div>

      {/* Thanh tìm kiếm & nút chức năng nổi */}
      <div style={{ padding: "0 18px", marginTop: -18 }}>
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: "10px 16px",
            boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <input
            type="text"
            placeholder="Tìm kiếm cơ sở, địa chỉ..."
            value={tuKhoa}
            onChange={(e) => setTuKhoa(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              flex: 1,
              minWidth: 200,
              fontSize: 14,
            }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 13.5, fontWeight: 600 }}>
            <span style={{ cursor: "pointer", color: "#1f2937" }} onClick={() => chuyenTrang("bando")}>
              🗺️ Bản đồ
            </span>
            <span
              style={{ cursor: "pointer", color: "#1f2937" }}
              onClick={() => (daDangNhap ? chuyenTrang("taikhoan") : setHienThongBaoDangNhap(true))}
            >
              📅 Sân đã đặt
            </span>
            <span
              style={{
                cursor: "pointer",
                color: chiLocYeuThich ? "#dc2626" : "#1f2937",
              }}
              onClick={() => setChiLocYeuThich(!chiLocYeuThich)}
            >
              {chiLocYeuThich ? "♥ Đang lọc yêu thích" : "♥ Yêu thích"}
            </span>
          </div>
        </div>
      </div>

      {/* Danh sách từng cơ sở và lưới sân */}
      <div style={{ padding: "18px 20px" }}>
        {dsCoSoDaLoc.map((cs) => {
          const danhSachSanHienThi = (cs.courts || []).filter((san) =>
            chiLocYeuThich ? dsYeuThich.includes(san.courtId) : true
          );

          if (chiLocYeuThich && danhSachSanHienThi.length === 0) return null;

          return (
            <div key={cs.branchId} style={{ marginBottom: 26 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 14,
                  marginBottom: 14,
                  fontSize: 13,
                  color: "#4b5563",
                }}
              >
                <b style={{ fontSize: 16, color: "#0b6e31" }}>{cs.branchName}</b>
                <span>📍 {cs.address}</span>
                <span>🕒 {cs.openHours || "05:00 - 23:00"}</span>
                <span>📞 {cs.hotline || "0905123456"}</span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                  gap: 16,
                }}
              >
                {danhSachSanHienThi.map((san) => {
                  const baoTri =
                    san.isMaintenance === true ||
                    san.is_maintenance === true ||
                    san.maintenance === true ||
                    String(san.status || "").toUpperCase() === "MAINTENANCE";
                  const daThich = dsYeuThich.includes(san.courtId);
                  const loaiSan = san.courtType || san.type || "Thảm tiêu chuẩn";

                  return (
                    <div
                      key={san.courtId}
                      style={{
                        background: "#fff",
                        borderRadius: 14,
                        overflow: "hidden",
                        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
                      }}
                    >
                      <div
                        style={{
                          height: 130,
                          background: san.imageUrl
                            ? `linear-gradient(to bottom, rgba(0,0,0,0.28), rgba(0,0,0,0.08)), url("${san.imageUrl}") center/cover no-repeat`
                            : "linear-gradient(135deg, #0b6e31, #22c55e)",
                          padding: "10px 12px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        <div style={{ display: "flex", gap: 6 }}>
                          <span
                            style={{
                              background: "#22c55e",
                              color: "#fff",
                              fontSize: 11,
                              fontWeight: 700,
                              padding: "3px 10px",
                              borderRadius: 12,
                            }}
                          >
                            Đơn ngày
                          </span>
                          <span
                            style={{
                              background: "#f472b6",
                              color: "#fff",
                              fontSize: 11,
                              fontWeight: 700,
                              padding: "3px 10px",
                              borderRadius: 12,
                            }}
                          >
                            {loaiSan}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleYeuThich(san.courtId)}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: "50%",
                            border: "none",
                            background: "#fff",
                            color: daThich ? "#dc2626" : "#6b7280",
                            fontSize: 15,
                            cursor: "pointer",
                          }}
                        >
                          {daThich ? "♥" : "♡"}
                        </button>
                      </div>

                      <div
                        style={{
                          padding: "14px 16px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <span style={{ fontSize: 22 }}>🏸</span>
                          <div>
                            <b style={{ display: "block", fontSize: 15, color: "#111827" }}>
                              {san.courtName}
                            </b>
                            <small style={{ color: "#6b7280", fontSize: 12 }}>
                              🕒 {san.hours || "05:00 - 23:00"}
                            </small>
                          </div>
                        </div>

                        {baoTri ? (
                          <button
                            type="button"
                            disabled
                            style={{
                              background: "#9ca3af",
                              color: "#fff",
                              border: "none",
                              borderRadius: 8,
                              padding: "8px 14px",
                              fontSize: 12.5,
                              fontWeight: 700,
                              cursor: "not-allowed",
                            }}
                          >
                            BẢO TRÌ
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => moTrangDatLich(cs, san)}
                            style={{
                              background: "#f5c242",
                              color: "#fff",
                              border: "none",
                              borderRadius: 8,
                              padding: "8px 16px",
                              fontSize: 12.5,
                              fontWeight: 800,
                              cursor: "pointer",
                            }}
                          >
                            ĐẶT LỊCH
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* HỘP THÔNG BÁO YÊU CẦU ĐĂNG NHẬP (THAY CHO POPUP TRÌNH DUYỆT) */}
      {hienThongBaoDangNhap && (
        <div
          onClick={() => setHienThongBaoDangNhap(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.45)",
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
              background: "#ffffff",
              borderRadius: 16,
              padding: "22px 24px",
              width: "100%",
              maxWidth: 380,
              textAlign: "center",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.2)",
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                background: "#dcfce7",
                color: "#0b7a38",
                fontSize: 26,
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
            <p style={{ margin: "0 0 18px", fontSize: 14, color: "#4b5563", lineHeight: 1.5 }}>
              Vui lòng đăng nhập để đặt lịch sân!
            </p>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => {
                  setHienThongBaoDangNhap(false);
                  chuyenTrang("dangnhap");
                }}
                style={{
                  flex: 1,
                  background: "#0b7a38",
                  color: "#ffffff",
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
                  setHienThongBaoDangNhap(false);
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

            <button
              type="button"
              onClick={() => setHienThongBaoDangNhap(false)}
              style={{
                marginTop: 12,
                background: "none",
                border: "none",
                color: "#6b7280",
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              Đóng thông báo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}