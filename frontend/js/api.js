// Địa chỉ backend. Sau này đưa lên server thật thì chỉ cần đổi dòng này.
const API_URL = "http://localhost:8080";

// Hàm dùng chung để gọi backend. Tự gắn token nếu đã đăng nhập.
async function goiApi(duongDan, tuyChon = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(API_URL + duongDan, {
    method: tuyChon.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: tuyChon.body ? JSON.stringify(tuyChon.body) : undefined,
  });

  let duLieu = null;
  try { duLieu = await res.json(); } catch (e) { /* phản hồi không có JSON */ }

  if (!res.ok) {
    throw new Error((duLieu && duLieu.message) || "Lỗi " + res.status);
  }
  return duLieu;
}