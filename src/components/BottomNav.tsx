import { Home, ClipboardList, IndianRupee, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const BottomNav = () => {
  const location = useLocation();
  
  const navItems = [
    { icon: Home, label: "HOME", path: "/" },
    { icon: ClipboardList, label: "ORDERS", path: "/orders" },
    { icon: IndianRupee, label: "EARNINGS", path: "/earnings" },
    { icon: User, label: "PROFILE", path: "/profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 flex justify-around items-center z-50 pb-safe">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center space-y-1 transition-colors",
              isActive ? "text-[#FF6B00]" : "text-gray-400"
            )}
          >
            <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-bold">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNav;