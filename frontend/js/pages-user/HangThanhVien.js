function HangThanhVien({ theHoiVien, chuyenSangDangKy }) {
  return (
    <div style={{ padding: 20 }}>
      {theHoiVien ? (
        <div
          style={{
            background: "#fff",
            padding: 20,
            borderRadius: 10,
            border: "2px solid #15803d",
            maxWidth: 500,
            margin: "0 auto",
          }}
        >
          <h3 style={{ color: "#15803d" }}>💎 Hạng {theHoiVien.cardRank}</h3>
          <p style={{ marginTop: 8 }}>
            Mã thẻ: <b>{theHoiVien.cardNumber}</b>
          </p>
          <p style={{ marginTop: 4 }}>
            Ưu đãi giảm giá: <b>{theHoiVien.discountRate}%</b> mỗi lần đặt sân
          </p>
          <p style={{ marginTop: 4 }}>
            Ngày cấp: <b>{theHoiVien.issueDate}</b> • Trạng thái: <b>{theHoiVien.status}</b>
          </p>
        </div>
      ) : (
        <div style={{ textAlign: "center", marginTop: 70 }}>
          <p className="rong" style={{ marginTop: 0 }}>
            Bạn chưa tham gia hạng thành viên
          </p>
          <button
            type="button"
            className="btn-xanh"
            style={{ marginTop: 14, padding: "10px 18px", fontSize: 13 }}
            onClick={chuyenSangDangKy}
          >
            Đăng ký gói hội viên ngay
          </button>
        </div>
      )}
    </div>
  );
}