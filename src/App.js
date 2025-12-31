import { useState, useEffect } from "react";
import DartGame from "./components/DartGame";
import Login from "./Login/Login";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // sessionStorage-dan oxu, localStorage yox
    const logged = sessionStorage.getItem("isLoggedIn");
    if (logged === "true") setIsLoggedIn(true);
  }, []);

  const handleLogin = () => {
    // yalnız sessionStorage istifadə et
    sessionStorage.setItem("isLoggedIn", "true");
    setIsLoggedIn(true);
  };

  return (
    <>
      {isLoggedIn ? <DartGame /> : <Login onLogin={handleLogin} />}
    </>
  );
}
