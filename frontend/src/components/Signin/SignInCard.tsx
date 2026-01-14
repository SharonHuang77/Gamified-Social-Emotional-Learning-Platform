import { useState, useEffect } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";



export default function LoginCard() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(false); 
  const [showForgotPopup, setShowForgotPopup] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

  const from = (location.state as any)?.from?.pathname as string | undefined;

  // ⭐ On mount: load remembered userId (if any)
  useEffect(() => {
    const savedId = localStorage.getItem("rememberedUserId");
    if (savedId) {
      setUserId(savedId);
      setRememberMe(true);
    }
  }, []);

  async function handleLogin() {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        credentials: "include", // IMPORTANT for session cookie
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, password, rememberMe }), // ⭐ send rememberMe to backend
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Login failed");
        return;
      }

      const user = data.user;
      console.log("Logged in:", data.user);

      // ⭐ Save or clear remembered userId
      if (rememberMe) {
        localStorage.setItem("rememberedUserId", userId);
      } else {
        localStorage.removeItem("rememberedUserId");
      }

      // 🎯 Decide where to go after login
      let target = "/signin";

      // 1) If we came from a protected page, go back there
      if (from && from !== "/signin") {
        target = from;
      } else if (user.role === "teacher") {
        // 2) Otherwise, role-based fallback
        target = "/teacherhomepage";
      } else if (user.role === "student") {
        target = "/studenthomepage";
      } else {
        target = "/signin"; // generic fallback
      }

      // 1) Navigate in SPA
      navigate(target, { replace: true });

      // 2) Force full reload so App's fetchUser() sees the session
      window.location.href = target;


    } catch (err) {
      console.error(err);
      alert("Network error");
    }
  }

  return (
    <div
      className="
        w-full max-w-md mx-auto
        bg-[#D6D863]
        rounded-3xl shadow-2xl ring-1 ring-black/20
        p-8 md:p-10
        font-chelsea
      "
    >
      {/* User ID label */}
      <label
        htmlFor="userId"
        className="block text-2xl md:text-3xl text-white text-left mb-2"
      >
        User ID
      </label>

      {/* User ID input */}
      <input
        id="userId"
        type="text"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        placeholder="Enter your user ID"
        className="
          w-full bg-white text-black placeholder-black/50
          rounded-2xl px-4 py-3 md:py-4 text-xl md:text-2xl
          shadow ring-1 ring-black/10 focus:outline-none focus:ring-4 focus:ring-black/20 mb-6
        "
      />

      {/* Password label */}
      <label
        htmlFor="password"
        className="block text-2xl md:text-3xl text-white text-left mb-2"
      >
        Password
      </label>

      {/* Password input with eye icon */}
      <div className="relative mb-6">
        <input
          id="password"
          type={showPwd ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="
            w-full bg-white text-black placeholder-black/50
            rounded-2xl px-4 py-3 md:py-4 pr-12
            text-xl md:text-2xl shadow ring-1 ring-black/10
            focus:outline-none focus:ring-4 focus:ring-black/20
          "
        />
        <button
          type="button"
          onClick={() => setShowPwd((s) => !s)}
          className="
            absolute right-4 top-1/2 -translate-y-1/2
            text-gray-600 hover:text-black
            p-0 bg-transparent border-none
            focus:outline-none
          "
        >
          {showPwd ? <FaEyeSlash size={24} /> : <FaEye size={24} />}
        </button>
      </div>

      {/* Remember me + Forgot password */}
      <div className="flex items-center justify-between mb-8">
        <label className="flex items-center gap-2 text-lg md:text-xl text-white">
          <input
            type="checkbox"
            className="scale-125 accent-black"
            checked={rememberMe}                         // ⭐ controlled
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          Remember me
        </label>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setShowForgotPopup(true);
          }}
          className="text-lg md:text-xl text-blue-700 hover:underline text-right"
        >
          Forgot password?
        </a>
      </div>

      {/* Login button */}
      <button
        type="button"
        onClick={handleLogin}
        className="
          w-full rounded-2xl py-3 md:py-4
          text-2xl md:text-3xl text-white
          bg-[#E39A3B] hover:bg-[#d98f34]
          shadow-lg ring-1 ring-black/10
          transition active:translate-y-px
        "
      >
        LOGIN
      </button>


      {/* Forgot Password Popup */}
      {showForgotPopup && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowForgotPopup(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-80 font-chelsea"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-4xl font-bold mb-3 text-center text-[#6C9747]">Password Help</h3>
            <p className="text-lg mb-4 text-center text-[#754024]">
              Please ask your teacher for help with your password.
            </p>
            <button
              onClick={() => setShowForgotPopup(false)}
              className="w-full bg-[#E39A3B] text-white rounded-xl py-2 text-xl hover:bg-[#d98f34]"
            >
              OK
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
