export default function ApiHomePage() {
  return (
    <main style={{ fontFamily: 'system-ui', padding: 24 }}>
      <h1>SAMS API</h1>
      <p>Backend API — Frontend chạy riêng tại <code>sams-fe</code> (Vite, port 5173).</p>
      <p>Các endpoint: <code>/api/auth/*</code>, <code>/api/dashboard</code>, …</p>
    </main>
  );
}
