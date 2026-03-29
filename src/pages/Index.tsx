import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { ClipboardList, CheckCircle2, Clock, IndianRupee } from "lucide-react";

const Index = () => {
  const [isOnline, setIsOnline] = useState(true);

  const stats = [
    { label: "Assigned", value: "05", icon: ClipboardList, color: "text-blue-500", bg: "bg-blue-50" },
    { label: "Delivered", value: "12", icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50" },
    { label: "Pending", value: "02", icon: Clock, color: "text-orange-500", bg: "bg-orange-50" },
    { label: "Earnings", value: "₹450", icon: IndianRupee, color: "text-purple-500", bg: "bg-purple-50" },
  ];

  return (
    <AppLayout title="DIPRAJ PANI PURI">
      <div className="space-y-6">
        {/* Online/Offline Toggle */}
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

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardContent className={`p-4 flex flex-col items-center justify-center space-y-2 ${stat.bg}`}>
                <stat.icon className={stat.color} size={24} />
                <span className="text-2xl font-black text-gray-800">{stat.value}</span>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{stat.label}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Activity Placeholder */}
        <div className="space-y-3">
          <h3 className="font-bold text-gray-700 px-1">Today's Summary</h3>
          <div className="bg-white p-6 rounded-2xl border border-dashed border-gray-300 flex flex-col items-center justify-center text-center space-y-2">
            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center">
              <ClipboardList className="text-gray-300" />
            </div>
            <p className="text-sm text-gray-400">No new notifications</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Index;