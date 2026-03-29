import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useState, useEffect, useRef } from "react";
import { ClipboardList, CheckCircle2, Clock, IndianRupee, BellRing } from "lucide-react";
import { db, auth } from "@/lib/firebase";
import { ref, onValue, limitToLast, query, update } from "firebase/database";
import { showSuccess } from "@/utils/toast";

const Index = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [stats, setStats] = useState({
    assigned: 0,
    delivered: 0,
    pending: 0,
    earnings: 0
  });

  const user = auth.currentUser;
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize notification sound
    audioRef.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
    
    if (!user) return;
    
    const driverRef = ref(db, `drivers/${user.uid}`);
    update(driverRef, { isOnline, lastActive: new Date().toISOString() });

    const ordersRef = ref(db, 'orders');
    
    const unsubscribeStats = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const orderList = Object.values(data) as any[];
        
        // 1. Assigned: New orders that are pending
        const assigned = orderList.filter(o => o.status === 'pending' || !o.status).length;
        
        // 2. Delivered: Completed orders
        const delivered = orderList.filter(o => o.status === 'delivered').length;
        
        // 3. Pending: Orders in progress (Picked or Out for delivery)
        const pending = orderList.filter(o => o.status === 'picked' || o.status === 'out_for_delivery').length;
        
        // Robust amount calculation
        const calculateOrderAmount = (order: any) => {
          return order.amount || order.total || order.items?.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0) || 0;
        };

        const earnings = orderList
          .filter(o => o.status === 'delivered')
          .reduce((acc, curr) => acc + calculateOrderAmount(curr), 0);

        setStats({ assigned, delivered, pending, earnings });
      } else {
        setStats({ assigned: 0, delivered: 0, pending: 0, earnings: 0 });
      }
    });

    const newOrderQuery = query(ref(db, 'orders'), limitToLast(1));
    let initialLoad = true;
    const unsubscribeNotify = onValue(newOrderQuery, (snapshot) => {
      if (initialLoad) {
        initialLoad = false;
        return;
      }
      if (isOnline) {
        showSuccess("New Order Assigned!");
        audioRef.current?.play().catch(e => console.log("Audio play blocked"));
        if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
      }
    });

    return () => {
      unsubscribeStats();
      unsubscribeNotify();
    };
  }, [isOnline, user]);

  const statCards = [
    { label: "Assigned", value: stats.assigned.toString().padStart(2, '0'), icon: ClipboardList, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Delivered", value: stats.delivered.toString().padStart(2, '0'), icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/20" },
    { label: "Pending", value: stats.pending.toString().padStart(2, '0'), icon: Clock, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-900/20" },
    { label: "Earnings", value: `₹${stats.earnings}`, icon: IndianRupee, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20" },
  ];

  return (
    <AppLayout title="DIPRAJ PANI PURI">
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm flex items-center justify-between border border-gray-100 dark:border-gray-700">
          <div>
            <h2 className="font-bold text-lg dark:text-white">{isOnline ? "You are Online" : "You are Offline"}</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">{isOnline ? "Ready to receive orders" : "Go online to start working"}</p>
          </div>
          <Switch 
            checked={isOnline} 
            onCheckedChange={setIsOnline}
            className="data-[state=checked]:bg-green-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {statCards.map((stat) => (
            <Card key={stat.label} className="border-none shadow-sm rounded-2xl overflow-hidden dark:bg-gray-800">
              <CardContent className={`p-4 flex flex-col items-center justify-center space-y-2 ${stat.bg}`}>
                <stat.icon className={stat.color} size={24} />
                <span className="text-2xl font-black text-gray-800 dark:text-white">{stat.value}</span>
                <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{stat.label}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-gray-700 dark:text-gray-300 px-1">Recent Activity</h3>
          {stats.assigned > 0 ? (
            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-2xl border border-orange-100 dark:border-orange-900/30 flex items-center gap-4 animate-pulse">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white">
                <BellRing size={20} />
              </div>
              <div>
                <p className="font-bold text-orange-800 dark:text-orange-200 text-sm">New Order Waiting!</p>
                <p className="text-xs text-orange-600 dark:text-orange-400">You have {stats.assigned} pending orders.</p>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-center space-y-2">
              <div className="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <ClipboardList className="text-gray-300 dark:text-gray-600" />
              </div>
              <p className="text-sm text-gray-400">No new notifications</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Index;