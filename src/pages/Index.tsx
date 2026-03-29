import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useState, useEffect } from "react";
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

  useEffect(() => {
    if (!user) return;
    
    // Sync Online Status
    const driverRef = ref(db, `drivers/${user.uid}`);
    update(driverRef, { isOnline, lastActive: new Date().toISOString() });

    const ordersRef = ref(db, 'orders');
    
    // Stats Listener
    const unsubscribeStats = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const orderList = Object.values(data) as any[];
        const assigned = orderList.filter(o => o.status === 'pending').length;
        const delivered = orderList.filter(o => o.status === 'delivered').length;
        const pending = orderList.filter(o => o.status === 'picked' || o.status === 'out_for_delivery').length;
        const earnings = orderList
          .filter(o => o.status === 'delivered')
          .reduce((acc, curr) => acc + (curr.amount || 0), 0);

        setStats({ assigned, delivered, pending, earnings });
      }
    });

    // New Order Notification
    const newOrderQuery = query(ref(db, 'orders'), limitToLast(1));
    let initialLoad = true;
    const unsubscribeNotify = onValue(newOrderQuery, (snapshot) => {
      if (initialLoad) {
        initialLoad = false;
        return;
      }
      if (isOnline) {
        showSuccess("New Order Assigned!");
        if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
      }
    });

    return () => {
      unsubscribeStats();
      unsubscribeNotify();
    };
  }, [isOnline, user]);

  const statCards = [
    { label: "Assigned", value: stats.assigned.toString().padStart(2, '0'), icon: ClipboardList, color: "text-blue-500", bg: "bg-blue-50" },
    { label: "Delivered", value: stats.delivered.toString().padStart(2, '0'), icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50" },
    { label: "Pending", value: stats.pending.toString().padStart(2, '0'), icon: Clock, color: "text-orange-500", bg: "bg-orange-50" },
    { label: "Earnings", value: `₹${stats.earnings}`, icon: IndianRupee, color: "text-purple-500", bg: "bg-purple-50" },
  ];

  return (
    <AppLayout title="DIPRAJ PANI PURI">
      <div className="space-y-6">
        <div className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between border border-gray-100">
          <div>
            <h2 className="font-bold text-lg">{isOnline ? "You are Online" : "You are Offline"}</h2>
            <p className="text-xs text-gray-500">{isOnline ? "Ready to receive orders" : "Go online to start working"}</p>
          </div>
          <Switch 
            checked={isOnline} 
            onCheckedChange={setIsOnline}
            className="data-[state=checked]:bg-green-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {statCards.map((stat) => (
            <Card key={stat.label} className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardContent className={`p-4 flex flex-col items-center justify-center space-y-2 ${stat.bg}`}>
                <stat.icon className={stat.color} size={24} />
                <span className="text-2xl font-black text-gray-800">{stat.value}</span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{stat.label}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-gray-700 px-1">Recent Activity</h3>
          {stats.assigned > 0 ? (
            <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex items-center gap-4 animate-pulse">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white">
                <BellRing size={20} />
              </div>
              <div>
                <p className="font-bold text-orange-800 text-sm">New Order Waiting!</p>
                <p className="text-xs text-orange-600">You have {stats.assigned} pending orders.</p>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-dashed border-gray-300 flex flex-col items-center justify-center text-center space-y-2">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center">
                <ClipboardList className="text-gray-300" />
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