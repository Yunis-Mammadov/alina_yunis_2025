import { useState, useRef } from "react";
import Login from "./Login/Login"
import CakePage from "./components/CakePage";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const audioRef = useRef(null);

  const handleLogin = () => {
    setLoggedIn(true);

    // Audio başlat
    if (audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => { });
    }
  };

  return (
    <>
      {!loggedIn && <Login onLogin={handleLogin} />}
      {loggedIn && <CakePage audioRef={audioRef} onFinish={() => alert("SƏNİ ÇOX SEVİRƏM ALİNAM. SƏN MƏNİM HƏR ŞEYİMSƏN. BU YAŞINDA DA SƏNİNLƏ BİRLİKDƏ OLACAM :3")} />}

      {/* Audio tag burada */}
      <audio ref={audioRef} loop>
        <source src="/birthday.mp3" type="audio/mpeg" />
      </audio>
    </>
  );
}

// { isLoggedIn ? <CakePage /> : <Login onLogin={handleLogin} /> }