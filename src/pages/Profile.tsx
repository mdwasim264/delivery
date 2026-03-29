import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { auth, db } from "@/lib/firebase";
import { signOut, updateProfile } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { User, Phone, Mail, LogOut, ShieldCheck, Bell, Moon, Sun, Edit2, Check } from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";
import { useState } from "react";
import { useTheme } from "next-themes";
import { Input } from "@/components/ui/input";
import { ref, update } from "firebase/database";

const Profile = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const user = auth.currentUser;
  
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.displayName || "Delivery Partner");
  const [phone, setPhone] = useState("+91 98765 43210"); // Mock phone

  const handleLogout = async () => {
    await signOut(auth);
    showSuccess("Logged out successfully");
    navigate("/login");
  };

  const handleSaveProfile = async () => {
    try {
      if (user) {
        await updateProfile(user, { displayName: name });
        await update(ref(db, `drivers/${user.uid}`), { name, phone });
        showSuccess("Profile updated!");
        setIsEditing(false);
      }
    } catch (error: any) {
      showError("Failed to update profile");
    }
  };

  return (
    <AppLayout title="MY PROFILE">
      <div className="space-y-6">
        {/* Profile Header */}
        <div className="flex flex-col items-center py-6">
          <div className="relative">
            <div className="w-24 h-24 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg mb-4">
              <User size={48} className="text-[#FF6B00]" />
            </div>
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className="absolute bottom-4 right-0 bg-[#FF6B00] text-white p-2 rounded-full shadow-md active:scale-90 transition-transform"
            >
              {isEditing ? <Check size={14} onClick={handleSaveProfile} /> : <Edit2 size={14} />}
            </button>
          </div>
          
          {isEditing ? (
            <div className="w-full max-w-[200px] space-y-2">
              <Input 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="text-center font-bold h-8 rounded-lg"
                placeholder="Enter Name"
              />
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-black text-gray-800 dark:text-white">{name}</h2>
              <p className="text-sm font-bold text-[#FF6B00] bg-orange-50 dark:bg-orange-900/20 px-4 py-1 rounded-full mt-1">ID: DP-7842</p>
            </>
          )}
        </div>

        {/* Theme Toggle */}
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-full bg-white dark:bg-gray-800 p-4 rounded-2xl flex items-center justify-between border border-gray-50 dark:border-gray-700 shadow-sm"
        >
          <div className="flex items-center gap-4">
            {theme === 'dark' ? <Sun size={20} className="text-yellow-500" /> : <Moon size={20} className="text-blue-500" />}
            <span className="font-bold text-gray-700 dark:text-gray-200 text-sm">
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          </div>
          <div className="w-12 h-6 bg-gray-100 dark:bg-gray-700 rounded-full relative">
            <div className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${theme === 'dark' ? 'right-1 bg-yellow-500' : 'left-1 bg-blue-500'}`} />
          </div>
        </button>

        {/* Info Cards */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700 overflow-hidden">
          <div className="p-4 flex items-center gap-4 border-b border-gray-50 dark:border-gray-700">
            <div className="w-10 h-10 bg-gray-50 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-400">
              <Mail size={20} />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Email Address</p>
              <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{user?.email || "Not available"}</p>
            </div>
          </div>
          <div className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-gray-50 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-400">
              <Phone size={20} />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Phone Number</p>
              {isEditing ? (
                <Input 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-7 text-sm font-bold border-none p-0 focus-visible:ring-0"
                />
              ) : (
                <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{phone}</p>
              )}
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <Button 
          variant="destructive" 
          className="w-full h-14 rounded-2xl font-bold text-lg gap-2 shadow-lg shadow-red-100 dark:shadow-none mt-4"
          onClick={handleLogout}
        >
          <LogOut size={20} /> LOGOUT
        </Button>

        <p className="text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest pb-4">
          App Version 1.0.2 (Stable)
        </p>
      </div>
    </AppLayout>
  );
};

export default Profile;