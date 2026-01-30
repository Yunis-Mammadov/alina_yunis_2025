import { useState, useEffect } from "react";
import "./CakePage.css"; // buraya yuxarıdakı SCSS/SASS-dən compile edilmiş CSS-i əlavə et

export default function CakePage({ audioRef, onFinish }) {
    const [wish, setWish] = useState("");
    const [blown, setBlown] = useState(false);
    const [candlesLit, setCandlesLit] = useState(false);

    // Şamları tədricən yandır
    useEffect(() => {
        const timer = setTimeout(() => setCandlesLit(true), 2600);
        return () => clearTimeout(timer);
    }, []);

    const blowCandles = () => {
        if (!wish.trim()) return;

        setBlown(true);
        localStorage.setItem("wish", wish);

        // Audio fade out
        const fade = setInterval(() => {
            if (audioRef.current.volume > 0.05) {
                audioRef.current.volume -= 0.05;
            } else {
                audioRef.current.pause();
                clearInterval(fade);
            }
        }, 100);

        setTimeout(onFinish, 1400);
    };

    return (
        <div className="cake-scene">
            <div className={`dark-overlay ${candlesLit && !blown ? "show" : ""}`} />

            <div className="cake-wrapper">
                <div className="cake">
                    {/* Layers */}
                    <div className="layer layer-top" />
                    <div className="layer layer-middle" />
                    <div className="layer layer-bottom" />
                    <div className="icing" />
                    <div className="drip drip1" />
                    <div className="drip drip2" />
                    <div className="drip drip3" />

                    {/* Candles */}
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className="candle"
                            style={{
                                left: `${30 + i * 45}px`,
                                top: "-25px",
                                opacity: candlesLit && !blown ? 1 : 0,
                                transition: `opacity 0.6s ease ${i * 0.3}s`,
                            }}
                        >
                            <div className={`flame ${blown ? "blown" : ""}`} />
                        </div>
                    ))}
                </div>

                {/* Wish input & button */}
                <div className={`wish-controls ${candlesLit && !blown ? "show" : ""}`}>
                    <input
                        placeholder="Arzu tut…"
                        value={wish}
                        onChange={(e) => setWish(e.target.value)}
                        disabled={blown}
                    />
                    <button onClick={blowCandles} disabled={!wish || blown}>
                        Üfür 🎈
                    </button>
                    {blown && <p className="hint">Bəzən bir nəfəs kifayət edir.</p>}
                </div>
            </div>
        </div>
    );
}
