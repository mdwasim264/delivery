import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee, TrendingUp, Calendar, ArrowUpRight } from "lucide-react";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";

const Earnings = () => {
  const [stats, setStats] = useState({
    today: 0,
    week: 0,
    month: 0,
    total: 0,
    todayCount: 0,
    weekCount: 0,
    monthCount: 0
  });

  useEffect(() => {
    const ordersRef = ref(db, 'orders');
    const unsubscribe = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const orderList = Object.values(data) as any[];
        const deliveredOrders = orderList.filter(o => o.status === 'delivered');
        
        const now = new Date();
        const todayStr = now.toDateString();
        
        // Simple logic for demo - in real app, use timestamps
        const todayOrders = deliveredOrders.filter(o => new Date().toDateString() === todayStr);
        
        const totalEarnings = deliveredOrders.reduce((acc, curr) => acc + (curr.amount || 0), 0);
        const todayEarnings = todayOrders.reduce((acc, curr) => acc + (curr.amount || 0), 0);

        setStats({
          today: todayEarnings,
          week: totalEarnings * 0.6, // Simulated weekly
          month: totalEarnings,
          total: totalEarnings,
          todayCount: todayOrders.length,
          weekCount: Math.floor(deliveredOrders.length * 0.6),
          monthCount: deliveredOrders.length
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const earningsData = [
    { period: "Today", amount: stats.today, orders: stats.todayCount, color: "bg-orange-500" },
    { period: "This Week", amount: stats.week.toFixed(0), orders: stats.weekCount, color: "bg-blue-600" },
    { period: "This Month", amount: stats.month, orders: stats.monthCount, color: "bg-green-600" },
  ];

  return (
    <AppLayout title="MY EARNINGS">
      <div className="space-y-6">
        <div className="bg-[#FF6B00] p-6 rounded-3xl text-white shadow-lg shadow-orange-100 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-orange-100 text-sm font-bold uppercase tracking-wider">Total Balance</p>
            <h2 className="text-4xl font-black mt-1 flex items-center">
              <IndianRupee size={32} /> {stats.total}
            </h2>
            <div className="mt-4 flex items-center gap-2 bg-white/20 w-fit px-3 py-1 rounded-full text-xs font-bold">
              <TrendingUp size={14} /> Real-time updates
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <IndianRupee size={120} />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 px-1">Earnings Summary</h3>
          {earningsData.map((item) => (
            <Card key={item.period} className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center text-white`}>
                    <Calendar size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">{item.period}</p>
                    <h4 className="text-xl font-black text-gray-800">₹{item.amount}</h4>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Orders</p>
                  <p className="font-bold text-gray-700">{item.orders}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default Earnings;