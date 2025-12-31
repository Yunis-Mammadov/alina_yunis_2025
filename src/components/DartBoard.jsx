import React from "react";

export default function DartBoard({ children, total = 31 }) {
  // Ekran ölçüsünə görə sütun sayını təyin edirik
  const [cols, setCols] = React.useState(6);

  React.useEffect(() => {
    const updateCols = () => {
      const width = window.innerWidth;
      if (width < 480) setCols(2);       // mobil
      else if (width < 768) setCols(3);  // tablet
      else setCols(6);                   // desktop
    };
    updateCols();
    window.addEventListener("resize", updateCols);
    return () => window.removeEventListener("resize", updateCols);
  }, []);

  const rows = Math.ceil(total / cols);

  return (
    <div
      style={{
        width: "90vw",
        maxWidth: 480,
        height: "auto",
        margin: "20px auto",
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        gap: 10,
        border: "6px double #d42426",
        borderRadius: 15,
        background: "rgba(255,255,255,0.05)",
        boxShadow: "0 0 30px rgba(212,36,38,0.4)",
        position: "relative",
        aspectRatio: "1 / 1"
      }}
    >
      {[...Array(total)].map((_, i) => (
        <div
          key={i}
          style={{
            background: (i + 1) % 2 === 0 ? "#d42426" : "#165b33",
            border: "1px solid rgba(255,255,255,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: "1.2rem",
            color: "white",
            borderRadius: 8,
            boxShadow: "inset 0 0 10px rgba(0,0,0,0.5)",
            position: "relative"
          }}
        >
          {/* Hədiyyə lentləri */}
          <div
            style={{
              position: "absolute",
              width: "100%",
              height: "3px",
              background: "rgba(255,215,0,0.4)",
              top: "50%",
              transform: "translateY(-50%)"
            }}
          />
          <div
            style={{
              position: "absolute",
              width: "3px",
              height: "100%",
              background: "rgba(255,215,0,0.4)",
              left: "50%",
              transform: "translateX(-50%)"
            }}
          />
          <span style={{ zIndex: 2, textShadow: "1px 1px 2px black" }}>
            {i + 1}
          </span>
        </div>
      ))}
      {children}
    </div>
  );
}
