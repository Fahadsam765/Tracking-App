export default function ConnectPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "50px" }}>
      <h1>Connect Your GHL Subaccount</h1>
      <p>Click below to connect your GoHighLevel account.</p>
      
      <a
        href={process.env.NEXT_PUBLIC_N8N_OAUTH_URL}
        style={{
          backgroundColor: "#2563eb",
          color: "white",
          padding: "12px 24px",
          borderRadius: "8px",
          textDecoration: "none",
          marginTop: "20px"
        }}
      >
        Connect GHL
      </a>
    </div>
  );
}
