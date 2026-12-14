function TabLichDatSan({ tenCoSo, dsSan, dsDon, hienNhan, taiDuLieuCoSo }) {
  const [ngayLocDon, setNgayLocDon] = React.useState("");
  const [moFormDatQuay, setMoFormDatQuay] = React.useState(false);
  const [datQuay, setDatQuay] = React.useState({
    courtId: "",
    bookingDate: new Date().toISOString().split("T")[0],
    startTime: "18:00",
    endTime: "19:00",
    finalPrice: 90000,
    guestNote: "",
  });

  React.useEffect(() => {
    if (dsSan.length > 0) {
      const sanHoatDong = dsSan.find((s) => !s.isMaintenance) || dsSan[0];
      setDatQuay((prev) => ({
        ...prev,
        courtId: prev.courtId || sanHoatDong.courtId,
      }));
    }
  }, [dsSan]);

  const nhanTrangThai = (st) => {
    if (st === "CHECKED_IN") return { label: "Đã nhận sân", cls: "checked_in" };
    if (st === "COMPLETED") return { label: "Hoàn thành", cls: "completed" };
    if (st === "CANCELLED") return { label: "Đã hủy", cls: "cancelled" };
    return { label: "Chờ nhận sân", cls: "confirmed" };
  };

  const capNhatDon = async (bookingId, statusMoi) => {
    try {
      const daThanhToan = statusMoi === "CHECKED_IN" || statusMoi === "COMPLETED";
      const res = await fetch(`http://localhost:8080/api/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingStatus: statusMoi,
          paymentStatus: daThanhToan ? "PAID" : undefined,
        }),
      });
      if (!res.ok) {
        hienNhan("Cập nhật trạng thái đơn thất bại!", "error");
        return;
      }
      hienNhan(`Đã cập nhật trạng thái đơn #${bookingId}!`);
      taiDuLieuCoSo();
    } catch {
      hienNhan("Lỗi kết nối máy chủ Backend!", "error");
    }
  };

  const taoDonTaiQuay = async (e) => {
    e.preventDefault();
    if (!datQuay.courtId) {
      hienNhan("Vui lòng chọn sân!", "error");
      return;
    }
    try {
      const res = await fetch("http://localhost:8080/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: null,
          courtId: Number(datQuay.courtId),
          bookingDate: datQuay.bookingDate,
          startTime: datQuay.startTime,
          endTime: datQuay.endTime,
          originalPrice: Number(datQuay.finalPrice),
          finalPrice: Number(datQuay.finalPrice),
          paymentStatus: "PAID",
          bookingStatus: "CHECKED_IN",
          guestNote: datQuay.guestNote || "Khách đặt trực tiếp tại quầy",
        }),
      });
      if (!res.ok) {
        hienNhan("Tạo đơn tại quầy thất bại!", "error");
        return;
      }
      hienNhan("Đã tạo đơn đặt sân tại quầy thành công!");
      setMoFormDatQuay(false);
      setDatQuay((prev) => ({ ...prev, guestNote: "" }));
      taiDuLieuCoSo();
    } catch {
      hienNhan("Lỗi kết nối máy chủ Backend!", "error");
    }
  };

  const dsDonHienThi = dsDon.filter((d) => (ngayLocDon ? d.bookingDate === ngayLocDon : true));

  return (
    <div className="staff-card">
      <div className="staff-booking-toolbar">
        <h3 className="staff-card-title" style={{ margin: 0 }}>
          Danh sách đơn đặt sân tại {tenCoSo}
        </h3>

        <div className="staff-filter-group">
          <input
            type="date"
            className="staff-input"
            style={{ width: "auto" }}
            value={ngayLocDon}
            onChange={(e) => setNgayLocDon(e.target.value)}
          />
          {ngayLocDon && (
            <button
              type="button"
              className="btn-staff-outline"
              onClick={() => setNgayLocDon("")}
            >
              Tất cả ngày
            </button>
          )}
          <button
            type="button"
            className="btn-staff-primary"
            style={{ padding: "8px 14px" }}
            onClick={() => setMoFormDatQuay(!moFormDatQuay)}
          >
            {moFormDatQuay ? "Đóng form" : "+ Đặt sân tại quầy"}
          </button>
        </div>
      </div>

      {moFormDatQuay && (
        <form className="staff-walkin-form" onSubmit={taoDonTaiQuay}>
          <div className="staff-field">
            <label>Chọn sân</label>
            <select
              className="staff-select"
              value={datQuay.courtId}
              onChange={(e) => setDatQuay({ ...datQuay, courtId: e.target.value })}
            >
              {dsSan
                .filter((s) => !s.isMaintenance)
                .map((s) => (
                  <option key={s.courtId} value={s.courtId}>
                    {s.courtName}
                  </option>
                ))}
            </select>
          </div>
          <div className="staff-field">
            <label>Ngày</label>
            <input
              type="date"
              className="staff-input"
              value={datQuay.bookingDate}
              onChange={(e) => setDatQuay({ ...datQuay, bookingDate: e.target.value })}
            />
          </div>
          <div className="staff-field">
            <label>Giờ bắt đầu</label>
            <input
              type="time"
              className="staff-input"
              value={datQuay.startTime}
              onChange={(e) => setDatQuay({ ...datQuay, startTime: e.target.value })}
            />
          </div>
          <div className="staff-field">
            <label>Giờ kết thúc</label>
            <input
              type="time"
              className="staff-input"
              value={datQuay.endTime}
              onChange={(e) => setDatQuay({ ...datQuay, endTime: e.target.value })}
            />
          </div>
          <div className="staff-field">
            <label>Tiền thu (đ)</label>
            <input
              type="number"
              className="staff-input"
              value={datQuay.finalPrice}
              onChange={(e) => setDatQuay({ ...datQuay, finalPrice: e.target.value })}
            />
          </div>
          <div className="staff-field">
            <label>Tên / Ghi chú khách</label>
            <input
              type="text"
              className="staff-input"
              placeholder="VD: Anh Nam - 0905..."
              value={datQuay.guestNote}
              onChange={(e) => setDatQuay({ ...datQuay, guestNote: e.target.value })}
            />
          </div>
          <div className="staff-form-actions">
            <button type="submit" className="btn-staff-primary">
              Xác nhận đặt tại quầy
            </button>
          </div>
        </form>
      )}

      {dsDonHienThi.length === 0 ? (
        <p style={{ color: "#6b7280", textAlign: "center", padding: "24px 0" }}>
          Không có đơn đặt sân nào.
        </p>
      ) : (
        <div className="staff-table-wrap">
          <table className="staff-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Sân</th>
                <th>Ngày</th>
                <th>Khung giờ</th>
                <th>Ghi chú / Khách</th>
                <th>Thành tiền</th>
                <th>Thanh toán</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {dsDonHienThi.map((d) => {
                const tenSan =
                  dsSan.find((s) => Number(s.courtId) === Number(d.courtId))?.courtName ||
                  `Sân #${d.courtId}`;
                const st = d.bookingStatus || "CONFIRMED";
                const badge = nhanTrangThai(st);

                return (
                  <tr key={d.bookingId}>
                    <td><b>#{d.bookingId}</b></td>
                    <td>{tenSan}</td>
                    <td>{d.bookingDate}</td>
                    <td><b>{d.startTime} - {d.endTime}</b></td>
                    <td style={{ color: "#4b5563" }}>
                      {d.guestNote || (d.userId ? `Khách hàng #${d.userId}` : "Khách tại quầy")}
                    </td>
                    <td style={{ color: "#0b7a38", fontWeight: 700 }}>
                      {Number(d.finalPrice || 0).toLocaleString()} đ
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: d.paymentStatus === "PAID" ? "#15803d" : "#ea580c",
                        }}
                      >
                        {d.paymentStatus === "PAID" ? "Đã thu tiền" : "Chưa thanh toán"}
                      </span>
                    </td>
                    <td>
                      <span className={"badge-booking " + badge.cls}>{badge.label}</span>
                    </td>
                    <td>
                      <div className="staff-row-actions">
                        {st === "CONFIRMED" && (
                          <button
                            type="button"
                            className="btn-action-sm checkin"
                            onClick={() => capNhatDon(d.bookingId, "CHECKED_IN")}
                          >
                            Nhận sân
                          </button>
                        )}
                        {(st === "CONFIRMED" || st === "CHECKED_IN") && (
                          <>
                            <button
                              type="button"
                              className="btn-action-sm complete"
                              onClick={() => capNhatDon(d.bookingId, "COMPLETED")}
                            >
                              Hoàn tất
                            </button>
                            <button
                              type="button"
                              className="btn-action-sm cancel"
                              onClick={() => capNhatDon(d.bookingId, "CANCELLED")}
                            >
                              Hủy
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}