function CaiDat({ userTuDb, dangXuat }) {
  const [nhanThongBao, setNhanThongBao] = React.useState(true);
  const [ngonNgu, setNgonNgu] = React.useState("Tiếng Việt");
  const [moFormMatKhau, setMoFormMatKhau] = React.useState(false);
  const [matKhauCu, setMatKhauCu] = React.useState("");
  const [matKhauMoi, setMatKhauMoi] = React.useState("");
  const [xacNhanMatKhau, setXacNhanMatKhau] = React.useState("");
  const [dangXuLy, setDangXuLy] = React.useState(false);

  // Modal xác nhận: "logout" | "delete" | null
  const [xacNhanHanhDong, setXacNhanHanhDong] = React.useState(null);
  // Thông báo kết quả / lỗi: { loai: "success" | "error", noiDung: string } | null
  const [thongBao, setThongBao] = React.useState(null);

  const xuLyDoiMatKhau = async (e) => {
    e.preventDefault();
    if (matKhauMoi.length < 4) {
      setThongBao({ loai: "error", noiDung: "Mật khẩu mới phải từ 4 ký tự trở lên!" });
      return;
    }
    if (matKhauMoi !== xacNhanMatKhau) {
      setThongBao({ loai: "error", noiDung: "Xác nhận mật khẩu mới không khớp!" });
      return;
    }

    try {
      setDangXuLy(true);
      const res = await fetch(`http://localhost:8080/api/users/${userTuDb.userId}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oldPassword: matKhauCu,
          newPassword: matKhauMoi,
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        setThongBao({ loai: "error", noiDung: msg || "Đổi mật khẩu thất bại!" });
        return;
      }

      setMatKhauCu("");
      setMatKhauMoi("");
      setXacNhanMatKhau("");
      setMoFormMatKhau(false);
      setThongBao({ loai: "success", noiDung: "Đổi mật khẩu thành công!" });
    } catch {
      setThongBao({ loai: "error", noiDung: "Không kết nối được tới máy chủ Backend!" });
    } finally {
      setDangXuLy(false);
    }
  };

  const thucHienXoaTaiKhoan = async () => {
    setXacNhanHanhDong(null);
    try {
      const res = await fetch(`http://localhost:8080/api/users/${userTuDb.userId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setThongBao({
          loai: "error",
          noiDung: "Không thể xóa tài khoản (có thể tài khoản đang có dữ liệu ràng buộc)!",
        });
        return;
      }
      setThongBao({ loai: "success", noiDung: "Đã xóa tài khoản!" });
      if (dangXuat) dangXuat();
    } catch {
      setThongBao({ loai: "error", noiDung: "Không kết nối được tới máy chủ Backend!" });
    }
  };

  const thucHienDangXuat = () => {
    setXacNhanHanhDong(null);
    if (dangXuat) dangXuat();
  };

  return (
    <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
      {/* 1. Cài đặt thông báo */}
      <div className="dong-caidat" onClick={() => setNhanThongBao(!nhanThongBao)}>
        <div className="caidat-trai">
          <span className="caidat-icon">🔔</span>
          <span>Cài đặt thông báo</span>
        </div>
        <span style={{ fontSize: 13, fontWeight: 700, color: nhanThongBao ? "#15803d" : "#888" }}>
          {nhanThongBao ? "Đang bật ›" : "Đang tắt ›"}
        </span>
      </div>

      {/* 2. Ngôn ngữ - Tiếng Việt */}
      <div
        className="dong-caidat"
        onClick={() => setNgonNgu(ngonNgu === "Tiếng Việt" ? "English" : "Tiếng Việt")}
      >
        <div className="caidat-trai">
          <span className="caidat-icon">🌐</span>
          <span>Ngôn ngữ - {ngonNgu}</span>
        </div>
        <span className="caidat-mui-ten">›</span>
      </div>

      {/* 3. Đổi mật khẩu */}
      <div className="dong-caidat" onClick={() => setMoFormMatKhau(!moFormMatKhau)}>
        <div className="caidat-trai">
          <span className="caidat-icon">***</span>
          <span>Đổi mật khẩu</span>
        </div>
        <span className="caidat-mui-ten">›</span>
      </div>

      {moFormMatKhau && (
        <form onSubmit={xuLyDoiMatKhau} className="hop-doi-mk">
          <input
            type="password"
            placeholder="Nhập mật khẩu hiện tại"
            value={matKhauCu}
            onChange={(e) => setMatKhauCu(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Nhập mật khẩu mới"
            value={matKhauMoi}
            onChange={(e) => setMatKhauMoi(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Nhập lại mật khẩu mới"
            value={xacNhanMatKhau}
            onChange={(e) => setXacNhanMatKhau(e.target.value)}
            required
          />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button type="button" className="btn-vien2" onClick={() => setMoFormMatKhau(false)}>
              Hủy
            </button>
            <button type="submit" className="btn-xanh" disabled={dangXuLy}>
              {dangXuLy ? "Đang lưu..." : "Lưu mật khẩu"}
            </button>
          </div>
        </form>
      )}

      {/* 4. Đăng xuất tài khoản */}
      <div className="dong-caidat" onClick={() => setXacNhanHanhDong("logout")}>
        <div className="caidat-trai">
          <span className="caidat-icon">🚪</span>
          <span>Đăng xuất tài khoản</span>
        </div>
        <span className="caidat-mui-ten">›</span>
      </div>

      {/* 5. Xóa tài khoản */}
      <div className="dong-caidat nguy-hiem" onClick={() => setXacNhanHanhDong("delete")}>
        <div className="caidat-trai">
          <span className="caidat-icon">🗑️</span>
          <span>Xóa tài khoản</span>
        </div>
        <span className="caidat-mui-ten">›</span>
      </div>

      {/* MODAL XÁC NHẬN ĐĂNG XUẤT / XÓA TÀI KHOẢN */}
      {xacNhanHanhDong && (
        <div
          onClick={() => setXacNhanHanhDong(null)}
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
              maxWidth: 370,
              textAlign: "center",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.2)",
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: xacNhanHanhDong === "delete" ? "#fee2e2" : "#dcfce7",
                color: xacNhanHanhDong === "delete" ? "#dc2626" : "#0b7a38",
                fontSize: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 12px",
              }}
            >
              {xacNhanHanhDong === "delete" ? "🗑️" : "🚪"}
            </div>
            <h3 style={{ margin: "0 0 6px", fontSize: 17, color: "#111827" }}>
              {xacNhanHanhDong === "delete" ? "Xóa tài khoản" : "Đăng xuất tài khoản"}
            </h3>
            <p style={{ margin: "0 0 20px", fontSize: 13.5, color: "#4b5563", lineHeight: 1.5 }}>
              {xacNhanHanhDong === "delete"
                ? "Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản này không? Mọi dữ liệu đặt sân và điểm tích lũy sẽ bị xóa!"
                : "Bạn muốn đăng xuất khỏi tài khoản?"}
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() => setXacNhanHanhDong(null)}
                style={{
                  flex: 1,
                  background: "#f3f4f6",
                  color: "#374151",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={
                  xacNhanHanhDong === "delete" ? thucHienXoaTaiKhoan : thucHienDangXuat
                }
                style={{
                  flex: 1,
                  background: xacNhanHanhDong === "delete" ? "#dc2626" : "#0b7a38",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {xacNhanHanhDong === "delete" ? "Xóa vĩnh viễn" : "Đăng xuất"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL THÔNG BÁO KẾT QUẢ / LỖI */}
      {thongBao && (
        <div
          onClick={() => setThongBao(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 10000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              borderRadius: 16,
              padding: "22px 24px",
              width: "100%",
              maxWidth: 350,
              textAlign: "center",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.2)",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: thongBao.loai === "success" ? "#dcfce7" : "#fee2e2",
                color: thongBao.loai === "success" ? "#0b7a38" : "#dc2626",
                fontSize: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 10px",
              }}
            >
              {thongBao.loai === "success" ? "✓" : "!"}
            </div>
            <p style={{ margin: "0 0 18px", fontSize: 14, color: "#1f2937", lineHeight: 1.5 }}>
              {thongBao.noiDung}
            </p>
            <button
              type="button"
              onClick={() => setThongBao(null)}
              style={{
                width: "100%",
                background: thongBao.loai === "success" ? "#0b7a38" : "#111827",
                color: "#ffffff",
                border: "none",
                borderRadius: 10,
                padding: "10px 14px",
                fontSize: 13.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}