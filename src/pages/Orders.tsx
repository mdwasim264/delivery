import AppLayout from "@/components/AppLayout";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, MapPin, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

interface Order {
  id: string;
  customerName: string;
  address: string;
  amount: number;
  status: 'pending' | 'picked' | 'delivered';
  paymentMethod: 'COD' | 'Online';
}

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<'pending' | 'picked' | 'delivered'>('pending');

  useEffect(() => {
    const ordersRef = ref(db, 'orders');
    const unsubscribe = onValue(ordersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const orderList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setOrders(orderList);
      }
    });
    return () => unsubscribe();
  }, []);

  const filteredOrders = orders.filter(order => order.status === filter);

  return (
    <AppLayout title="MY ORDERS">
      <div className="space-y-4">
        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {['pending', 'picked', 'delivered'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s as any)}
              className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                filter === s ? "bg-[#FF6B00] text-white" : "bg-white text-gray-400 border border-gray-100"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Order List */}
        <div className="space-y-3">
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <Link key={order.id} to={`/orders/${order.id}`}>
                <Card className="border-none shadow-sm rounded-2xl overflow-hidden active:scale-[0.98] transition-transform">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Order #{order.id.slice(-6)}</p>
                        <h3 className="font-bold text-gray-800">{order.customerName}</h3>
                      </div>
                      <Badge className={order.paymentMethod === 'COD' ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"}>
                        {order.paymentMethod}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center text-gray-500 text-sm mb-3">
                      <MapPin size={14} className="mr-1 text-[#FF6B00]" />
                      <p className="truncate">{order.address}</p>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-gray-50">
                      <span className="text-lg font-black text-gray-800">₹{order.amount}</span>
                      <div className="flex items-center text-[#FF6B00] font-bold text-xs">
                        VIEW DETAILS <ChevronRight size={16} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400">
              <p>No {filter} orders found</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Orders;