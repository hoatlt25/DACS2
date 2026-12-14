// Thanh taskbar dưới cùng: luôn đứng yên, chỉ đổi trang khi bấm.
// Nó tự vẽ các nút dựa trên danh sách "danhSach" truyền từ App.js.
function Taskbar({ danhSach, trangHienTai, doiTrang }) {
  return (
    <div className="taskbar">
      {danhSach.map((muc) => {
        const dangChon = trangHienTai === muc.ma;
        const lop = "taskbar-nut" + (dangChon ? " chon" : "") + (muc.noiLen ? " noi-len" : "");
        return (
          <button key={muc.ma} className={lop} onClick={() => doiTrang(muc.ma)}>
            {muc.noiLen ? (
              <div className="vong"><span><Icon ten={muc.icon} /></span></div>
            ) : (
              <Icon ten={muc.icon} />
            )}
            {muc.ten}
          </button>
        );
      })}
    </div>
  );
}
