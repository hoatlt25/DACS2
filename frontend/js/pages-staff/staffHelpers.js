const CAU_HINH_HANG_HOI_VIEN = {
  "Bạc": {
    tieuDe: "Hạng Bạc",
    phuDe: "Giảm 5% mọi hóa đơn đặt sân • 6 tháng",
    gia: "199.000đ / 6 tháng",
    thoiGian: "6 tháng kể từ ngày kích hoạt",
    maUuDai: "SILVER5",
    moTa: "Giảm ngay 5% tất cả hóa đơn đặt sân tại cơ sở.",
  },
  "Vàng": {
    tieuDe: "Hạng Vàng",
    phuDe: "Giảm 10% mọi hóa đơn đặt sân • 12 tháng",
    gia: "349.000đ / 1 năm",
    thoiGian: "12 tháng kể từ ngày kích hoạt",
    maUuDai: "GOLD10",
    moTa: "Giảm ngay 10% tất cả hóa đơn đặt sân & ưu tiên khung giờ đẹp.",
  },
  "Kim Cương": {
    tieuDe: "Hạng Kim Cương",
    phuDe: "Giảm 15% mọi hóa đơn đặt sân • 12 tháng",
    gia: "599.000đ / 1 năm",
    thoiGian: "12 tháng kể từ ngày kích hoạt",
    maUuDai: "DIAMOND15",
    moTa: "Giảm ngay 15% tất cả hóa đơn đặt sân & quyền lợi hội viên cao cấp.",
  },
};

function renderHashtagText(text) {
  const chuoi = text || "";
  const parts = chuoi.split(/(#[\p{L}\p{N}_]+)/gu);
  return parts.map((part, idx) => {
    if (part.startsWith("#") && part.length > 1) {
      return (
        <span key={idx} style={{ color: "#0b7a38", fontWeight: 700 }}>
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function ModalXacNhanXoa({ xacNhanXoa, onHuy, onXacNhan }) {
  if (!xacNhanXoa) return null;

  return (
    <div
      onClick={onHuy}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 10500,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: "22px 24px",
          width: "100%",
          maxWidth: 360,
          textAlign: "center",
          boxShadow: "0 12px 32px rgba(0,0,0,0.2)",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "#fee2e2",
            color: "#dc2626",
            fontSize: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 10px",
          }}
        >
          🗑️
        </div>
        <h3 style={{ margin: "0 0 6px", fontSize: 16.5, color: "#111827" }}>
          Xác nhận xóa
        </h3>
        <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "#4b5563", lineHeight: 1.5 }}>
          {xacNhanXoa.loai === "san"
            ? `Bạn muốn xóa "${xacNhanXoa.duLieu.courtName}" khỏi cơ sở?`
            : `Bạn muốn xóa bài đăng "${xacNhanXoa.duLieu.title}"?`}
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            type="button"
            onClick={onHuy}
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
            onClick={() => onXacNhan(xacNhanXoa)}
            style={{
              flex: 1,
              background: "#dc2626",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              padding: "10px 14px",
              fontSize: 13.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
}