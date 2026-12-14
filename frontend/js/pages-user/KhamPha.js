function KhamPha({ daDangNhap, nguoiDung, chuyenTrang }) {
  const [tabDangChon, setTabDangChon] = React.useState("sukien");

  const danhSachTab = [
    { id: "sukien", ten: "🎫 Sự kiện" },
    { id: "goihoivien", ten: "👑 Gói hội viên" },
    { id: "khoahoc", ten: "🎓 Khóa học" },
    { id: "uudai", ten: "🎁 Ưu đãi" },
  ];

  return (
    <div className="trang-khampha">
      <div className="kp-header">
        <h2>KHÁM PHÁ</h2>
        <div className="kp-tabs">
          {danhSachTab.map((t) => (
            <button
              key={t.id}
              type="button"
              className={"kp-tab" + (tabDangChon === t.id ? " active" : "")}
              onClick={() => setTabDangChon(t.id)}
            >
              {t.ten}
            </button>
          ))}
        </div>
      </div>

      {/* Gọi đúng component của từng file */}
      {tabDangChon === "sukien" && (
        <SuKien
          daDangNhap={daDangNhap}
          nguoiDung={nguoiDung}
          chuyenTrang={chuyenTrang}
        />
      )}

      {tabDangChon === "goihoivien" && (
        <GoiHoiVienKhamPha
          daDangNhap={daDangNhap}
          nguoiDung={nguoiDung}
          chuyenTrang={chuyenTrang}
        />
      )}

      {tabDangChon === "khoahoc" && <KhoaHoc />}

      {tabDangChon === "uudai" && <UuDai
          daDangNhap={daDangNhap}
          nguoiDung={nguoiDung}
          chuyenTrang={chuyenTrang}
/>}
     
    </div>
  );
}