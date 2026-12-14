// js/tabSession.js
function layMaTabHienTai() {
  if (!window.name || !window.name.startsWith("SMASHZONE_TAB_")) {
    window.name =
      "SMASHZONE_TAB_" +
      Date.now() +
      "_" +
      Math.random().toString(36).slice(2, 7);
  }
  return window.name;
}

function layKeyNguoiDungTab() {
  return `smashzone_user_${layMaTabHienTai()}`;
}

function luuNguoiDungTab(userObj) {
  try {
    const key = layKeyNguoiDungTab();
    if (userObj) {
      sessionStorage.setItem(key, JSON.stringify(userObj));
    } else {
      sessionStorage.removeItem(key);
    }
  } catch (e) {
    console.error("Lỗi lưu phiên tab:", e);
  }
}

function docNguoiDungTab() {
  try {
    const raw = sessionStorage.getItem(layKeyNguoiDungTab());
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function xoaNguoiDungTab() {
  try {
    sessionStorage.removeItem(layKeyNguoiDungTab());
  } catch (e) {
    console.error("Lỗi xóa phiên tab:", e);
  }
}