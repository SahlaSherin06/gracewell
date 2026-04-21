  // "use client";
  // import { useState } from "react";
  // import { useRouter } from "next/navigation";
  // import { registerPatient } from "@/lib/api";
  // import { toast } from "react-toastify";
  // import Link from "next/link";
  // import { useAuth } from "@/context/authContext";

  // export default function RegisterPage() {
  //   const router = useRouter();
  //   const { login } = useAuth(); // Get login function from context
  //   const [form, setForm] = useState({ 
  //     name: "", email: "", password: "", age: "", gender: "", phone: "", dob: "" ,role:"patientdashboard"
  //   });

  //   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  //     setForm({ ...form, [e.target.name]: e.target.value });
  //   };

  //   const handleSubmit = async (e: React.FormEvent) => {
  //     e.preventDefault();
  //     try {
  //       const newUser = await registerPatient(form);
  //       login(newUser); // ✅ Log the user in immediately in global state
  //       toast.success("Account created successfully!");
  //       router.push("/");
  //     } catch {
  //       toast.error("Failed to register. Try again.");
  //     }
  //   };

  //   const inputClass = "w-full border border-slate-300 text-[#0F172A] px-3.5 py-2.5 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all placeholder:text-slate-400";
  //   const labelClass = "block text-xs font-bold text-[#475569] mb-1 uppercase tracking-widest";

  //   return (
  //     <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center py-10 px-4 font-sans">
  //       <div className="bg-white p-7 md:p-9 rounded-2xl shadow-xl w-full max-w-md border border-slate-100 relative overflow-hidden">
  //         <div className="mb-7">
  //           <h2 className="text-2xl font-bold text-[#1E3A5F] mb-1">Join Gracewell</h2>
  //           <p className="text-sm text-[#475569]">Please fill in your details to create an account.</p>
  //         </div>

  //         <form onSubmit={handleSubmit} className="space-y-4">
  //           <div>
  //             <label className={labelClass}>Full Name</label>
  //             <input className={inputClass} name="name" placeholder="" onChange={handleChange} required />
  //           </div>

  //           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  //             <div>
  //               <label className={labelClass}>Email Address</label>
  //               <input className={inputClass} name="email" type="email" placeholder="" onChange={handleChange} required />
  //             </div>
  //             <div>
  //               <label className={labelClass}>Password</label>
  //               <input className={inputClass} type="password" name="password" placeholder="" onChange={handleChange} required />
  //             </div>
  //           </div>

  //           <div className="grid grid-cols-2 gap-4">
  //             <div>
  //               <label className={labelClass}>Phone Number</label>
  //               <input className={inputClass} name="phone" placeholder="" onChange={handleChange} />
  //             </div>
  //             <div>
  //               <label className={labelClass}>Age</label>
  //               <input className={inputClass} name="age" type="number" placeholder="" onChange={handleChange} />
  //             </div>
  //           </div>

  //           <div className="grid grid-cols-2 gap-4">
  //             <div>
  //               <label className={labelClass}>Gender</label>
  //               <select className={`${inputClass} bg-white`} name="gender" onChange={handleChange}>
  //                 <option value="">Select</option>
  //                 <option>Male</option>
  //                 <option>Female</option>
  //               </select>
  //             </div>
  //             <div>
  //               <label className={labelClass}>Date of Birth</label>
  //               <input className={`${inputClass} text-slate-500`} type="date" name="dob" onChange={handleChange} />
  //             </div>
  //           </div>

  //           <button className="w-full bg-[#1E3A5F] text-white py-3 mt-5 rounded-lg font-black text-xs uppercase tracking-[0.2em] transition-all hover:bg-[#2563EB] hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-blue-900/10" type="submit">
  //             Register
  //           </button>
  //         </form>

  //         <p className="mt-7 text-center text-sm text-[#475569]">
  //           Already have an account? <Link href="/login" className="text-[#2563EB] font-bold hover:underline">Sign In</Link>
  //         </p>
  //       </div>
  //     </div>
  //   );
  // }



  "use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerPatient } from "@/lib/api";
import { toast } from "react-toastify";
import Link from "next/link";
import { useAuth } from "@/context/authContext";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth(); // Get login function from context
  const [form, setForm] = useState({ 
    name: "", 
    email: "", 
    password: "", 
    age: "", 
    gender: "", 
    phone: "", 
    dob: "", 
    role: "patient" // ✅ FIXED
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newUser = await registerPatient(form);

      // ✅ ADD ROLE HERE
      const userWithRole = { ...newUser, role: "patient" };

      login(userWithRole); // ✅ Log the user in immediately in global state
      toast.success("Account created successfully!");
      router.push("/");
    } catch {
      toast.error("Failed to register. Try again.");
    }
  };

  const inputClass = "w-full border border-slate-300 text-[#0F172A] px-3.5 py-2.5 rounded-lg focus:ring-2 focus:ring-[#3B82F6] focus:border-[#3B82F6] outline-none transition-all placeholder:text-slate-400";
  const labelClass = "block text-xs font-bold text-[#475569] mb-1 uppercase tracking-widest";

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center py-10 px-4 font-sans">
      <div className="bg-white p-7 md:p-9 rounded-2xl shadow-xl w-full max-w-md border border-slate-100 relative overflow-hidden">
        <div className="mb-7">
          <h2 className="text-2xl font-bold text-[#1E3A5F] mb-1">Join Gracewell</h2>
          <p className="text-sm text-[#475569]">Please fill in your details to create an account.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Full Name</label>
            <input className={inputClass} name="name" placeholder="" onChange={handleChange} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Email Address</label>
              <input className={inputClass} name="email" type="email" placeholder="" onChange={handleChange} required />
            </div>
            <div>
              <label className={labelClass}>Password</label>
              <input className={inputClass} type="password" name="password" placeholder="" onChange={handleChange} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Phone Number</label>
              <input className={inputClass} name="phone" placeholder="" onChange={handleChange} />
            </div>
            <div>
              <label className={labelClass}>Age</label>
              <input className={inputClass} name="age" type="number" placeholder="" onChange={handleChange} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Gender</label>
              <select className={`${inputClass} bg-white`} name="gender" onChange={handleChange}>
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Date of Birth</label>
              <input className={`${inputClass} text-slate-500`} type="date" name="dob" onChange={handleChange} />
            </div>
          </div>

          <button className="w-full bg-[#1E3A5F] text-white py-3 mt-5 rounded-lg font-black text-xs uppercase tracking-[0.2em] transition-all hover:bg-[#2563EB] hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-blue-900/10" type="submit">
            Register
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#475569]">
          Already have an account? <Link href="/login" className="text-[#2563EB] font-bold hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}