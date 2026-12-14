function ChinhSuaAnhModal({ srcAnh, onHuy, onXacNhan }) {
  const [zoom, setZoom] = React.useState(1);
  const [xoay, setXoay] = React.useState(0);
  const [viTri, setViTri] = React.useState({ x: 0, y: 0 });
  const [dangKeo, setDangKeo] = React.useState(false);
  const diemBatDau = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    setZoom(1);
    setXoay(0);
    setViTri({ x: 0, y: 0 });
  }, [srcAnh]);

  if (!srcAnh) return null;

  const batDauKeo = (clientX, clientY) => {
    setDangKeo(true);
    diemBatDau.current = { x: clientX - viTri.x, y: clientY - viTri.y };
  };

  const diChuyenKeo = (clientX, clientY) => {
    if (!dangKeo) return;
    setViTri({
      x: clientX - diemBatDau.current.x,
      y: clientY - diemBatDau.current.y,
    });
  };

  const ketThucKeo = () => setDangKeo(false);

  const luuGiuNguyenAnhGoc = () => {
    const img = new Image();
    img.onload = () => {
      const isRot90 = Math.abs(xoay % 180) === 90;
      const w = isRot90 ? img.naturalHeight : img.naturalWidth;
      const h = isRot90 ? img.naturalWidth : img.naturalHeight;

      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(w, h));

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext("2d");

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((xoay * Math.PI) / 180);
      ctx.scale(scale, scale);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();

      onXacNhan({
        src: canvas.toDataURL("image/jpeg", 0.88),
        zoom,
        xoay,
        viTri,
      });
    };
    img.src = srcAnh;
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 10000,
      }}
      onClick={onHuy}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: 20,
          width: "100%",
          maxWidth: 430,
          boxShadow: "0 14px 36px rgba(0,0,0,0.28)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ margin: "0 0 6px", color: "#0b7a38", fontSize: 16 }}>
          🖼️ Căn chỉnh góc hiển thị (Giữ nguyên ảnh gốc)
        </h3>
        <small style={{ display: "block", color: "#6b7280", marginBottom: 12 }}>
          Kéo để xem chi tiết, thanh trượt để zoom hoặc xoay 90°. Ảnh gốc không bị cắt mất viền.
        </small>

        <div
          style={{
            width: "100%",
            height: 220,
            margin: "0 auto 14px",
            position: "relative",
            overflow: "hidden",
            borderRadius: 12,
            border: "2px solid #0b7a38",
            background: "#f3f4f6",
            cursor: dangKeo ? "grabbing" : "grab",
            touchAction: "none",
            userSelect: "none",
          }}
          onMouseDown={(e) => batDauKeo(e.clientX, e.clientY)}
          onMouseMove={(e) => diChuyenKeo(e.clientX, e.clientY)}
          onMouseUp={ketThucKeo}
          onMouseLeave={ketThucKeo}
          onTouchStart={(e) => {
            const t = e.touches[0];
            if (t) batDauKeo(t.clientX, t.clientY);
          }}
          onTouchMove={(e) => {
            const t = e.touches[0];
            if (t) diChuyenKeo(t.clientX, t.clientY);
          }}
          onTouchEnd={ketThucKeo}
        >
          <img
            src={srcAnh}
            alt="Căn chỉnh ảnh gốc"
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              transform: `translate(${viTri.x}px, ${viTri.y}px) rotate(${xoay}deg) scale(${zoom})`,
              transformOrigin: "center center",
              pointerEvents: "none",
            }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#374151", minWidth: 58 }}>
            Zoom {zoom.toFixed(1)}x
          </span>
          <input
            type="range"
            min="1"
            max="2.2"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            style={{ flex: 1, accentColor: "#0b7a38" }}
          />
          <button
            type="button"
            onClick={() => setXoay((prev) => (prev + 90) % 360)}
            style={{
              padding: "6px 10px",
              borderRadius: 8,
              border: "1px solid #d1d5db",
              background: "#f9fafb",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ↻ Xoay 90°
          </button>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            type="button"
            onClick={onHuy}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "1px solid #d1d5db",
              background: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={luuGiuNguyenAnhGoc}
            style={{
              padding: "8px 18px",
              borderRadius: 8,
              border: "none",
              background: "#0b7a38",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Áp dụng ảnh
          </button>
        </div>
      </div>
    </div>
  );
}