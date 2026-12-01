// Dán cấu hình Firebase của project SOP Chatbot vào đây (Firebase Console > Project settings > Your apps > Web app > Config).
// Có file này thì trang chạy ở chế độ Vercel: AI gọi qua /api/ask, dữ liệu lưu trên Firebase Realtime Database.
window.SOP_CONFIG = {
  firebase: {
    apiKey: "DIEN_API_KEY",
    authDomain: "DIEN_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://DIEN_PROJECT_ID-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "DIEN_PROJECT_ID",
    storageBucket: "DIEN_PROJECT_ID.appspot.com",
    messagingSenderId: "DIEN_SENDER_ID",
    appId: "DIEN_APP_ID"
  }
};
