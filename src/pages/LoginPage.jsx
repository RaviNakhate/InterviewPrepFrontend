import { useState } from "react";
import { Flame, Mail, Lock, Eye, EyeOff, AlertCircle, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";

export default function LoginPage({
  onAuthSuccess,
  onSwitchToRegister,
  onSwitchToForgotPassword,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loginFlag, setLoginFlag] = useState(false);
  const [isGoogleLoadingFlag,SetIsGoogleLoadingFlag] = useState(false);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const url = import.meta.env.VITE_URL;

  const handleGmailLogin = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.endsWith("@gmail.com")) {
      setError("Please enter a valid @gmail.com address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoginFlag(true);
    try {
    const response = await fetch(`${url}/api/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        password: password.trim(),
        mode: "login",
      }),
    });
    const data = await response.json();
    

    if (!response.ok) {
      setError(data.detail);
      throw new Error(data.detail || "Failed to send message.");
    }

    onAuthSuccess(data);

  } catch (error) {
    console.error("Contact API Error:", error);
  }
  setLoginFlag(false);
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
          <h1 className="mt-4 text-2xl font-bold">Welcome back</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Log in to access your dashboard and interview history
          </p>
        </div>

        {/* Continue with Google Button */}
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
                text="continue_with"     // "signin_with" | "signup_with" | "continue_with" | "signin"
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

        {/* Login Form */}
        <form onSubmit={handleGmailLogin} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Gmail Address
            </label>
            <div className="relative mt-1">
              <Mail className="absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-300">
                Password
              </label>
              <Link
                to ="/forgot-password"
                className="text-xs font-medium text-indigo-400 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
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
            { loginFlag ? <LoaderCircle className="animate-spin h-3 w-3 text-primary" />:<>Sign In with Gmail</>}
            
          </button>
        </form>

        {/* Switch to Register */}
        <p className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <Link
            to="/register"
            type="button"
            className="font-semibold text-indigo-400 hover:underline"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}