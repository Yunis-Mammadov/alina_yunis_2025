export default function VideoModal({ video, onClose }) {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.85)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999
      }}
      onClick={onClose}
    >
      <div style={{ position: "relative" }}>
        <video
          src={video.src}
          controls
          autoPlay
          style={{
            maxWidth: "90vw",
            maxHeight: "80vh",
            borderRadius: "12px"
          }}
        />
        {/* Tarix overlay */}
        <span
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            background: "rgba(0,0,0,0.6)",
            color: "#ffd700",
            padding: "6px 12px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600"
          }}
        >
          {video.date}
        </span>
      </div>
    </div>
  );
}
