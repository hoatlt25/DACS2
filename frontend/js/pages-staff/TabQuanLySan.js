function TabQuanLySan({
  branchId,
  dsSan,
  dangLuu,
  setDangLuu,
  hienNhan,
  taiDuLieuCoSo,
  moChinhSuaAnh,
  yeuCauXoa,
}) {
  const [courtName, setCourtName] = React.useState("");
  const [courtType, setCourtType] = React.useState("Thảm tiêu chuẩn");
  const [imageUrl, setImageUrl] = React.useState("");
  const [sanDangSua, setSanDangSua] = React.useState(null);

  const themSanMoi = async (e) => {
    e.preventDefault();
    if (!courtName.trim()) {
      hienNhan("Vui lòng nhập tên sân (VD: Sân 5)!", "error");
      return;
    }
    try {
      setDangLuu(true);
      const res = await fetch("http://localhost:8080/api/courts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId,
          courtName: courtName.trim(),
          courtType,
          isMaintenance: false,
          imageUrl,
        }),
      });
      if (!res.ok) {
        hienNhan("Thêm sân thất bại!", "error");
        return;
      }
      hienNhan(`Đã thêm thành công "${courtName.trim()}"!`);
      setCourtName("");
      setImageUrl("");
      taiDuLieuCoSo();
    } catch {
      hienNhan("Lỗi kết nối máy chủ Backend!", "error");
    } finally {
      setDangLuu(false);
    }
  };

  const luuChinhSuaSan = async (e) => {
    e.preventDefault();
    if (!sanDangSua?.courtName?.trim()) {
      hienNhan("Tên sân không được để trống!", "error");
      return;
    }
    try {
      setDangLuu(true);
      const res = await fetch(`http://localhost:8080/api/courts/${sanDangSua.courtId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courtName: sanDangSua.courtName.trim(),
          courtType: sanDangSua.courtType,
          imageUrl: sanDangSua.imageUrl || "",
          isMaintenance: Boolean(sanDangSua.isMaintenance),
        }),
      });
      if (!res.ok) {
        hienNhan("Cập nhật thông tin sân thất bại!", "error");
        return;
      }
      hienNhan("Đã cập nhật thông tin sân thành công!");
      setSanDangSua(null);
      taiDuLieuCoSo();
    } catch {
      hienNhan("Lỗi kết nối máy chủ Backend!", "error");
    } finally {
      setDangLuu(false);
    }
  };

  const doiBaoTri = async (san) => {
    try {
      const res = await fetch(`http://localhost:8080/api/courts/${san.courtId}/maintenance`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isMaintenance: !san.isMaintenance }),
      });
      if (!res.ok) {
        hienNhan("Không cập nhật được trạng thái sân!", "error");
        return;
      }
      hienNhan(
        !san.isMaintenance
          ? `Đã chuyển "${san.courtName}" sang Bảo trì.`
          : `Đã mở lại "${san.courtName}" hoạt động.`
      );
      taiDuLieuCoSo();
    } catch {
      hienNhan("Lỗi kết nối máy chủ Backend!", "error");
    }
  };

  return (
    <>
      <div className="staff-card">
        <h3 className="staff-card-title">➕ Thêm Sân Mới Vào Cơ Sở</h3>
        <form className="staff-form-grid" onSubmit={themSanMoi}>
          <div className="staff-field">
            <label>Tên sân *</label>
            <input
              type="text"
              className="staff-input"
              placeholder="VD: Sân 5"
              value={courtName}
              onChange={(e) => setCourtName(e.target.value)}
            />
          </div>

          <div className="staff-field">
            <label>Loại thảm / sân</label>
            <select
              className="staff-select"
              value={courtType}
              onChange={(e) => setCourtType(e.target.value)}
            >
              <option value="Thảm tiêu chuẩn">Thảm tiêu chuẩn</option>
              <option value="Sân VIP thi đấu">Sân VIP thi đấu</option>
              <option value="Sân tập luyện">Sân tập luyện</option>
            </select>
          </div>

          <div className="staff-field">
            <label>Ảnh thực tế của sân</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                moChinhSuaAnh(e.target.files?.[0], (kq) => setImageUrl(kq.src))
              }
            />
          </div>

          {imageUrl && (
            <div className="staff-preview-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <small style={{ color: "#6b7280" }}>Ảnh sân đã chọn:</small>
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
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
              <img src={imageUrl} alt="Xem trước sân" />
            </div>
          )}

          <div className="staff-form-actions">
            <button type="submit" className="btn-staff-primary" disabled={dangLuu}>
              {dangLuu ? "Đang lưu..." : "Lưu sân mới"}
            </button>
          </div>
        </form>
      </div>

      {dsSan.length === 0 ? (
        <div className="staff-card" style={{ textAlign: "center", color: "#6b7280" }}>
          Cơ sở này chưa có sân nào trong hệ thống. Bạn hãy dùng form phía trên để tạo sân mới nhé!
        </div>
      ) : (
        <div className="staff-courts-grid">
          {dsSan.map((san) => (
            <div key={san.courtId} className="staff-court-card">
              <div
                className="staff-court-banner"
                style={
                  san.imageUrl
                    ? {
                        backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.25), rgba(0,0,0,0.05)), url("${san.imageUrl}")`,
                      }
                    : undefined
                }
              >
                <span className="staff-court-type">{san.courtType || "Thảm tiêu chuẩn"}</span>
                <span
                  className={"staff-court-status " + (san.isMaintenance ? "maintenance" : "active")}
                >
                  {san.isMaintenance ? "Đang bảo trì" : "Hoạt động"}
                </span>
              </div>

              <div className="staff-court-body">
                <h4>{san.courtName}</h4>
                <div className="staff-court-actions">
                  <button
                    type="button"
                    className="btn-court-toggle"
                    style={{ background: "#eff6ff", color: "#1d4ed8", borderColor: "#bfdbfe" }}
                    onClick={() => setSanDangSua({ ...san })}
                  >
                    ✏️ Sửa
                  </button>
                  <button
                    type="button"
                    className="btn-court-toggle"
                    onClick={() => doiBaoTri(san)}
                  >
                    {san.isMaintenance ? "✅ Mở lại" : "🔧 Bảo trì"}
                  </button>
                  <button
                    type="button"
                    className="btn-court-delete"
                    onClick={() => yeuCauXoa({ loai: "san", duLieu: san })}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {sanDangSua && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
          onClick={() => setSanDangSua(null)}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 22,
              width: "100%",
              maxWidth: 460,
              boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="staff-card-title" style={{ marginBottom: 14 }}>
              ✏️ Chỉnh Sửa Thông Tin Sân
            </h3>
            <form onSubmit={luuChinhSuaSan} style={{ display: "grid", gap: 12 }}>
              <div className="staff-field">
                <label>Tên sân *</label>
                <input
                  type="text"
                  className="staff-input"
                  value={sanDangSua.courtName}
                  onChange={(e) => setSanDangSua({ ...sanDangSua, courtName: e.target.value })}
                />
              </div>

              <div className="staff-field">
                <label>Loại thảm / sân</label>
                <select
                  className="staff-select"
                  value={sanDangSua.courtType || "Thảm tiêu chuẩn"}
                  onChange={(e) => setSanDangSua({ ...sanDangSua, courtType: e.target.value })}
                >
                  <option value="Thảm tiêu chuẩn">Thảm tiêu chuẩn</option>
                  <option value="Sân VIP thi đấu">Sân VIP thi đấu</option>
                  <option value="Sân tập luyện">Sân tập luyện</option>
                </select>
              </div>

              <div className="staff-field">
                <label>Đổi ảnh thực tế của sân</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    moChinhSuaAnh(e.target.files?.[0], (kq) =>
                      setSanDangSua({ ...sanDangSua, imageUrl: kq.src })
                    )
                  }
                />
              </div>

              {sanDangSua.imageUrl && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <small style={{ color: "#6b7280" }}>Ảnh sân hiện tại:</small>
                    <button
                      type="button"
                      onClick={() => setSanDangSua({ ...sanDangSua, imageUrl: "" })}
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
                    src={sanDangSua.imageUrl}
                    alt="Ảnh sân"
                    style={{
                      width: "100%",
                      height: 140,
                      objectFit: "cover",
                      borderRadius: 10,
                      border: "1px solid #d1d5db",
                    }}
                  />
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn-staff-outline"
                  onClick={() => setSanDangSua(null)}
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