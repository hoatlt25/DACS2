function HoSoChiTiet({ userTuDb, setUserTuDb, quayLai }) {
  const [tabHoSo, setTabHoSo] = React.useState("tongquan");
  const [dangSua, setDangSua] = React.useState(false);
  const [dangLuu, setDangLuu] = React.useState(false);

  const [hoSoThem, setHoSoThem] = React.useState(() => {
    if (!userTuDb?.userId) return {};
    const luu = localStorage.getItem("hoSo_" + userTuDb.userId);
    return luu
      ? JSON.parse(luu)
      : {
          namSinh: "2007",
          gioiTinh: "Nữ",
          chieuCao: "-",
          canNang: "-",
          ghiChu: "",
          viTri: "Đánh đơn / Đánh đôi",
          trinhDo: "Trung bình - Khá",
          mucTieu: "Nâng cao thể lực & kỹ thuật",
          tanSuat: "3 buổi / tuần",
        };
  });

  // State tạm chứa tất cả dữ liệu khi mở form "Sửa hồ sơ"
  const [formSua, setFormSua] = React.useState({});

  const moFormSua = () => {
    setFormSua({
      fullName: userTuDb?.fullName || "",
      email: userTuDb?.email || "",
      phoneNumber: userTuDb?.phoneNumber || "",
      namSinh: hoSoThem.namSinh || "",
      gioiTinh: hoSoThem.gioiTinh || "Nữ",
      chieuCao: hoSoThem.chieuCao === "-" ? "" : hoSoThem.chieuCao || "",
      canNang: hoSoThem.canNang === "-" ? "" : hoSoThem.canNang || "",
      ghiChu: hoSoThem.ghiChu || "",
      viTri: hoSoThem.viTri || "",
      trinhDo: hoSoThem.trinhDo || "",
      mucTieu: hoSoThem.mucTieu || "",
      tanSuat: hoSoThem.tanSuat || "",
    });
    setDangSua(true);
  };

  const thayDoiO = (truong, giaTri) => {
    setFormSua((prev) => ({ ...prev, [truong]: giaTri }));
  };

  // Lưu toàn bộ thông tin: đẩy thông tin chính xuống SQL Server + lưu thông tin mở rộng
  const luuTatCaHoSo = async (e) => {
    e.preventDefault();
    if (!formSua.fullName.trim()) {
      alert("Họ và tên không được để trống!");
      return;
    }

    try {
      setDangLuu(true);
      const res = await fetch(`http://localhost:8080/api/users/${userTuDb.userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formSua.fullName.trim(),
          email: formSua.email.trim(),
          phoneNumber: formSua.phoneNumber.trim(),
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        alert(msg || "Không cập nhật được thông tin lên máy chủ!");
        return;
      }

      const userMoi = await res.json();
      setUserTuDb(userMoi);
      localStorage.setItem("nguoiDung", JSON.stringify(userMoi));

      const hoSoMoi = {
        namSinh: formSua.namSinh.trim() || "-",
        gioiTinh: formSua.gioiTinh || "Khác",
        chieuCao: formSua.chieuCao.trim() || "-",
        canNang: formSua.canNang.trim() || "-",
        ghiChu: formSua.ghiChu.trim(),
        viTri: formSua.viTri.trim() || "-",
        trinhDo: formSua.trinhDo.trim() || "-",
        mucTieu: formSua.mucTieu.trim() || "-",
        tanSuat: formSua.tanSuat.trim() || "-",
      };

      setHoSoThem(hoSoMoi);
      localStorage.setItem("hoSo_" + userTuDb.userId, JSON.stringify(hoSoMoi));

      setDangSua(false);
      alert("Đã cập nhật hồ sơ thành công!");
    } catch {
      alert("Lỗi kết nối tới máy chủ Backend!");
    } finally {
      setDangLuu(false);
    }
  };

  return (
    <div className="trang-hoso">
      <div className="hoso-banner">
        <div className="hoso-top-bar">
          <button type="button" className="btn-tron-den" onClick={quayLai}>
            ‹
          </button>

          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn-sua-hoso-chinh" onClick={moFormSua}>
              ✏️ Sửa hồ sơ
            </button>
            <button type="button" className="btn-tron-den" onClick={() => alert("Đổi ảnh bìa")}>
              📷
            </button>
          </div>
        </div>

        <div className="hoso-the-chinh">
          <div className="hoso-hang-tren">
            <div className="hoso-avatar-lon">
              🏸
              <span className="hoso-cam-nho">📷</span>
            </div>
            <div>
              <div className="hoso-ten-dong">
                <h2>{userTuDb?.fullName || "Người dùng"}</h2>
              </div>
              <div className="hoso-email-pill">
                ✉️ {userTuDb?.email || "Chưa cập nhật email"}
              </div>
            </div>
          </div>

          <div className="hoso-ba-cot">
            <div>
              <small>📞 Điện thoại</small>
              <b>{userTuDb?.phoneNumber || "-"}</b>
            </div>
            <div>
              <small>🎂 Năm sinh</small>
              <b>{hoSoThem.namSinh}</b>
            </div>
            <div>
              <small>⚥ Giới tính</small>
              <b>{hoSoThem.gioiTinh}</b>
            </div>
          </div>
        </div>
      </div>

      <div className="hoso-than">
        {/* FORM CHỈNH SỬA TOÀN BỘ THÔNG TIN (Hiện ra khi bấm "Sửa hồ sơ") */}
        {dangSua ? (
          <form className="hoso-hop-trang form-sua-hoso" onSubmit={luuTatCaHoSo}>
            <div className="hoso-muc-header">
              <h3>Chỉnh sửa tất cả thông tin hồ sơ</h3>
              <button
                type="button"
                className="btn-sua-nho"
                onClick={() => setDangSua(false)}
                title="Đóng"
              >
                ✕
              </button>
            </div>

            <p className="nhom-sua-tieu-de">1. Thông tin tài khoản</p>
            <div className="luoi-2-cot-sua">
              <div>
                <label>Họ và tên (*)</label>
                <input
                  type="text"
                  value={formSua.fullName}
                  onChange={(e) => thayDoiO("fullName", e.target.value)}
                  required
                />
              </div>
              <div>
                <label>Số điện thoại</label>
                <input
                  type="text"
                  value={formSua.phoneNumber}
                  onChange={(e) => thayDoiO("phoneNumber", e.target.value)}
                />
              </div>
              <div>
                <label>Email</label>
                <input
                  type="email"
                  value={formSua.email}
                  onChange={(e) => thayDoiO("email", e.target.value)}
                />
              </div>
              <div>
                <label>Năm sinh</label>
                <input
                  type="text"
                  value={formSua.namSinh}
                  onChange={(e) => thayDoiO("namSinh", e.target.value)}
                />
              </div>
              <div>
                <label>Giới tính</label>
                <select
                  value={formSua.gioiTinh}
                  onChange={(e) => thayDoiO("gioiTinh", e.target.value)}
                >
                  <option value="Nữ">Nữ</option>
                  <option value="Nam">Nam</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>
            </div>

            <p className="nhom-sua-tieu-de">2. Thông tin thể chất</p>
            <div className="luoi-2-cot-sua">
              <div>
                <label>Chiều cao (cm)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: 162"
                  value={formSua.chieuCao}
                  onChange={(e) => thayDoiO("chieuCao", e.target.value)}
                />
              </div>
              <div>
                <label>Cân nặng (kg)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: 50"
                  value={formSua.canNang}
                  onChange={(e) => thayDoiO("canNang", e.target.value)}
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label>Ghi chú đặc biệt</label>
                <input
                  type="text"
                  placeholder="Tiền sử chấn thương, tay thuận..."
                  value={formSua.ghiChu}
                  onChange={(e) => thayDoiO("ghiChu", e.target.value)}
                />
              </div>
            </div>

            <p className="nhom-sua-tieu-de">3. Cá nhân hoá</p>
            <div className="luoi-2-cot-sua">
              <div>
                <label>Vị trí yêu thích</label>
                <input
                  type="text"
                  value={formSua.viTri}
                  onChange={(e) => thayDoiO("viTri", e.target.value)}
                />
              </div>
              <div>
                <label>Môn thể thao và trình độ</label>
                <input
                  type="text"
                  value={formSua.trinhDo}
                  onChange={(e) => thayDoiO("trinhDo", e.target.value)}
                />
              </div>
              <div>
                <label>Mục tiêu</label>
                <input
                  type="text"
                  value={formSua.mucTieu}
                  onChange={(e) => thayDoiO("mucTieu", e.target.value)}
                />
              </div>
              <div>
                <label>Tần suất chơi</label>
                <input
                  type="text"
                  value={formSua.tanSuat}
                  onChange={(e) => thayDoiO("tanSuat", e.target.value)}
                />
              </div>
            </div>

            <div className="hang-nut-sua">
              <button
                type="button"
                className="btn-huy-sua"
                onClick={() => setDangSua(false)}
              >
                Hủy
              </button>
              <button type="submit" className="btn-luu-sua" disabled={dangLuu}>
                {dangLuu ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="hoso-tabs">
              <button
                type="button"
                className={"hoso-tab" + (tabHoSo === "tongquan" ? " active" : "")}
                onClick={() => setTabHoSo("tongquan")}
              >
                Tổng quan
              </button>
              <button
                type="button"
                className={"hoso-tab" + (tabHoSo === "lienket" ? " active" : "")}
                onClick={() => setTabHoSo("lienket")}
              >
                Liên kết
              </button>
            </div>

            {tabHoSo === "tongquan" ? (
              <div className="hoso-hop-trang">
                <div className="hoso-muc-header">
                  <h3>Thông tin thể chất</h3>
                  <button type="button" className="btn-sua-nho" onClick={moFormSua}>
                    📝
                  </button>
                </div>

                <div className="hoso-the-chat-grid">
                  <div>
                    <small>📏 Chiều cao (cm)</small>
                    <b>{hoSoThem.chieuCao}</b>
                  </div>
                  <div className="vach-ngan">
                    <small>⚖️ Cân nặng (kg)</small>
                    <b>{hoSoThem.canNang}</b>
                  </div>
                </div>

                <div className="hoso-dong-info">
                  <span>📋 Ghi chú đặc biệt</span>
                  <b>{hoSoThem.ghiChu || "-"}</b>
                </div>

                <div className="hoso-muc-header" style={{ marginTop: 18 }}>
                  <h3>Cá nhân hoá</h3>
                  <button type="button" className="btn-sua-nho" onClick={moFormSua}>
                    📝
                  </button>
                </div>

                <div className="hoso-dong-info">
                  <span>📍 Vị trí yêu thích</span>
                  <b>{hoSoThem.viTri}</b>
                </div>
                <div className="hoso-dong-info">
                  <span>🏆 Môn thể thao và trình độ</span>
                  <b>{hoSoThem.trinhDo}</b>
                </div>
                <div className="hoso-dong-info">
                  <span>🎯 Mục tiêu</span>
                  <b>{hoSoThem.mucTieu}</b>
                </div>
                <div className="hoso-dong-info">
                  <span>📅 Tần suất chơi</span>
                  <b>{hoSoThem.tanSuat}</b>
                </div>
              </div>
            ) : (
              <div className="hoso-hop-trang">
                <div className="hoso-dong-info">
                  <span>🔗 Email liên kết</span>
                  <b style={{ color: "#15803d" }}>{userTuDb?.email || "Chưa có"}</b>
                </div>
                <div className="hoso-dong-info">
                  <span>📱 Số điện thoại xác thực</span>
                  <b style={{ color: "#15803d" }}>{userTuDb?.phoneNumber}</b>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}