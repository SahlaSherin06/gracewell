"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { API_URL } from "@/lib/api";
import { toast } from "react-toastify";
import Link from "next/link";

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const redirectTo = searchParams.get("redirect") || "/";

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    const patients = await fetch(`${API_URL}/patients`).then((res) =>
      res.json()
    );

    const doctors = await fetch(`${API_URL}/doctors`).then((res) =>
      res.json()
    );

    const admins = await fetch(`${API_URL}/admins`).then((res) =>
      res.json()
    );

    const foundPatient = patients.find(
      (p: any) => p.email === email && p.password === password
    );

    const foundDoctor = doctors.find(
      (d: any) => d.email === email && d.password === password
    );

    const foundAdmin = admins.find(
      (a: any) =>
        a.adminEmail === email && a.password === password
    );

    let user = null;

    if (foundAdmin) {
      user = { ...foundAdmin, role: "admin" };
    } else if (foundDoctor) {
      user = { ...foundDoctor, role: "doctor" };
    } else if (foundPatient) {
      user = { ...foundPatient, role: "patient" };
    }

    if (!user) {
      toast.error("Invalid email or password ❌");
      return;
    }

    login(user);

    toast.success("Login Successful ✅");

    const redirect = searchParams.get("redirect");

    if (redirect) {
      router.push(redirect);
    } else {
      if (user.role === "admin") {
        router.push("/admin/admindashboard");
      } else if (user.role === "doctor") {
        router.push("/doctor/doctordashboard");
      } else {
        router.push("/patientdashboard");
      }
    }
  } catch (error) {
    console.error(error);
    toast.error("Server error ❌");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="bg-[#1E3A5F] p-10 rounded-3xl shadow-2xl w-full max-w-sm text-white">
        <h2 className="text-3xl font-bold text-center mb-2">
          Gracewell Login
        </h2>

        <p className="text-blue-200 text-center mb-8 text-sm">
          Access your portal
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none placeholder:text-blue-200 text-white"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="w-full bg-white/10 border border-white/20 p-4 rounded-xl outline-none placeholder:text-blue-200 text-white"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            className={`w-full bg-[#2563EB] text-white py-4 rounded-xl font-bold transition-all ${
              loading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#3B82F6]"
            }`}
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-blue-200">
          No account?{" "}
          <Link
            href="/register"
            className="text-white font-bold hover:underline"
          >
            Register Now
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="text-slate-500 text-sm font-medium">Loading...</div>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}