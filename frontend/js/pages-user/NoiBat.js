function NoiBat() {
  // Khi có ảnh thật, đổi "nen" thành: "url(anh/banner1.jpg) center/cover"
  const banner = [
    { nen: "linear-gradient(135deg,#fff,#cfeedd)", chu: "BADMINTON", mau: "#3b9ed8" },
    { nen: "linear-gradient(135deg,#5aae5a,#2f7a3a)", chu: "", mau: "#fff" },
    { nen: "linear-gradient(135deg,#fff,#3b7a5a)", chu: "", mau: "#fff" },
  ];
  return (
    <div className="trang noibat">
      {banner.map((b, i) => (
        <div className="banner" key={i} style={{ background: b.nen }}>
          <h2 style={{ color: b.mau }}>{b.chu}</h2>
          <button>ĐẶT LỊCH NGAY</button>
        </div>
      ))}
    </div>
  );
}
