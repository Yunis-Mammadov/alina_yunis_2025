import { useState, useEffect } from "react";

const PASSWORD = "1708";

export default function Login({ onLogin }) {
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // Page load zamanı sessionStorage yoxlanışı
    useEffect(() => {
        const logged = sessionStorage.getItem("isLoggedIn");
        if (logged === "true") {
            onLogin(); // artıq login edilmiş
        }
    }, [onLogin]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (password === PASSWORD) {
            sessionStorage.setItem("isLoggedIn", "true"); // sessionStorage-a qeyd
            onLogin();
        } else {
            setError("That is not the password.");
        }
    };

    return (
        <div style={styles.wrapper}>
            <div style={styles.glow} />
            <form onSubmit={handleSubmit} style={styles.card}>
                <p style={styles.quote}>
                    “But may I ask,<br />
                    what is the password for the house?”
                </p>
                <div style={styles.inputWrapper}>
                    <input
                        type="password"
                        placeholder="Password"
                        style={styles.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                {error && <p style={styles.error}>{error}</p>}
                <button style={styles.button}>Sign In</button>
            </form>
        </div>
    );
}

const styles = {
    wrapper: {
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #120a1a, #000)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
    },
    glow: {
        position: "absolute",
        width: 600,
        height: 600,
        background: "radial-gradient(circle, rgba(180,40,80,0.25), transparent 70%)",
        top: "-150px",
        right: "-150px",
        filter: "blur(80px)",
    },
    card: {
        width: 360,
        padding: "46px 36px",
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(14px)",
        borderRadius: 18,
        border: "1px solid rgba(255,255,255,0.12)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.75)",
        textAlign: "center",
        color: "#fff",
        zIndex: 1,
    },
    quote: {
        fontStyle: "italic",
        fontSize: 15,
        lineHeight: 1.6,
        letterSpacing: "0.08em",
        marginBottom: 34,
        opacity: 0.85,
    },
    inputWrapper: { position: "relative", marginBottom: 16 },
    input: {
        width: "90%",
        padding: "14px 10px",
        borderRadius: 10,
        border: "1px solid rgba(255,255,255,0.2)",
        background: "rgba(0,0,0,0.55)",
        color: "#fff",
        outline: "none",
        fontSize: 15,
        letterSpacing: "0.12em",
    },
    button: {
        width: "90%",
        padding: "13px",
        marginTop: 6,
        borderRadius: 10,
        border: "none",
        cursor: "pointer",
        fontSize: 14,
        fontWeight: 600,
        letterSpacing: "0.15em",
        background: "linear-gradient(135deg, #b01840, #ff4d6d)",
        color: "#fff",
    },
    error: { color: "#ff7b7b", fontSize: 13, marginBottom: 10 },
};
