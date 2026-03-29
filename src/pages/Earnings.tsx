import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee, TrendingUp, Calendar } from "lucide-react";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from "recharts";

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

  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const ordersRef = ref(db, 'orders');
    const unsubscribe = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const orderList = Object.values(data) as any[];
        const deliveredOrders = orderList.filter(o => o.status === 'delivered');
        
        // Robust amount calculation
        const calculateOrderAmount = (order: any) => {
          return order.amount || order.total || order.items?.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0) || 0;
        };

        const totalEarnings = deliveredOrders.reduce((acc, curr) => acc + calculateOrderAmount(curr), 0);
        
        // Mocking chart data for the last 5 days
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        const mockChart = days.map(day => ({
          name: day,
          amount: Math.floor(Math.random() * 500) + 200
        }));

        setChartData(mockChart);
        setStats({
          today: Math.floor(totalEarnings * 0.2),
          week: Math.floor(totalEarnings * 0.7),
          month: totalEarnings,
          total: totalEarnings,
          todayCount: Math.floor(deliveredOrders.length * 0.2),
          weekCount: Math.floor(deliveredOrders.length * 0.7),
          monthCount: deliveredOrders.length
        });
      }
    });
    return () => unsubscribe();
  }, []);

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

        {/* Earnings Chart */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700">
          <h3 className="font-bold text-gray-800 dark:text-white mb-4 px-1">Weekly Performance</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold', fill: '#9CA3AF'}} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="amount" radius={[6, 6, 6, 6]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#FF6B00' : '#FED7AA'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-gray-800 dark:text-white px-1">Earnings Summary</h3>
          <div className="grid grid-cols-1 gap-3">
            {[
              { period: "Today", amount: stats.today, orders: stats.todayCount, color: "bg-orange-500" },
              { period: "This Week", amount: stats.week, orders: stats.weekCount, color: "bg-blue-600" },
            ].map((item) => (
              <Card key={item.period} className="border-none shadow-sm rounded-2xl overflow-hidden dark:bg-gray-800">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center text-white`}>
                      <Calendar size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">{item.period}</p>
                      <h4 className="text-xl font-black text-gray-800 dark:text-white">₹{item.amount}</h4>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Orders</p>
                    <p className="font-bold text-gray-700 dark:text-gray-300">{item.orders}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Earnings;