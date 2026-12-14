const DANH_SACH_TRANG = [
  { ma: "trangchu", ten: "Trang chủ", icon: "home",   trang: TrangChu },
  { ma: "bando",    ten: "Bản đồ",    icon: "map",    trang: BanDo },
  { ma: "khampha",  ten: "Khám phá",  icon: "scroll", trang: KhamPha, noiLen: true },
  { ma: "noibat",   ten: "Nổi bật",   icon: "flame",  trang: NoiBat },
  { ma: "taikhoan", ten: "Tài khoản", icon: "user",   trang: TaiKhoan },
];

const TRANG_PHU = {
  dangnhap: DangNhap,
  dangki: DangKi,
  ...(typeof DatLichTrucQuan !== "undefined" ? { datlichtrucquan: DatLichTrucQuan } : {}),
};

class LoiHienThi extends React.Component {
  constructor(props) { super(props); this.state = { loi: null }; }
  static getDerivedStateFromError(loi) { return { loi }; }
  render() {
    if (this.state.loi) {
      return (
        <div style={{ padding: 24, background: "#fff", color: "#b00020", minHeight: "100vh" }}>
          <h2>Có lỗi xảy ra ở trang này</h2>
          <pre style={{ whiteSpace: "pre-wrap", marginTop: 12 }}>{String(this.state.loi)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const [trangHienTai, setTrangHienTai] = React.useState("trangchu");

  // 1. Khi khởi tạo / F5 trang: đọc đúng user của tab hiện tại
  const [nguoiDung, setNguoiDung] = React.useState(() =>
    typeof docNguoiDungTab === "function" ? docNguoiDungTab() : null
  );

  const daDangNhap = Boolean(nguoiDung);

  // 2. Khi đăng nhập thành công: lưu theo tab hiện tại
  const dangNhapXong = (user) => {
    setNguoiDung(user);
    if (typeof luuNguoiDungTab === "function") {
      luuNguoiDungTab(user);
    }
    if (user?.role === "CUSTOMER" || !user?.role) {
      setTrangHienTai("taikhoan");
    }
  };

  // 3. Khi đăng xuất: chỉ xóa user của tab này, không ảnh hưởng tab kia
  const dangXuat = () => {
    setNguoiDung(null);
    if (typeof xoaNguoiDungTab === "function") {
      xoaNguoiDungTab();
    }
    setTrangHienTai("trangchu");
  };

  // 1. Nếu đăng nhập bằng tài khoản STAFF (Chủ sân / Nhân viên) -> mở cổng quản lý cơ sở
  if (daDangNhap && nguoiDung?.role === "STAFF") {
    return (
      <LoiHienThi key="staff-dashboard">
        <StaffDashboard nguoiDung={nguoiDung} dangXuat={dangXuat} />
      </LoiHienThi>
    );
  }

  // 2. Nếu đăng nhập bằng tài khoản ADMIN -> mở trang quản trị hệ thống (khi đã tạo AdminDashboard.js)
  if (daDangNhap && nguoiDung?.role === "ADMIN" && typeof AdminDashboard !== "undefined") {
    return (
      <LoiHienThi key="admin-dashboard">
        <AdminDashboard nguoiDung={nguoiDung} dangXuat={dangXuat} />
      </LoiHienThi>
    );
  }

  // 3. Giao diện dành cho Khách hàng (CUSTOMER) hoặc Khách vãng lai
  const trangChinh = DANH_SACH_TRANG.find((t) => t.ma === trangHienTai);
  const NoiDung = trangChinh ? trangChinh.trang : TRANG_PHU[trangHienTai];

  return (
    <div>
      <LoiHienThi key={trangHienTai}>
        <NoiDung
          daDangNhap={daDangNhap}
          nguoiDung={nguoiDung}
          dangNhap={() => setTrangHienTai("dangnhap")}
          dangKi={() => setTrangHienTai("dangki")}
          dangNhapXong={dangNhapXong}
          dangXuat={dangXuat}
          chuyenTrang={setTrangHienTai}
        />
      </LoiHienThi>
      {trangChinh && (
        <Taskbar danhSach={DANH_SACH_TRANG} trangHienTai={trangHienTai} doiTrang={setTrangHienTai} />
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);