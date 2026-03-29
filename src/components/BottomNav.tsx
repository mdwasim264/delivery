import { Home, ClipboardList, IndianRupee, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";

const BottomNav = () => {
  const location = useLocation();
  const [activeOrderCount, setActiveOrderCount] = useState(0);

  useEffect(() => {
    const ordersRef = ref(db, 'orders');
    const unsubscribe = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const orderList = Object.values(data) as any[];
        // Count orders that are NOT delivered
        const count = orderList.filter(o => o.status !== 'delivered').length;
        setActiveOrderCount(count);
      } else {
        setActiveOrderCount(0);
      }
    });
    return () => unsubscribe();
  }, []);
  
  const navItems = [
    { icon: Home, label: "HOME", path: "/" },
    { icon: ClipboardList, label: "ORDERS", path: "/orders", badge: activeOrderCount },
    { icon: IndianRupee, label: "EARNINGS", path: "/earnings" },
    { icon: User, label: "PROFILE", path: "/profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-4 py-2 flex justify-around items-center z-50 pb-safe shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center space-y-1 transition-all relative",
              isActive ? "text-[#FF6B00]" : "text-gray-400"
            )}
          >
            <div className="relative">
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900 animate-in zoom-in duration-300">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNav;