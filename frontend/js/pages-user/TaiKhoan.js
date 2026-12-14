function TaiKhoan({ daDangNhap, nguoiDung, dangNhap, dangKi, dangXuat }) {
  const [mucPhai, setMucPhai] = React.useState("lichdat");
  const [xemHoSo, setXemHoSo] = React.useState(false);

  const [userTuDb, setUserTuDb] = React.useState(nguoiDung);
  const [dsLichDat, setDsLichDat] = React.useState([]);
  const [theHoiVien, setTheHoiVien] = React.useState(null);
  const [dangTaiDuLieu, setDangTaiDuLieu] = React.useState(false);

  

  React.useEffect(() => {
    if (!daDangNhap || !nguoiDung?.userId) return;

    const id = nguoiDung.userId;
    setDangTaiDuLieu(true);

    Promise.all([
      fetch(`http://localhost:8080/api/users/${id}`).then((r) => (r.ok ? r.json() : nguoiDung)),
      fetch(`http://localhost:8080/api/bookings/user/${id}`).then((r) => (r.ok ? r.json() : [])),
      fetch(`http://localhost:8080/api/memberships/user/${id}`).then((r) => (r.status === 200 ? r.json() : null)),
    ])
      .then(([userData, bookingsData, cardData]) => {
        setUserTuDb(userData);
        localStorage.setItem("nguoiDung", JSON.stringify(userData));
        setDsLichDat(Array.isArray(bookingsData) ? bookingsData : []);
        setTheHoiVien(cardData);
      })
      .catch((err) => console.error("Lỗi tải dữ liệu tài khoản:", err))
      .finally(() => setDangTaiDuLieu(false));
  }, [daDangNhap, nguoiDung?.userId]);

  if (daDangNhap && xemHoSo) {
    return (
      <HoSoChiTiet
        userTuDb={userTuDb}
        setUserTuDb={setUserTuDb}
        quayLai={() => setXemHoSo(false)}
      />
    );
  }

  const tieuDeCotPhai = {
    lichdat: "Danh sách đặt lịch",
    hangthanhvien: "Hạng thành viên",
    goihoivien: "Gói hội viên",
    lichhoc: "Danh sách lịch học",
    thongbao: "Thông báo",
    uudai: "Ưu đãi & Điểm thưởng",
    caidat: "Cài đặt",
  }[mucPhai] || "Danh sách đặt lịch";

  return (
    <div className="trang tk">
      {daDangNhap ? (
        <div className="trai da-dn">
          <div className="the-user" style={{ cursor: "pointer" }} onClick={() => setXemHoSo(true)}>
            <div className="avatar nho"></div>
            <div style={{ flex: 1 }}>
              <b>{userTuDb?.fullName || "Người dùng"}</b>
              <small>{userTuDb?.email || userTuDb?.phoneNumber}</small>
            </div>
            <span>›</span>
          </div>

          <div className="hang">
            <div
              style={{ cursor: "pointer", display: "flex", justifyContent: "space-between" }}
              onClick={() => setMucPhai("hangthanhvien")}
            >
              <span>💎 {theHoiVien ? `Hạng ${theHoiVien.cardRank}` : "Hạng thành viên"}</span>
              <span>›</span>
            </div>

            <div className="o-nho">
              <div style={{ cursor: "pointer" }} onClick={() => setMucPhai("lichdat")}>
                <i>📅</i>Lịch đã đặt
              </div>
              <div style={{ cursor: "pointer" }} onClick={() => setMucPhai("thongbao")}>
                <i>🔔</i>Thông báo
              </div>
              <div style={{ cursor: "pointer" }} onClick={() => setMucPhai("lichhoc")}>
                <i>🎓</i>Khóa học
              </div>
              <div style={{ cursor: "pointer" }} onClick={() => setMucPhai("uudai")}>
                <i>🎁</i>Ưu đãi
              </div>
            </div>
          </div>

          <p className="nhom-ten">Hoạt động</p>
          <div className="dong-menu" style={{ cursor: "pointer" }} onClick={() => setMucPhai("lichhoc")}>
            <span>🎓 Danh sách lịch học</span>
            <span>›</span>
          </div>
          <div className="dong-menu" style={{ cursor: "pointer" }} onClick={() => setMucPhai("goihoivien")}>
            <span>👑 Gói hội viên</span>
            <span>›</span>
          </div>

          <p className="nhom-ten">Hệ thống</p>
          <div className="dong-menu" style={{ cursor: "pointer" }} onClick={() => setMucPhai("caidat")}>
            <span>⚙️ Cài đặt</span>
            <span>›</span>
          </div>
        </div>
      ) : (
        <div className="trai chua-dn">
          <div className="hop">
            <div className="dong">
              <div className="avatar nho" style={{ width: 52, height: 62 }}></div>
              <div>
                <h3>Đặt lịch online sân thể thao</h3>
                <p className="goi-y">Tạo tài khoản để nhận nhiều ưu đãi hơn</p>
                <button className="btn-xanh" onClick={dangNhap}>Đăng nhập</button>
                <button className="btn-vien2" onClick={dangKi}>Đăng kí</button>
              </div>
            </div>
            <p className="nhom-ten">Hoạt động</p>
            <div className="dong-menu"><span>📋 Danh sách lịch đã đặt</span><span>›</span></div>
          </div>
        </div>
      )}

      {/* CỘT PHẢI */}
      <div className="phai">
        <div className="tieu-de">{tieuDeCotPhai}</div>

        {dangTaiDuLieu && <p className="rong">Đang tải dữ liệu từ hệ thống...</p>}

        {!dangTaiDuLieu && mucPhai === "caidat" && (
          <CaiDat userTuDb={userTuDb} dangXuat={dangXuat} />
        )}

        {!dangTaiDuLieu && mucPhai === "hangthanhvien" && (
          <HangThanhVien
            theHoiVien={theHoiVien}
            chuyenSangDangKy={() => setMucPhai("goihoivien")}
          />
        )}

        {!dangTaiDuLieu && mucPhai === "goihoivien" && (
          <GoiHoiVien
            userId={userTuDb?.userId}
            onDangKyXong={(cardSaved) => {
              setTheHoiVien(cardSaved);
              setMucPhai("hangthanhvien");
            }}
          />
        )}

        {!dangTaiDuLieu && mucPhai === "lichdat" && (
          <>
            <div className="loc"><span>Xem tất cả 📅</span></div>
            {dsLichDat.length === 0 ? (
              <p className="rong">Bạn chưa có lịch đặt</p>
            ) : (
              <div style={{ padding: "0 16px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
                {dsLichDat.map((b) => (
                  <div
                    key={b.bookingId}
                    style={{
                      background: "#fff",
                      padding: 14,
                      borderRadius: 8,
                      borderLeft: "4px solid #15803d",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <b style={{ color: "#15803d" }}>
                        🏸 {b.court?.courtName} - {b.court?.branch?.branchName}
                      </b>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#15803d" }}>
                        {b.bookingStatus}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, marginTop: 4 }}>
                      📅 Ngày: <b>{b.bookingDate}</b> • ⏰ Giờ: <b>{b.startTime?.slice(0, 5)} - {b.endTime?.slice(0, 5)}</b>
                    </p>
                    <p style={{ fontSize: 13, marginTop: 2 }}>
                      💰 Thành tiền: <b>{Number(b.finalPrice).toLocaleString()}đ</b> ({b.paymentStatus === "PAID" ? "Đã thanh toán" : "Thanh toán tại sân"})
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {!dangTaiDuLieu && mucPhai === "lichhoc" && <p className="rong">Bạn chưa đăng ký khóa học nào</p>}
        {!dangTaiDuLieu && mucPhai === "thongbao" && <p className="rong">Hiện chưa có thông báo mới</p>}
        {!dangTaiDuLieu && mucPhai === "uudai" && (
          <div style={{ textAlign: "center", marginTop: 70 }}>
            <p className="rong" style={{ marginTop: 0 }}>
              Điểm tích lũy hiện tại: <b>{userTuDb?.rewardPoints || 0} điểm</b>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}