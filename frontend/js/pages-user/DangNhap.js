function DangNhap({ chuyenTrang, dangNhapXong }) {
  const [tab, setTab] = React.useState("sdt");
  const [sdt, setSdt] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [matKhau, setMatKhau] = React.useState("");
  const [loi, setLoi] = React.useState("");
  const [dangGui, setDangGui] = React.useState(false);

  const guiForm = async (e) => {
    e.preventDefault();
    const taiKhoan = tab === "sdt" ? sdt.trim() : email.trim();
    if (!taiKhoan || !matKhau) {
      setLoi("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    try {
      setLoi("");
      setDangGui(true);

      const payload = tab === "sdt"
        ? { phoneNumber: taiKhoan, passwordHash: matKhau }
        : { email: taiKhoan, passwordHash: matKhau };

      const res = await fetch("http://localhost:8080/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text();
        setLoi(msg || "Sai tài khoản hoặc mật khẩu!");
        return;
      }

      const user = await res.json();
      // Lưu phiên đăng nhập vào localStorage để F5 không bị mất
      // localStorage.setItem("nguoiDung", JSON.stringify(user));
      dangNhapXong(user);
    } catch (err) {
      setLoi("Không kết nối được tới máy chủ Backend!");
    } finally {
      setDangGui(false);
    }
  };

  return (
    <KhungAuth tieuDe="Đăng nhập" quayLai={() => chuyenTrang("trangchu")}>
      <div className="auth-the">
        <div className="tabs">
          <button
            type="button"
            className={"tab" + (tab === "sdt" ? " chon" : "")}
            onClick={() => { setTab("sdt"); setLoi(""); }}
          >
            Số điện thoại
          </button>
          <button
            type="button"
            className={"tab" + (tab === "email" ? " chon" : "")}
            onClick={() => { setTab("email"); setLoi(""); }}
          >
            Email
          </button>
        </div>

        <form onSubmit={guiForm}>
          {tab === "sdt" ? (
            <OInput nhan="Số điện thoại của bạn?" kieu="dienthoai" giaTri={sdt} doi={setSdt} placeholder="Nhập số điện thoại" />
          ) : (
            <OInput nhan="Email của bạn?" giaTri={email} doi={setEmail} placeholder="Nhập email của bạn (*)" />
          )}
          <OInput nhan="Mật khẩu (*)" kieu="matkhau" giaTri={matKhau} doi={setMatKhau} placeholder="Nhập mật khẩu (*)" />
          {loi && <p className="loi">{loi}</p>}
          <button className="nut-chinh" type="submit" disabled={dangGui}>
            {dangGui ? "ĐANG ĐĂNG NHẬP..." : "ĐĂNG NHẬP"}
          </button>
        </form>

        <p className="auth-chan">
          Bạn quên mật khẩu? <button className="link gach" type="button">Quên mật khẩu</button>
        </p>
      </div>

      <p className="ngoai-the">
        Bạn chưa có tài khoản? <button className="link" type="button" onClick={() => chuyenTrang("dangki")}>Đăng ký</button>
      </p>
      <button className="btn-google" type="button" onClick={() => alert("Chức năng đang phát triển")}>
        <b style={{ color: "#4285f4" }}>G</b> Đăng nhập với Google
      </button>
    </KhungAuth>
  );
}