// Icon dùng chung. Muốn thêm icon: thêm 1 dòng vào object "hinh"
function Icon({ ten }) {
  const hinh = {
    home: <path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" />,
    map: <path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />,
    scroll: <path d="M8 3h10a2 2 0 012 2v2h-3M8 3a2 2 0 00-2 2v12a2 2 0 01-2 2h12a2 2 0 002-2V7M10 8h4M10 12h4" />,
    flame: <path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-6 1-9z" />,
    user: <g><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></g>,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round">
      {hinh[ten]}
    </svg>
  );
}
