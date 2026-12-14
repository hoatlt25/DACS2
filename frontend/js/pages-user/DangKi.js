function DangKi({ chuyenTrang }) {
  const [sdt, setSdt] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [ten, setTen] = React.useState("");
  const [matKhau, setMatKhau] = React.useState("");
  const [nhapLai, setNhapLai] = React.useState("");
  const [loi, setLoi] = React.useState({});
  const [dangGui, setDangGui] = React.useState(false);
  const [thongBao, setThongBao] = React.useState(null); // { loai: "thanhcong" | "loi", noiDung: string }

  const guiForm = async (e) => {
    e.preventDefault();
    setThongBao(null);
    const loiMoi = {};
    if (!sdt) loiMoi.sdt = "Vui lòng nhập số điện thoại";
    if (!ten) loiMoi.ten = "Vui lòng nhập họ và tên";
    if (!matKhau) loiMoi.matKhau = "Vui lòng nhập mật khẩu";
    else if (matKhau !== nhapLai) loiMoi.nhapLai = "Mật khẩu nhập lại không khớp";
    setLoi(loiMoi);

    if (Object.keys(loiMoi).length > 0) return;

    try {
      setDangGui(true);
      const res = await fetch("http://localhost:8080/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: sdt.trim(),
          email: email.trim() || null,
          fullName: ten.trim(),
          passwordHash: matKhau,
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        setLoi({ sdt: msg || "Đăng ký thất bại!" });
        return;
      }

      setThongBao({
        loai: "thanhcong",
        noiDung: "Đăng ký thành công! Mời bạn đăng nhập.",
      });
      setTimeout(() => {
        chuyenTrang("dangnhap");
      }, 1200);
    } catch (err) {
      setThongBao({
        loai: "loi",
        noiDung: "Không kết nối được tới máy chủ Backend!",
      });
    } finally {
      setDangGui(false);
    }
  };

  return (
    <KhungAuth tieuDe="Đăng ký" quayLai={() => chuyenTrang("trangchu")}>
      <form className="auth-the" onSubmit={guiForm}>
        <OInput nhan="Số điện thoại của bạn?" kieu="dienthoai" giaTri={sdt} doi={setSdt} placeholder="Nhập số điện thoại" loi={loi.sdt} />
        <OInput nhan="Email của bạn?" giaTri={email} doi={setEmail} placeholder="Nhập email của bạn" />
        <OInput nhan="Tên đầy đủ (*)" giaTri={ten} doi={setTen} placeholder="Nhập họ và tên" loi={loi.ten} />
        <OInput nhan="Mật khẩu (*)" kieu="matkhau" giaTri={matKhau} doi={setMatKhau} placeholder="Nhập mật khẩu (*)" loi={loi.matKhau} />
        <OInput nhan="Nhập mật khẩu" kieu="matkhau" giaTri={nhapLai} doi={setNhapLai} placeholder="Nhập lại mật khẩu" loi={loi.nhapLai} />

        {thongBao && (
          <div
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              marginBottom: 12,
              fontSize: 13.5,
              fontWeight: 600,
              background: thongBao.loai === "thanhcong" ? "#f0fdf4" : "#fef2f2",
              border: `1px solid ${thongBao.loai === "thanhcong" ? "#86efac" : "#fecaca"}`,
              color: thongBao.loai === "thanhcong" ? "#15803d" : "#b91c1c",
            }}
          >
            {thongBao.noiDung}
          </div>
        )}

        <button className="nut-chinh" type="submit" disabled={dangGui}>
          {dangGui ? "ĐANG XỬ LÝ..." : "ĐĂNG KÝ"}
        </button>
        <p className="auth-chan">
          Bạn đã có tài khoản? <button className="link" type="button" onClick={() => chuyenTrang("dangnhap")}>Đăng nhập</button>
        </p>
      </form>
    </KhungAuth>
  );
}