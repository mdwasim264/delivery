import AppLayout from "@/components/AppLayout";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, ChevronRight, PackageCheck, Clock, Truck, ImageIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface Order {
  id: string;
  customerName: string;
  address: any;
  amount: number;
  status: 'pending' | 'picked' | 'out_for_delivery' | 'delivered';
  paymentMethod: 'COD' | 'Online';
  items?: any[];
}

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>('active');
  const [loading, setLoading] = useState(true);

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
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredOrders = orders.filter(order => {
    if (filter === 'active') return order.status !== 'delivered';
    if (filter === 'delivered') return order.status === 'delivered';
    return true;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={14} className="text-blue-500" />;
      case 'picked': return <PackageCheck size={14} className="text-orange-500" />;
      case 'out_for_delivery': return <Truck size={14} className="text-purple-500" />;
      default: return <PackageCheck size={14} className="text-green-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    return status.replace(/_/g, ' ').toUpperCase();
  };

  const getAddressString = (addr: any) => {
    if (typeof addr === 'string') return addr;
    if (typeof addr === 'object' && addr !== null) {
      return addr.fullAddress || addr.city || "Address Object";
    }
    return "No Address";
  };

  return (
    <AppLayout title="MY ORDERS">
      <div className="space-y-4">
        {/* Filter Tabs */}
        <div className="flex bg-white dark:bg-gray-800 p-1 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <button
            onClick={() => setFilter('active')}
            className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${
              filter === 'active' ? "bg-[#FF6B00] text-white shadow-md shadow-orange-100" : "text-gray-400"
            }`}
          >
            ACTIVE ORDERS
          </button>
          <button
            onClick={() => setFilter('delivered')}
            className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${
              filter === 'delivered' ? "bg-[#FF6B00] text-white shadow-md shadow-orange-100" : "text-gray-400"
            }`}
          >
            PAST ORDERS
          </button>
        </div>

        {/* Order List */}
        <div className="space-y-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-10 h-10 border-4 border-orange-200 border-t-[#FF6B00] rounded-full animate-spin"></div>
              <p className="text-sm font-bold text-gray-400">Fetching Orders...</p>
            </div>
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <Link key={order.id} to={`/orders/${order.id}`}>
                <Card className="border-none shadow-sm rounded-2xl overflow-hidden active:scale-[0.98] transition-transform bg-white dark:bg-gray-800">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        {/* Small Thumbnail of first item */}
                        <div className="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0">
                          {order.items?.[0]?.image ? (
                            <img src={order.items[0].image} alt="product" className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon size={20} className="text-gray-300 dark:text-gray-500" />
                          )}
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Order #{order.id.slice(-6)}</p>
                          <h3 className="font-bold text-gray-800 dark:text-white">{order.customerName}</h3>
                        </div>
                      </div>
                      <Badge variant="outline" className="border-orange-100 text-[#FF6B00] bg-orange-50 dark:bg-orange-900/20 text-[10px] font-bold">
                        {getStatusLabel(order.status)}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center text-gray-500 text-sm mb-4 bg-gray-50 dark:bg-gray-900/40 p-2 rounded-xl">
                      <MapPin size={14} className="mr-2 text-[#FF6B00] flex-shrink-0" />
                      <p className="truncate text-xs font-medium dark:text-gray-300">{getAddressString(order.address)}</p>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-gray-50 dark:border-gray-700">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Amount</p>
                        <span className="text-lg font-black text-gray-800 dark:text-white">₹{order.amount || order.items?.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0) || 0}</span>
                      </div>
                      <div className="flex items-center gap-1 bg-orange-50 dark:bg-orange-900/20 text-[#FF6B00] px-3 py-1.5 rounded-full font-bold text-[10px]">
                        DETAILS <ChevronRight size={14} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
              <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <PackageCheck className="text-gray-300 dark:text-gray-600" size={32} />
              </div>
              <h3 className="font-bold text-gray-800 dark:text-white">No {filter} orders</h3>
              <p className="text-xs text-gray-400 mt-1">New orders will appear here</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Orders;