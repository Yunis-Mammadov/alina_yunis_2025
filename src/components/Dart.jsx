import { forwardRef } from "react";

const Dart = forwardRef((props, ref) => {
  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        width: 20,
        height: 20,
        background: "#ffd700",
        borderRadius: "50%",
        left: props.x,
        top: props.y,
        transform: "translate(-50%, -50%)",
        zIndex: 5,
        boxShadow: "0 0 10px #ffd700",
      }}
    />
  );
});

export default Dart;
