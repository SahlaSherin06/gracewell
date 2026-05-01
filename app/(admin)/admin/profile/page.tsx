"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Shield,
  Key,
  Eye,
  EyeOff,
  Save,
  Loader2,
  CheckCircle2,
  Bell,
  LogOut,
  UserCircle
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "@/context/authContext";

export default function AdminProfilePage() {
  const { user, setUser, logout } = useAuth();
  
  // States
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("personal"); // 'personal', 'security', 'notifications'

  // Form States
  const [formData, setFormData] = useState({
    name: "Sahla Admin",
    email: "sahla@gmail.com",
    phone: "+1 (555) 123-4567",
    address: "Gracewell Hospital HQ, NY",
    bio: "System Administrator for Gracewell Medical Platform."
  });

  const [securityData, setSecurityData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [preferences, setPreferences] = useState({
    appointments: true,
    leaves: true,
    updates: true,
  });

  // UI Toggles
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  useEffect(() => {
    // Populate form data if user context exists
    if (user) {
      const u = user as any;
      setFormData({
        name: u.name || u.adminName || "System Admin",
        email: u.email || u.adminEmail || "admin@gracewell.com",
        phone: u.phone || "+1 (555) 000-0000",
        address: u.address || "Gracewell HQ",
        bio: u.bio || "System Administrator"
      });
    }
    const savedPrefs = localStorage.getItem('admin_prefs');
    if (savedPrefs) {
      try { setPreferences(JSON.parse(savedPrefs)); } catch {}
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSecurityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSecurityData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.id) return;

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/admins/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminName: formData.name,
          adminEmail: formData.email,
          phone: formData.phone,
          address: formData.address,
          bio: formData.bio,
        }),
      });

      if (!response.ok) throw new Error("Failed to update profile");
      
      const updatedUser = await response.json();
      
      // Update context and localStorage
      const mergedUser = { 
        ...user, 
        ...updatedUser, 
        name: updatedUser.adminName, 
        email: updatedUser.adminEmail 
      };
      setUser(mergedUser as any);
      localStorage.setItem("gracewell_user", JSON.stringify(mergedUser));

      toast.success("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while saving profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.id) return;
    
    if (securityData.newPassword !== securityData.confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/admins/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: securityData.newPassword }),
      });

      if (!response.ok) throw new Error("Failed to update password");

      toast.success("Password updated successfully!");
      setSecurityData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while updating password.");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = () => {
    localStorage.setItem('admin_prefs', JSON.stringify(preferences));
    toast.success("Preferences updated successfully!");
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex-1 min-w-0 font-sans">
      <div className="max-w-[1200px] mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Page Header - Premium Glass UI */}
        <div className="relative overflow-hidden bg-[#1E3A5F] shadow-lg shadow-blue-900/20 rounded-3xl p-6 md:p-8">
          <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
              <div className="relative group">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/10 backdrop-blur-md p-1 shadow-lg border border-white/20">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden relative">
                     <span className="text-3xl font-black text-[#1E3A5F]">
                       {getInitials(formData.name)}
                     </span>
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 bg-emerald-500 w-6 h-6 sm:w-7 sm:h-7 rounded-full border-4 border-[#1E3A5F] flex items-center justify-center shadow-sm">
                  <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                </div>
              </div>
              
              <div className="mt-2 sm:mt-0 flex flex-col justify-center">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">{formData.name}</h1>
                <p className="text-blue-100 font-bold bg-white/10 backdrop-blur-sm px-3 py-1 rounded-lg inline-block text-xs sm:text-sm border border-white/10">Super Administrator</p>
              </div>
            </div>
            
            <div className="flex items-center justify-center w-full sm:w-auto">
              <button 
                onClick={logout}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-white/10 backdrop-blur-md px-6 py-3 text-sm font-bold text-white shadow-sm border border-white/20 hover:bg-white hover:text-rose-600 transition-all focus:outline-none"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col lg:flex-row gap-8 w-full min-w-0">
          
          {/* Left Sidebar Navigation */}
          <div className="w-full lg:w-72 space-y-2 flex-shrink-0">
            <button 
              onClick={() => setActiveTab('personal')}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold transition-all ${
                activeTab === 'personal' 
                  ? 'bg-[#1E3A5F] text-white shadow-lg shadow-blue-900/20 border border-[#1E3A5F]' 
                  : 'text-slate-500 bg-white border border-slate-100 hover:bg-slate-50 hover:text-slate-900 shadow-sm'
              }`}
            >
              <UserCircle className={`w-5 h-5 ${activeTab === 'personal' ? 'text-blue-200' : 'text-slate-400'}`} />
              Personal Details
            </button>
            <button 
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold transition-all ${
                activeTab === 'security' 
                  ? 'bg-[#1E3A5F] text-white shadow-lg shadow-blue-900/20 border border-[#1E3A5F]' 
                  : 'text-slate-500 bg-white border border-slate-100 hover:bg-slate-50 hover:text-slate-900 shadow-sm'
              }`}
            >
              <Shield className={`w-5 h-5 ${activeTab === 'security' ? 'text-blue-200' : 'text-slate-400'}`} />
              Security & Password
            </button>
            <button 
              onClick={() => setActiveTab('notifications')}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold transition-all ${
                activeTab === 'notifications' 
                  ? 'bg-[#1E3A5F] text-white shadow-lg shadow-blue-900/20 border border-[#1E3A5F]' 
                  : 'text-slate-500 bg-white border border-slate-100 hover:bg-slate-50 hover:text-slate-900 shadow-sm'
              }`}
            >
              <Bell className={`w-5 h-5 ${activeTab === 'notifications' ? 'text-blue-200' : 'text-slate-400'}`} />
              Preferences
            </button>
          </div>

          {/* Right Content Area */}
          <div className="flex-1 min-w-0">
            
            {/* Personal Details Tab */}
            {activeTab === 'personal' && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_20px_rgb(0,0,0,0.04)] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-xl font-extrabold text-[#1E3A5F]">Personal Information</h2>
                  <p className="text-sm font-medium text-slate-500 mt-1">Update your personal details and contact info.</p>
                </div>
                
                <form onSubmit={handleSaveProfile} className="p-6 md:p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <User className="w-4 h-4 text-slate-400" />
                        </div>
                        <input 
                          type="text" 
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Mail className="w-4 h-4 text-slate-400" />
                        </div>
                        <input 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Phone className="w-4 h-4 text-slate-400" />
                        </div>
                        <input 
                          type="text" 
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Location / Address</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <MapPin className="w-4 h-4 text-slate-400" />
                        </div>
                        <input 
                          type="text" 
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="col-span-1 md:col-span-2 space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bio / Description</label>
                      <textarea 
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all shadow-sm resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex justify-end">
                    <button 
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3 bg-[#1E3A5F] hover:bg-blue-900 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:transform-none"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_20px_rgb(0,0,0,0.04)] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-xl font-extrabold text-[#1E3A5F] flex items-center gap-2">
                    <Shield className="w-6 h-6 text-blue-500" /> Password Settings
                  </h2>
                  <p className="text-sm font-medium text-slate-500 mt-1">Ensure your account is using a long, random password to stay secure.</p>
                </div>
                
                <form onSubmit={handleUpdatePassword} className="p-6 md:p-8 space-y-6">
                  <div className="max-w-md space-y-6 w-full">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Current Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Key className="w-4 h-4 text-slate-400" />
                        </div>
                        <input 
                          type={showCurrentPass ? "text" : "password"} 
                          name="currentPassword"
                          value={securityData.currentPassword}
                          onChange={handleSecurityChange}
                          required
                          className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                        <button 
                          type="button"
                          onClick={() => setShowCurrentPass(!showCurrentPass)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 transition-colors"
                        >
                          {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-slate-100">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">New Password</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Shield className="w-4 h-4 text-slate-400" />
                          </div>
                          <input 
                            type={showNewPass ? "text" : "password"} 
                            name="newPassword"
                            value={securityData.newPassword}
                            onChange={handleSecurityChange}
                            required
                            className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                          />
                          <button 
                            type="button"
                            onClick={() => setShowNewPass(!showNewPass)}
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 transition-colors"
                          >
                            {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirm New Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Shield className="w-4 h-4 text-slate-400" />
                        </div>
                        <input 
                          type={showConfirmPass ? "text" : "password"} 
                          name="confirmPassword"
                          value={securityData.confirmPassword}
                          onChange={handleSecurityChange}
                          required
                          className={`w-full pl-11 pr-12 py-3 bg-slate-50 border ${securityData.confirmPassword && securityData.newPassword !== securityData.confirmPassword ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:bg-white transition-all shadow-sm`}
                        />
                        <button 
                          type="button"
                          onClick={() => setShowConfirmPass(!showConfirmPass)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 transition-colors"
                        >
                          {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {securityData.confirmPassword && securityData.newPassword !== securityData.confirmPassword && (
                        <p className="text-xs font-bold text-rose-500 mt-1">Passwords do not match</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex justify-start">
                    <button 
                      type="submit"
                      disabled={loading || !securityData.currentPassword || !securityData.newPassword || securityData.newPassword !== securityData.confirmPassword}
                      className="px-8 py-3 bg-[#1E3A5F] hover:bg-blue-900 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none disabled:shadow-none"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Key className="w-5 h-5" />}
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'notifications' && (
              <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_20px_rgb(0,0,0,0.04)] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-xl font-extrabold text-[#1E3A5F] flex items-center gap-2">
                    <Bell className="w-6 h-6 text-blue-500" /> Notification Preferences
                  </h2>
                  <p className="text-sm font-medium text-slate-500 mt-1">Choose what alerts you want to receive.</p>
                </div>
                
                <div className="p-6 md:p-8 space-y-6">
                  <div className="space-y-4">
                    {[
                      { key: 'appointments', title: 'New Appointment Alerts', desc: 'Get notified when a new appointment is booked.' },
                      { key: 'leaves', title: 'Leave Requests', desc: 'Receive alerts when a doctor requests leave.' },
                      { key: 'updates', title: 'System Updates', desc: 'Get notified about platform updates and maintenance.' },
                    ].map(pref => (
                      <div 
                        key={pref.key} 
                        onClick={() => setPreferences(prev => ({ ...prev, [pref.key as keyof typeof prev]: !prev[pref.key as keyof typeof prev] }))}
                        className="flex items-start justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-white hover:border-blue-100 hover:shadow-sm transition-all cursor-pointer group"
                      >
                        <div className="pr-4">
                          <p className="font-bold text-slate-900">{pref.title}</p>
                          <p className="text-sm font-medium text-slate-500 mt-0.5">{pref.desc}</p>
                        </div>
                        <div className="pt-1 flex-shrink-0">
                          <label className="relative inline-flex items-center cursor-pointer pointer-events-none">
                            <input type="checkbox" className="sr-only peer" checked={preferences[pref.key as keyof typeof preferences]} readOnly />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex justify-end">
                    <button 
                       onClick={handleSavePreferences}
                       className="px-8 py-3 bg-[#1E3A5F] hover:bg-blue-900 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
                    >
                      Save Preferences
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
