import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { User, Phone, Mail, LogOut, ShieldCheck, Bell, HelpCircle } from "lucide-react";
import { showSuccess } from "@/utils/toast";

const Profile = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleLogout = async () => {
    await signOut(auth);
    showSuccess("Logged out successfully");
    navigate("/login");
  };

  const menuItems = [
    { icon: ShieldCheck, label: "Account Security", color: "text-blue-500" },
    { icon: Bell, label: "Notification Settings", color: "text-purple-500" },
    { icon: HelpCircle, label: "Help & Support", color: "text-green-500" },
  ];

  return (
    <AppLayout title="MY PROFILE">
      <div className="space-y-6">
        {/* Profile Header */}
        <div className="flex flex-col items-center py-6">
          <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg mb-4">
            <User size={48} className="text-[#FF6B00]" />
          </div>
          <h2 className="text-2xl font-black text-gray-800">{user?.displayName || "Delivery Partner"}</h2>
          <p className="text-sm font-bold text-[#FF6B00] bg-orange-50 px-4 py-1 rounded-full mt-1">ID: DP-7842</p>
        </div>

        {/* Info Cards */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-50 overflow-hidden">
          <div className="p-4 flex items-center gap-4 border-b border-gray-50">
            <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
              <Mail size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Email Address</p>
              <p className="text-sm font-bold text-gray-700">{user?.email || "Not available"}</p>
            </div>
          </div>
          <div className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
              <Phone size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Phone Number</p>
              <p className="text-sm font-bold text-gray-700">+91 98765 43210</p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-2">
          {menuItems.map((item) => (
            <button key={item.label} className="w-full bg-white p-4 rounded-2xl flex items-center justify-between border border-gray-50 active:scale-[0.98] transition-transform">
              <div className="flex items-center gap-4">
                <item.icon size={20} className={item.color} />
                <span className="font-bold text-gray-700 text-sm">{item.label}</span>
              </div>
              <div className="w-6 h-6 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                <User size={14} />
              </div>
            </button>
          ))}
        </div>

        {/* Logout Button */}
        <Button 
          variant="destructive" 
          className="w-full h-14 rounded-2xl font-bold text-lg gap-2 shadow-lg shadow-red-100 mt-4"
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