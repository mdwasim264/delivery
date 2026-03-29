import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee, TrendingUp, Calendar, ArrowUpRight } from "lucide-react";

const Earnings = () => {
  const earningsData = [
    { period: "Today", amount: "450", orders: 12, color: "bg-orange-500" },
    { period: "This Week", amount: "2,800", orders: 74, color: "bg-blue-600" },
    { period: "This Month", amount: "12,450", orders: 312, color: "bg-green-600" },
  ];

  return (
    <AppLayout title="MY EARNINGS">
      <div className="space-y-6">
        {/* Total Balance Card */}
        <div className="bg-[#FF6B00] p-6 rounded-3xl text-white shadow-lg shadow-orange-100 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-orange-100 text-sm font-bold uppercase tracking-wider">Total Balance</p>
            <h2 className="text-4xl font-black mt-1 flex items-center">
              <IndianRupee size={32} /> 1,240
            </h2>
            <div className="mt-4 flex items-center gap-2 bg-white/20 w-fit px-3 py-1 rounded-full text-xs font-bold">
              <TrendingUp size={14} /> +12% from yesterday
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <IndianRupee size={120} />
          </div>
        </div>

        {/* Breakdown */}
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

        {/* Recent Transactions Placeholder */}
        <div className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <h3 className="font-bold text-gray-800">Recent Payouts</h3>
            <button className="text-[#FF6B00] text-xs font-bold">VIEW ALL</button>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-600">
                <ArrowUpRight size={20} />
              </div>
              <div>
                <p className="font-bold text-sm">Bank Transfer</p>
                <p className="text-[10px] text-gray-400">24 Oct, 2023</p>
              </div>
            </div>
            <span className="font-black text-green-600">+₹2,500</span>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Earnings;