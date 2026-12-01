import { useState } from "react";
import {
  Flame,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Send,
  LoaderCircle 
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";


export default function RegisterPage({ onAuthSuccess, onSwitchToLogin }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [sucess, setSucess] = useState();
  const [googleCredential, setGoogleCredential] = useState("");

  // OTP states
  const [otpInput, setOtpInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);  // flag for otp box
  const [otpVerified, setOtpVerified] = useState(false);
  const [sendOtpFlag,setSendOtpFlag] = useState(false)
  const [verifyFlag,setVerifyFlag] = useState(false)
  const [registerFlag,setRegisterFlag] = useState(false)
  const [isGoogleLoadingFlag,SetIsGoogleLoadingFlag] = useState(false);

  const resetOtpState = () => {
    setOtpInput("");
    setOtpSent(false);
    setOtpVerified(false);
  };

  const url = import.meta.env.VITE_URL;
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const handleSendOtp = async() => {
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.endsWith("@gmail.com") || trimmedEmail.split("@")[0].length < 1) {
      setError("Please enter a valid @gmail.com address before sending OTP.");
      return;
    }

    setSendOtpFlag(true);
    try {
    const response = await fetch(`${url}/api/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        mode: "send_otp",
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.detail);
      throw new Error(data.detail || "Failed to send message.");
    }

    setOtpSent(true);
    setSucess(true);
    setOtpVerified(false);
    setOtpInput("");

  } catch (error) {
    console.error("Contact API Error:", error);
  }
  setSendOtpFlag(false)
  };


  const handleVerifyOtp = async() => {
    setError("");
    setSucess(false)
    setVerifyFlag(true)
     try {
    const response = await fetch(`${url}/api/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        otp: otpInput.trim(),
        mode: "verify_otp",
      }),
    });
    const data = await response.json();
    
    if (!response.ok) {
      setError(data.detail);
      throw new Error(data.detail || "Failed to send message.");
    }

    setOtpVerified(true);

  } catch (error) {
    console.error("Contact API Error:", error);
  }
  setVerifyFlag(false)

  };



  const handleRegisterSubmit = async(e) => {
    e.preventDefault();
    setError("");
    setSucess("");

    // validate check
    const displayName = /^[A-Za-z ]{4,}$/.test(name.trim()) ? name.trim() : null;
    if (!displayName) {
      setError("Please enter a valid name (minimum 4 letters, alphabets only).");
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.endsWith("@gmail.com")) {
      setError("Please enter a valid @gmail.com address.");
      return;
    }

    if (!otpVerified) {
      setError("Please verify your Gmail address with the 6-digit OTP first.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setRegisterFlag(true)

    // API call
    try {
    const response = await fetch(`${url}/api/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        mode: "register",
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.detail);
      throw new Error(data.detail || "Failed to send message.");
    }

    navigate("/login");

  } catch (error) {
    console.error("Contact API Error:", error);
  } finally {
    setRegisterFlag(false)
  }
  
};



const sendGoogleToken = async (token) => {
  setError("");

  try {
    SetIsGoogleLoadingFlag(true);
    const response = await fetch(`${url}/api/auth/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ credential: token }),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.detail || "Google sign-up failed.");
      throw new Error(data.detail || "Google sign-up failed.");
    }

    onAuthSuccess(data);
  } catch (error) {
    console.error("Google Auth Error:", error);
  } finally {
    SetIsGoogleLoadingFlag(false);
  }
};

  return (
    <div className="flex min-h-[82vh] items-center justify-center px-6 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30">
            <Flame className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Create your account</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Register to save your mock interviews and track progress
          </p>
        </div>

      {/* Sign up with Google Button */}
        <GoogleOAuthProvider clientId={googleClientId}>
            <div className="w-full flex justify-center my-5.5">
              {isGoogleLoadingFlag ? (
          <div
            role="status"
            aria-live="polite"
            className="w-[350px] h-10 flex items-center justify-center rounded-full border border-gray-300 bg-gray-50 text-sm font-medium text-gray-700"
          >
            <LoaderCircle className="animate-spin h-4 w-4 text-primary" />
          </div>
        ) : (
         <GoogleLogin
                onSuccess={(credentialResponse) => {
                  const token = credentialResponse.credential;
                  if (token) {
                    sendGoogleToken(token);
                  }
                }}
                onError={() => {
                  setError("Google login failed.");
                }}
                theme="outline"        // "outline" | "filled_blue" | "filled_black"
                size="large"           // "large" | "medium" | "small"
                shape="pill"           // "rectangular" | "pill" | "circle" | "square"
                text="signup_with"     // "signin_with" | "signup_with" | "continue_with" | "signin"
                logo_alignment="left"  // "left" | "center"
                width="350"            // numeric pixel width (up to 400)
              />
        )}
            </div>
        </GoogleOAuthProvider>


        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-800" />
          <span className="text-xs uppercase text-slate-500">or with Gmail</span>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* OTP Status Info */}
        {sucess && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>Otp sent to {email} and valid for 2 minutes</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Full Name
            </label>
            <div className="relative mt-1">
              <User className="absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Gmail Address + Send OTP */}
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Gmail Address
            </label>
            <div className="mt-1 flex gap-2">
              <div className="relative flex-1">
                <Mail className="absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (otpSent || otpVerified) resetOtpState();
                  }}
                  placeholder="yourname@gmail.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleSendOtp}
                disabled={otpSent || otpVerified}
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sendOtpFlag?
                  <LoaderCircle className="animate-spin h-3 w-3 text-primary" />: 
                  <>
                  <Send className="h-3.5 w-3.5" />
                  Send OTP
                  </>}
              </button>
            </div>
          </div>

          {/* OTP Input Box & Verify Button */}
          {otpSent && (
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Enter 6-Digit OTP
              </label>
              <div className="mt-1 flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    maxLength={6}
                    disabled={otpVerified}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm tracking-widest text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none disabled:opacity-60"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={otpVerified || otpInput.length < 6}
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition ${
                    otpVerified
                      ? "border border-emerald-500/40 bg-emerald-600/30 text-emerald-300"
                      : "bg-indigo-600 hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  }`}
                >
                { verifyFlag ?
                      <LoaderCircle className="animate-spin h-3 w-3 text-primary" />:
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {otpVerified ? "Verified" : "Verify OTP"}
                  </> }
               </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-10 pl-10 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-2.5 right-3 text-slate-500 hover:text-slate-300"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center justify-center w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500"
          >
            {registerFlag ?<LoaderCircle className="animate-spin h-3.5 w-3.5 text-primary" />:<>Register with Gmail</>}
          </button>
        </form>

        {/* Switch to Login */}
        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}

          <Link
            to="/login"
            type="button"
            className="font-semibold text-indigo-400 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}