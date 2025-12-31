import { useEffect, useRef, useState } from "react";
import Dart from "./Dart";
import VideoModal from "./VideoModal";
import { videos } from "../data/videos";
import confetti from "canvas-confetti";

const COLS = 6;
const SPEED = 2.5;

export default function DartGame() {
  const [phase, setPhase] = useState("horizontal");
  const [hit, setHit] = useState(null);
  const [isWaiting, setIsWaiting] = useState(false);

  const boardRef = useRef(null);
  const xRef = useRef(0);
  const yRef = useRef(0);
  const dartRef = useRef(null);
  const dirRef = useRef(1);
  const vDirRef = useRef(1);
  const raf = useRef();

  const [boardSize, setBoardSize] = useState(500);

  // Dinamik board ölçüsü (responsiv)
  useEffect(() => {
    const updateSize = () => {
      if (boardRef.current) {
        const w = Math.min(boardRef.current.parentElement.offsetWidth * 0.9, 500);
        setBoardSize(w);
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const CELL_SIZE = boardSize / COLS;

  useEffect(() => {
    const animate = () => {
      if (phase === "horizontal") {
        xRef.current += SPEED * dirRef.current;
        if (xRef.current >= boardSize) dirRef.current = -1;
        if (xRef.current <= 0) dirRef.current = 1;
        if (dartRef.current) dartRef.current.style.left = `${xRef.current}px`;
      }

      if (phase === "vertical") {
        yRef.current += SPEED * vDirRef.current;
        if (yRef.current >= boardSize) vDirRef.current = -1;
        if (yRef.current <= 0) vDirRef.current = 1;
        if (dartRef.current) dartRef.current.style.top = `${yRef.current}px`;
      }
      raf.current = requestAnimationFrame(animate);
    };

    raf.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf.current);
  }, [phase, boardSize]);

  const handleClick = (e) => {
    if (phase === "done" || isWaiting) return;

    if (phase === "horizontal") {
      setPhase("vertical");
    } else if (phase === "vertical") {
      cancelAnimationFrame(raf.current);

      const finalX = xRef.current;
      const finalY = yRef.current;

      if (dartRef.current) {
        dartRef.current.style.left = `${finalX}px`;
        dartRef.current.style.top = `${finalY}px`;
      }

      setPhase("done");

      const col = Math.floor(finalX / CELL_SIZE);
      const row = Math.floor(finalY / CELL_SIZE);
      let index = row * COLS + col;
      if (index >= videos.length) index = videos.length - 1;
      if (index < 0) index = 0;

      setHit(index);
      setIsWaiting(true);

      const rect = e.currentTarget.getBoundingClientRect();
      confetti({
        particleCount: 150,
        spread: 80,
        origin: {
          x: (rect.left + finalX) / window.innerWidth,
          y: (rect.top + finalY) / window.innerHeight
        },
        colors: ['#d42426', '#165b33', '#ffd700']
      });

      setTimeout(() => setIsWaiting(false), 3500);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle, #0d1b2a 0%, #050a14 100%)",
        color: "#fff",
        textAlign: "center",
        paddingTop: 40,
        cursor: "pointer"
      }}
      onClick={handleClick}
    >
      <h2 style={{ color: "#d42426", textShadow: "0 0 10px rgba(212,36,38,0.5)" }}>
        🎄 Yeni İl Hədiyyəni Seç! 🎁
      </h2>

      <div
        ref={boardRef}
        style={{
          width: boardSize,
          height: boardSize,
          margin: "20px auto",
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${Math.ceil(videos.length / COLS)}, 1fr)`,
          position: "relative",
          border: "6px double #d42426",
          background: "rgba(255, 255, 255, 0.05)",
          padding: "10px",
          gap: "6px",
          borderRadius: "15px",
          boxShadow: "0 0 30px rgba(212, 36, 38, 0.4)",
          boxSizing: "border-box"
        }}
      >
        {videos.map((_, i) => (
          <div
            key={i}
            style={{
              background: (i + 1) % 2 === 0 ? "#d42426" : "#165b33",
              border: "1px solid rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              fontSize: "clamp(14px, 2vw, 20px)",
              color: "white",
              position: "relative",
              borderRadius: "6px",
              boxShadow: "inset 0 0 10px rgba(0,0,0,0.5)"
            }}
          >
            <div style={{ position: "absolute", width: "100%", height: "3px", background: "rgba(255,215,0,0.4)", top: "50%", transform: "translateY(-50%)" }} />
            <div style={{ position: "absolute", width: "3px", height: "100%", background: "rgba(255,215,0,0.4)", left: "50%", transform: "translateX(-50%)" }} />
            <span style={{ zIndex: 2, textShadow: "1px 1px 2px black" }}>{i + 1}</span>
          </div>
        ))}
        <Dart ref={dartRef} x={0} y={0} />
      </div>

      <div style={{ marginTop: "30px" }}>
        {isWaiting ? (
          <h3 style={{ color: "#ffd700" }}>🎊 Möhtəşəm! {hit + 1}-ci xatirə açılır...</h3>
        ) : (
          <p style={{ opacity: 0.8 }}>
            {phase === "horizontal" ? "↔ X oxunu dayandır" : "↕ Hədiyyəni vur!"}
          </p>
        )}
      </div>

      {hit != null && !isWaiting && (
        <VideoModal
          video={videos[hit]}
          date={`${hit + 1} dekabr`}
          onClose={() => window.location.reload()}
        />
      )}
    </div>
  );
}
