import { useState } from "react";
import {
  Flame,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Send,
  ArrowLeft,
  LoaderCircle
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(3); // 1: Email, 2: Verify OTP, 3: Reset Password
  const [email, setEmail] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [sendOtpFlag,setSendOtpFlag] = useState(false);
  const [verifyOtpFlag,setVerifyOtpFlag] = useState(false);
  const [updatePasswordFlag,setUpdatePasswordFlag] = useState(false);
  const url = import.meta.env.VITE_URL;
    const navigate = useNavigate();
  

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    setError("");

    setEmail(email.trim().toLowerCase());
    if (!email.endsWith("@gmail.com") || email.split("@")[0].length < 1) {
      setError("Please enter a valid @gmail.com.");
      return;
    }

    setSendOtpFlag(true);
    try {
    const response = await fetch(`${url}/api/auth/forgot-password`, {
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

    setOtpInput("");
    setStep(2);
    setStatusMessage(`Reset OTP sent to ${email}`);

  } catch (error) {
    console.error("Contact API Error:", error);
  } finally {
    setSendOtpFlag(false)
  }

};


  const handleVerifyResetOtp = async (e) => {
    e.preventDefault();
    setStatusMessage("");
    setError("");

    setVerifyOtpFlag(true);
    try {
    const response = await fetch(`${url}/api/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        mode: "verify_otp",
        otp: otpInput
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.detail);
      throw new Error(data.detail || "Failed to send message.");
    }

    setStep(3);
    setStatusMessage("OTP verified! Create your new password below.");

  } catch (error) {
    console.error("Contact API Error:", error);
  } finally {
    setVerifyOtpFlag(false)
  }
  };



  const handleResetPassword = async(e) => {
    e.preventDefault();
    setError("");
    setStatusMessage("");

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setUpdatePasswordFlag(true)

    // API call
    try {
    const response = await fetch(`${url}/api/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        password: newPassword.trim(),
        mode: "reset_password",
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.detail);
      throw new Error(data.detail || "Failed to send message.");
    }

   setStatusMessage("Password reset successfully! Redirecting to login...");
   setTimeout(() => {
      navigate("/");
    }, 1500);

  } catch (error) {
    console.error("Contact API Error:", error);
  } finally {
    setUpdatePasswordFlag(false)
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
          <h1 className="mt-4 text-2xl font-bold">Reset your password</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {step === 1 && "Enter your registered Gmail to receive a reset OTP"}
            {step === 2 && "Enter the 6-digit verification code sent to your Gmail"}
            {step === 3 && "Choose a strong new password for your account"}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Status Info */}
        {statusMessage && (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Step 1: Enter Gmail */}
        {step === 1 && (
          <form onSubmit={handleSendResetOtp} noValidate className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Registered Gmail Address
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

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500"
            >
            { sendOtpFlag?
                  <LoaderCircle className="animate-spin h-4 w-4 text-primary" />: 
                  <>
                    <Send className="h-4 w-4" />
                    Send Reset OTP
                  </>
            }

              
            </button>
          </form>
        )}

        {/* Step 2: Verify OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyResetOtp} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Enter 6-Digit OTP
              </label>
              <div className="relative mt-1">
                <KeyRound className="absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm tracking-widest text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={otpInput.length < 6}
              className="flex items-center justify-center w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              { verifyOtpFlag?
                  <LoaderCircle className="animate-spin h-4 w-4 text-primary" />: 
                  <>Verify OTP</>
              }
            </button>

            <button
              type="button"
              onClick={() => {
                setStep(1);
                setError("");
                setStatusMessage("");
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-slate-200"
            >
              Change Gmail address or resend OTP
            </button>
          </form>
        )}

        {/* Step 3: Set New Password */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                New Password
              </label>
              <div className="relative mt-1">
                <Lock className="absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Confirm New Password
              </label>
              <div className="relative mt-1">
                <Lock className="absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center justify-center w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500"
            >
              { updatePasswordFlag?
                  <LoaderCircle className="animate-spin h-4 w-4 text-primary" />: 
                  <> Update Password</>
              }
            </button>
          </form>
        )}

        {/* Back to Login */}
        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-400 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}