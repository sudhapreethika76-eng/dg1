import { useState, useRef, useEffect } from "react";
import "../assets/style/style.css";

// ── Universe Star Field Canvas ─────────
function StarCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext("2d");

    // Fill canvas to screen size
    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // ── Star colors (like real universe: blue, white, yellow, red giants) ──
    const STAR_COLORS = [
      "255,255,255",   // pure white
      "200,220,255",   // blue-white
      "255,240,180",   // warm yellow
      "180,200,255",   // cool blue
      "255,200,150",   // orange giant
      "150,180,255",   // deep blue
    ];

    // ── Create normal small/medium stars ──────────────────────────
    const STAR_COUNT = 200;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x:       Math.random() * canvas.width,
      y:       Math.random() * canvas.height,
      size:    Math.random() * 1.4 + 0.2,
      color:   STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      // each star blinks at its own random speed & phase
      twinkleSpeed:  Math.random() * 0.03 + 0.005,
      twinkleOffset: Math.random() * Math.PI * 2,
      baseAlpha:     Math.random() * 0.5 + 0.4,
    }));

    // ── Bright sparkle stars (cross/glow shape) ────────────────────
    const SPARKLE_COUNT = 18;
    const sparkles = Array.from({ length: SPARKLE_COUNT }, () => ({
      x:       Math.random() * canvas.width,
      y:       Math.random() * canvas.height,
      size:    Math.random() * 2.5 + 1.5,
      color:   STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      twinkleSpeed:  Math.random() * 0.02 + 0.008,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    // ── Shooting stars ──────────────────────────────────────────
    const shooters = [];
    function spawnShooter() {
      shooters.push({
        x:     Math.random() * canvas.width,
        y:     Math.random() * canvas.height * 0.5,
        len:   Math.random() * 120 + 60,
        speed: Math.random() * 6 + 4,
        alpha: 1,
        angle: Math.PI / 5,   // diagonal angle
      });
    }
    // Spawn a new shooter every 3–6 seconds
    const shooterInterval = setInterval(spawnShooter, Math.random() * 3000 + 3000);

    // ── Draw a 4-pointed sparkle cross ─────────────────────────
    function drawSparkle(x, y, size, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;

      // Outer glow
      const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 6);
      glow.addColorStop(0, `rgba(${color}, ${alpha * 0.6})`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, size * 6, 0, Math.PI * 2);
      ctx.fill();

      // Horizontal arm
      ctx.strokeStyle = `rgba(${color}, ${alpha})`;
      ctx.lineWidth   = size * 0.4;
      ctx.lineCap     = "round";
      ctx.beginPath();
      ctx.moveTo(x - size * 5, y);
      ctx.lineTo(x + size * 5, y);
      ctx.stroke();

      // Vertical arm
      ctx.beginPath();
      ctx.moveTo(x, y - size * 5);
      ctx.lineTo(x, y + size * 5);
      ctx.stroke();

      // Bright core dot
      ctx.globalAlpha = alpha;
      ctx.fillStyle   = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // ── Draw a simple glowing star dot ─────────────────────────
    function drawStar(x, y, size, color, alpha) {
      ctx.save();

      // Soft glow halo
      const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
      glow.addColorStop(0, `rgba(${color}, ${alpha * 0.8})`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, size * 3, 0, Math.PI * 2);
      ctx.fill();

      // Core dot
      ctx.fillStyle   = `rgba(${color}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    let frame = 0;
    let animId;

    function animate() {
      // Dark space background (redraw each frame)
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // ── Draw nebula patches (colourful hazy clouds) ──
      const nebulaData = [
        { x: canvas.width * 0.2,  y: canvas.height * 0.3, r: 250, c: "80,40,120"  },
        { x: canvas.width * 0.75, y: canvas.height * 0.2, r: 200, c: "20,60,120"  },
        { x: canvas.width * 0.55, y: canvas.height * 0.7, r: 180, c: "120,30,60"  },
      ];
      nebulaData.forEach(({ x, y, r, c }) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0,   `rgba(${c}, 0.08)`);
        g.addColorStop(0.5, `rgba(${c}, 0.04)`);
        g.addColorStop(1,   `rgba(${c}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // ── Draw normal stars ──
      stars.forEach((s) => {
        const blink = Math.sin(frame * s.twinkleSpeed + s.twinkleOffset);
        const alpha = Math.max(0.05, s.baseAlpha + blink * 0.45);
        drawStar(s.x, s.y, s.size, s.color, alpha);
      });

      // ── Draw sparkle cross stars ──
      sparkles.forEach((s) => {
        const blink = Math.sin(frame * s.twinkleSpeed + s.twinkleOffset);
        const alpha = Math.max(0.1, 0.6 + blink * 0.4);
        drawSparkle(s.x, s.y, s.size, s.color, alpha);
      });

      // ── Draw & update shooting stars ──
      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i];
        ctx.save();
        ctx.globalAlpha = s.alpha;
        const grad = ctx.createLinearGradient(
          s.x, s.y,
          s.x - Math.cos(s.angle) * s.len,
          s.y - Math.sin(s.angle) * s.len
        );
        grad.addColorStop(0, "rgba(255,255,255,1)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth   = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - Math.cos(s.angle) * s.len, s.y - Math.sin(s.angle) * s.len);
        ctx.stroke();
        ctx.restore();

        // Move shooting star
        s.x     += Math.cos(s.angle) * s.speed;
        s.y     += Math.sin(s.angle) * s.speed;
        s.alpha -= 0.012;

        // Remove when faded or off screen
        if (s.alpha <= 0 || s.x > canvas.width + 50 || s.y > canvas.height + 50) {
          shooters.splice(i, 1);
        }
      }

      frame++;
      animId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(shooterInterval);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="dust-canvas" />;
}

// ── Main Component ─────────────────────
function Home() {

  // ── State ──────────────────────────────
  const [pulled,   setPulled]   = useState(false);
  const [dragging, setDragging] = useState(false);
  const [wireLen,  setWireLen]  = useState(80);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState(false);

  const startY = useRef(null);

  // ── Lamp drag (mouse) ──────────────────
  function onMouseDown(e) {
    setDragging(true);
    startY.current = e.clientY;
  }

  function onMouseMove(e) {
    if (!dragging) return;
    const diff = e.clientY - startY.current;
    if (diff > 0) setWireLen(Math.min(80 + diff, 200));
  }

  function onMouseUp(e) {
    if (!dragging) return;
    setDragging(false);
    if (e.clientY - startY.current > 60) setPulled(true);
    setWireLen(80);
  }

  // ── Lamp drag (touch) ──────────────────
  function onTouchStart(e) {
    setDragging(true);
    startY.current = e.touches[0].clientY;
  }

  function onTouchMove(e) {
    if (!dragging) return;
    const diff = e.touches[0].clientY - startY.current;
    if (diff > 0) setWireLen(Math.min(80 + diff, 200));
  }

  function onTouchEnd(e) {
    if (!dragging) return;
    setDragging(false);
    if (e.changedTouches[0].clientY - startY.current > 60) setPulled(true);
    setWireLen(80);
  }

  // ── Form submit ────────────────────────
  function handleSignIn(e) {
    e.preventDefault();
    setError("");

    if (!username && !password) return setError("Please enter your username and password.");
    if (!username)              return setError("Please enter your username.");
    if (!password)              return setError("Please enter your password.");
    if (password.length < 6)   return setError("Password must be at least 6 characters.");

    setSuccess(true);
  }

  // ── Render ─────────────────────────────
  return (
    <div className="container" onMouseMove={onMouseMove} onMouseUp={onMouseUp}>

      {/* Universe star field background */}
      <StarCanvas />

      {/* Lamp */}
      <div className="lamp">
        <div className={`bulb ${pulled ? "bulb-on" : ""}`} />
        <div className="wire" style={{ height: wireLen }} />
        <div
          className="knot"
          onMouseDown={onMouseDown}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        />
      </div>

      {/* Light beam — only after pull */}
      {pulled && <div className="light" />}

      {/* Login card — only after pull */}
      {pulled && (
        <div className="card">

          {/* Success screen */}
          {success ? (
            <div className="success-box">
              <div className="success-icon">✓</div>
              <h2>Signed In!</h2>
              <p>Welcome, <strong>{username}</strong>!</p>
            </div>

          ) : (

            /* Sign-in form */
            <form onSubmit={handleSignIn} noValidate>
              <h1>Welcome Back</h1>
              <p>Please sign in to your account</p>

              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
              />

              {error && <div className="error-msg">{error}</div>}

              <button type="submit">SIGN IN</button>

              <span>
                Don't have an account? <a href="/">Sign Up</a>
              </span>
            </form>

          )}
        </div>
      )}

    </div>
  );
}

export default Home;