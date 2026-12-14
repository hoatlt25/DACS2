function BanDo({ chuyenTrang }) {
  const [dsCoSo, setDsCoSo] = React.useState([]);
  const [coSoDangChon, setCoSoDangChon] = React.useState(null);
  const [dangTai, setDangTai] = React.useState(true);
  const [loiTai, setLoiTai] = React.useState("");
  const [thongTinDuongDi, setThongTinDuongDi] = React.useState(null); // Lưu km, phút & tên cơ sở đích
  const [dangTimDuong, setDangTimDuong] = React.useState(false);

  const mapRef = React.useRef(null);
  const markersRef = React.useRef({});
  const routeLayerRef = React.useRef(null); // Lớp vẽ tuyến đường xanh
  const userMarkerRef = React.useRef(null); // Ghim vị trí người dùng

  // 1. Tải danh sách cơ sở từ Backend
  React.useEffect(() => {
    fetch("http://localhost:8080/api/branches")
      .then((res) => {
        if (!res.ok) throw new Error("Không tải được danh sách cơ sở");
        return res.json();
      })
      .then((data) => {
        setDsCoSo(data);
        if (data.length > 0) setCoSoDangChon(data[0]);
      })
      .catch((err) => setLoiTai(err.message))
      .finally(() => setDangTai(false));
  }, []);

  // 2. Khởi tạo bản đồ Google Maps qua Leaflet + cắm ghim cầu lông
  React.useEffect(() => {
    if (dsCoSo.length === 0 || !window.L) return;

    if (!mapRef.current) {
      const dauTien = dsCoSo[0];
      const lat = dauTien.latitude || 16.0544;
      const lng = dauTien.longitude || 108.2022;

      mapRef.current = window.L.map("khung-leaflet").setView([lat, lng], 13);

      window.L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {
        maxZoom: 20,
        attribution: "&copy; Google Maps",
      }).addTo(mapRef.current);

      setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 200);
    }

    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    dsCoSo.forEach((cs) => {
      const lat = cs.latitude || 16.0544;
      const lng = cs.longitude || 108.2022;

      const iconCauLong = window.L.divIcon({
        className: "ghim-caulong-wrapper",
        html: `
          <div class="ghim-caulong">
            <div class="ghim-tron">🏸</div>
            <div class="ghim-nhan">${cs.branchName}</div>
          </div>
        `,
        iconSize: [150, 62],
        iconAnchor: [75, 32],
      });

      const gioMoCua = `${(cs.openTime || "05:00").slice(0, 5)} - ${(cs.closeTime || "23:00").slice(0, 5)}`;

      const marker = window.L.marker([lat, lng], { icon: iconCauLong })
        .addTo(mapRef.current)
        .bindPopup(`
          <div style="min-width:190px;line-height:1.5">
            <b style="color:#15803d;font-size:14px">🏸 ${cs.branchName}</b><br/>
            <span style="font-size:12px">📍 ${cs.address}</span><br/>
            <span style="font-size:12px">📞 ${cs.hotline || "Đang cập nhật"}</span><br/>
            <span style="font-size:12px">🕔 ${gioMoCua}</span>
          </div>
        `);

      marker.on("click", () => setCoSoDangChon(cs));
      markersRef.current[cs.branchId] = marker;
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [dsCoSo]);

  const chonCoSo = (cs) => {
    setCoSoDangChon(cs);
    if (mapRef.current && cs.latitude && cs.longitude) {
      mapRef.current.flyTo([cs.latitude, cs.longitude], 15, { duration: 0.8 });
      markersRef.current[cs.branchId]?.openPopup();
    }
  };

  // 3. Hàm vẽ tuyến đường thực tế ngay trên bản đồ hiện tại
  const veDuongDenCoSo = async (cs, latNguoiDung, lngNguoiDung, laViTriMacDinh) => {
    try {
      const destLat = cs.latitude || 16.0605;
      const destLng = cs.longitude || 108.2155;

      // Gọi API định tuyến OSRM miễn phí (lưu ý OSRM dùng thứ tự lng,lat)
      const url = `https://router.project-osrm.org/route/v1/driving/${lngNguoiDung},${latNguoiDung};${destLng},${destLat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();

      if (!data.routes || data.routes.length === 0) {
        alert("Không tìm thấy đường đi phù hợp!");
        return;
      }

      const route = data.routes[0];
      // Đổi tọa độ [lng, lat] sang [lat, lng] cho Leaflet
      const toaDoDuongDi = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);

      // Xóa đường cũ và ghim vị trí cũ nếu có
      if (routeLayerRef.current) routeLayerRef.current.remove();
      if (userMarkerRef.current) userMarkerRef.current.remove();

      // Cắm ghim xanh dương tại vị trí xuất phát của bạn
      const iconViTriBan = window.L.divIcon({
        className: "ghim-ban-wrapper",
        html: `<div class="ghim-ban">📍 Bạn</div>`,
        iconSize: [70, 30],
        iconAnchor: [35, 15],
      });

      userMarkerRef.current = window.L.marker([latNguoiDung, lngNguoiDung], { icon: iconViTriBan })
        .addTo(mapRef.current)
        .bindPopup(laViTriMacDinh ? "Vị trí xuất phát (Trung tâm Đà Nẵng)" : "Vị trí hiện tại của bạn");

      // Vẽ đường đi màu xanh dương nổi bật
      routeLayerRef.current = window.L.polyline(toaDoDuongDi, {
        color: "#2563eb",
        weight: 6,
        opacity: 0.85,
      }).addTo(mapRef.current);

      // Tự động thu phóng bản đồ để thấy trọn vẹn cả điểm đi và điểm đến
      mapRef.current.fitBounds(routeLayerRef.current.getBounds(), { padding: [50, 50] });

      // Tính khoảng cách (km) và thời gian ước tính (phút)
      const km = (route.distance / 1000).toFixed(1);
      const phut = Math.max(1, Math.round(route.duration / 60));

      setThongTinDuongDi({
        tenCoSo: cs.branchName,
        km,
        phut,
        laViTriMacDinh,
      });
    } catch (err) {
      alert("Lỗi khi tính toán tuyến đường!");
    } finally {
      setDangTimDuong(false);
    }
  };

  // 4. Khi bấm nút "Chỉ đường" -> xin vị trí GPS trình duyệt rồi vẽ đường
  const chiDuongTrongMap = (cs) => {
    setCoSoDangChon(cs);
    setDangTimDuong(true);

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          veDuongDenCoSo(cs, pos.coords.latitude, pos.coords.longitude, false);
        },
        () => {
          // Nếu người dùng từ chối cấp quyền GPS -> dùng tạm vị trí cầu Rồng Đà Nẵng làm điểm xuất phát
          veDuongDenCoSo(cs, 16.0611, 108.2273, true);
        },
        { timeout: 6000 }
      );
    } else {
      veDuongDenCoSo(cs, 16.0611, 108.2273, true);
    }
  };

  const xoaDuongDi = () => {
    if (routeLayerRef.current) routeLayerRef.current.remove();
    if (userMarkerRef.current) userMarkerRef.current.remove();
    setThongTinDuongDi(null);
  };

  return (
    <div className="trang-bando">
      <div className="tieu-de">BẢN ĐỒ CÁC CƠ SỞ SMASHZONE</div>

      <div className="bando-khung">
        {/* Cột trái: Danh sách cơ sở */}
        <div className="bando-danhsach">
          {dangTai && <p className="trang-thai-tai">Đang tải danh sách cơ sở...</p>}
          {loiTai && <p className="trang-thai-tai loi-tai">Lỗi: {loiTai}</p>}

          {dsCoSo.map((cs) => {
            const dangChon = coSoDangChon?.branchId === cs.branchId;
            const gioMoCua = `${(cs.openTime || "05:00").slice(0, 5)} - ${(cs.closeTime || "23:00").slice(0, 5)}`;

            return (
              <div
                key={cs.branchId}
                className={"the-coso-map" + (dangChon ? " chon" : "")}
                onClick={() => chonCoSo(cs)}
              >
                <h3>🏸 {cs.branchName}</h3>
                <p>📍 {cs.address}</p>
                <p>📞 {cs.hotline}</p>
                <p>🕔 {gioMoCua}</p>

                <div className="nut-nhom-map">
                  <button
                    type="button"
                    className="btn-chiduong"
                    disabled={dangTimDuong}
                    onClick={(e) => {
                      e.stopPropagation();
                      chiDuongTrongMap(cs);
                    }}
                  >
                    {dangTimDuong && dangChon ? "⏳ Đang tìm..." : "🧭 Chỉ đường"}
                  </button>
                  <button
                    type="button"
                    className="btn-datsan-map"
                    onClick={(e) => {
                      e.stopPropagation();
                      chuyenTrang("trangchu");
                    }}
                  >
                    📅 Đặt sân ngay
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cột phải: Khung bản đồ + Thẻ nổi hiển thị khoảng cách & thời gian */}
        <div className="bando-phai-wrap">
          {thongTinDuongDi && (
            <div className="hop-thong-tin-duong">
              <div>
                <b>Đến: {thongTinDuongDi.tenCoSo}</b>
                <p>
                  🛣 Khoảng cách: <b>{thongTinDuongDi.km} km</b> • ⏱ Khoảng <b>{thongTinDuongDi.phut} phút</b>
                  {thongTinDuongDi.laViTriMacDinh && <small> (Từ trung tâm Đà Nẵng)</small>}
                </p>
              </div>
              <button type="button" className="btn-dong-duong" onClick={xoaDuongDi}>✕</button>
            </div>
          )}
          <div id="khung-leaflet" className="bando-hienthi"></div>
        </div>
      </div>
    </div>
  );
}