import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { ref, onValue, update } from "firebase/database";
import { Phone, MapPin, Navigation, CheckCircle2, Package, Truck, Banknote } from "lucide-react";
import { showSuccess } from "@/utils/toast";

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    const orderRef = ref(db, `orders/${id}`);
    const unsubscribe = onValue(orderRef, (snapshot) => {
      setOrder(snapshot.val());
    });
    return () => unsubscribe();
  }, [id]);

  const updateStatus = async (newStatus: string) => {
    if (!id) return;
    await update(ref(db, `orders/${id}`), { status: newStatus });
    showSuccess(`Order marked as ${newStatus}`);
    if (newStatus === 'delivered') navigate('/orders');
  };

  if (!order) return <div className="p-10 text-center">Loading...</div>;

  return (
    <AppLayout title="ORDER DETAILS">
      <div className="space-y-6">
        {/* Customer Info */}
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-50">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-black text-gray-800">{order.customerName}</h2>
              <p className="text-sm text-gray-500">Order ID: #{id?.slice(-6)}</p>
            </div>
            <a href={`tel:${order.phone}`} className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-200 active:scale-90 transition-transform">
              <Phone size={20} fill="currentColor" />
            </a>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin size={18} className="text-[#FF6B00]" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase">Delivery Address</p>
                <p className="text-sm text-gray-700 leading-relaxed">{order.address}</p>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              className="w-full rounded-xl border-gray-200 text-gray-600 font-bold gap-2"
              onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}`)}
            >
              <Navigation size={18} /> OPEN IN MAPS
            </Button>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-50">
          <h3 className="font-bold text-gray-800 mb-3">Order Items</h3>
          <div className="space-y-2">
            {order.items?.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-gray-600">{item.name} x {item.quantity}</span>
                <span className="font-bold">₹{item.price * item.quantity}</span>
              </div>
            ))}
            <div className="pt-3 mt-3 border-t border-dashed border-gray-100 flex justify-between items-center">
              <span className="font-bold text-gray-800">Total Amount</span>
              <span className="text-xl font-black text-[#FF6B00]">₹{order.amount}</span>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className={`p-4 rounded-2xl flex items-center justify-between ${order.paymentMethod === 'COD' ? 'bg-orange-50 border border-orange-100' : 'bg-blue-50 border border-blue-100'}`}>
          <div className="flex items-center gap-3">
            <Banknote className={order.paymentMethod === 'COD' ? 'text-orange-600' : 'text-blue-600'} />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Payment Method</p>
              <p className="font-bold text-gray-800">{order.paymentMethod}</p>
            </div>
          </div>
          {order.paymentMethod === 'COD' && (
            <div className="text-right">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Collect Cash</p>
              <p className="text-lg font-black text-orange-600">₹{order.amount}</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto space-y-2">
          {order.status === 'pending' && (
            <Button 
              className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl shadow-lg shadow-blue-100 gap-2"
              onClick={() => updateStatus('picked')}
            >
              <Package size={20} /> MARK AS PICKED
            </Button>
          )}
          {order.status === 'picked' && (
            <Button 
              className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg rounded-2xl shadow-lg shadow-orange-100 gap-2"
              onClick={() => updateStatus('out_for_delivery')}
            >
              <Truck size={20} /> OUT FOR DELIVERY
            </Button>
          )}
          {order.status === 'out_for_delivery' && (
            <Button 
              className="w-full h-14 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-2xl shadow-lg shadow-green-100 gap-2"
              onClick={() => updateStatus('delivered')}
            >
              <CheckCircle2 size={20} /> {order.paymentMethod === 'COD' ? "CASH COLLECTED & DELIVERED" : "MARK AS DELIVERED"}
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default OrderDetails;