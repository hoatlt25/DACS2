function KhungAuth({ tieuDe, quayLai, children }) {
  return (
    <div className="auth">
      <div className="auth-dau">
        <button className="auth-quay-lai" onClick={quayLai}>‹</button>
        {tieuDe}
      </div>
      {children}
    </div>
  );
}

function OInput({ nhan, kieu = "text", giaTri, doi, placeholder, loi }) {
  const [hien, setHien] = React.useState(false);
  return (
    <div className="o-nhap">
      <label>{nhan}</label>
      <div className="o-nhap-khung">
        {kieu === "dienthoai" && <span className="co"><i className="co-do">★</i>+ 84 ▾</span>}
        <input
          type={kieu === "matkhau" && !hien ? "password" : "text"}
          value={giaTri}
          onChange={(e) => doi(e.target.value)}
          placeholder={placeholder}
        />
        {kieu === "text" && <button type="button" className="xoa" onClick={() => doi("")}>✕</button>}
        {kieu === "matkhau" && <button type="button" onClick={() => setHien(!hien)}>{hien ? "👁" : "🙈"}</button>}
      </div>
      {loi && <p className="loi">{loi}</p>}
    </div>
  );
}