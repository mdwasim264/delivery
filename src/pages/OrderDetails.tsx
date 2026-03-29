import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { ref, onValue, update } from "firebase/database";
import { Phone, MapPin, Navigation, CheckCircle2, Package, Truck, Banknote, Edit3, ImageIcon } from "lucide-react";
import { showSuccess } from "@/utils/toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [isUpdating, setIsUpdating] = useState(false);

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
    showSuccess(`Order marked as ${newStatus.replace(/_/g, ' ')}`);
    setIsUpdating(false);
    if (newStatus === 'delivered') navigate('/orders');
  };

  if (!order) return <div className="p-10 text-center dark:text-white">Loading...</div>;

  const totalAmount = order.amount || order.total || order.items?.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0) || 0;

  const getAddressString = (addr: any) => {
    if (typeof addr === 'string') return addr;
    if (typeof addr === 'object' && addr !== null) {
      return addr.fullAddress || `${addr.name ? addr.name + ', ' : ''}${addr.city || ''} ${addr.pincode || ''}`;
    }
    return "Address not available";
  };

  const addressText = getAddressString(order.address);

  return (
    <AppLayout title="ORDER DETAILS">
      <div className="space-y-6">
        {/* Status Header */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-50 dark:border-gray-700 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase">Current Status</p>
            <h3 className="font-black text-[#FF6B00] uppercase tracking-tight">
              {order.status?.replace(/_/g, ' ') || 'PENDING'}
            </h3>
          </div>
          
          {isUpdating ? (
            <Select onValueChange={updateStatus} defaultValue={order.status}>
              <SelectTrigger className="w-[140px] h-9 text-xs font-bold rounded-lg">
                <SelectValue placeholder="Change Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">PENDING</SelectItem>
                <SelectItem value="picked">PICKED</SelectItem>
                <SelectItem value="out_for_delivery">OUT FOR DELIVERY</SelectItem>
                <SelectItem value="delivered">DELIVERED</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-400 hover:text-[#FF6B00] gap-1 font-bold text-xs"
              onClick={() => setIsUpdating(true)}
            >
              <Edit3 size={14} /> EDIT
            </Button>
          )}
        </div>

        {/* Customer Info */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-black text-gray-800 dark:text-white">{order.customerName}</h2>
              <p className="text-sm text-gray-500">Order ID: #{id?.slice(-6)}</p>
            </div>
            <a href={`tel:${order.phone}`} className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-200 active:scale-90 transition-transform">
              <Phone size={20} fill="currentColor" />
            </a>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-orange-50 dark:bg-orange-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin size={18} className="text-[#FF6B00]" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase">Delivery Address</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{addressText}</p>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              className="w-full rounded-xl border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold gap-2"
              onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`)}
            >
              <Navigation size={18} /> OPEN IN MAPS
            </Button>
          </div>
        </div>

        {/* Order Items with Images */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl shadow-sm border border-gray-50 dark:border-gray-700">
          <h3 className="font-bold text-gray-800 dark:text-white mb-4">Order Items</h3>
          <div className="space-y-4">
            {order.items?.map((item: any, idx: number) => (
              <div key={idx} className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="text-gray-300 dark:text-gray-500" size={24} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-gray-800 dark:text-white">{item.name}</h4>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-bold text-sm dark:text-white">₹{item.price * item.quantity}</span>
                  </div>
                </div>
              </div>
            ))}
            <div className="pt-4 mt-2 border-t border-dashed border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <span className="font-bold text-gray-800 dark:text-white">Total Amount</span>
              <span className="text-xl font-black text-[#FF6B00]">₹{totalAmount}</span>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className={`p-4 rounded-2xl flex items-center justify-between ${order.paymentMethod === 'COD' ? 'bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-900/30' : 'bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30'}`}>
          <div className="flex items-center gap-3">
            <Banknote className={order.paymentMethod === 'COD' ? 'text-orange-600' : 'text-blue-600'} />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Payment Method</p>
              <p className="font-bold text-gray-800 dark:text-white">{order.paymentMethod || 'Not Specified'}</p>
            </div>
          </div>
          {order.paymentMethod === 'COD' && (
            <div className="text-right">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Collect Cash</p>
              <p className="text-lg font-black text-orange-600">₹{totalAmount}</p>
            </div>
          )}
        </div>

        {/* Quick Action Buttons */}
        <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto space-y-2">
          {order.status === 'pending' && (
            <Button 
              className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl shadow-lg shadow-blue-100 dark:shadow-none gap-2"
              onClick={() => updateStatus('picked')}
            >
              <Package size={20} /> MARK AS PICKED
            </Button>
          )}
          {order.status === 'picked' && (
            <Button 
              className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg rounded-2xl shadow-lg shadow-orange-100 dark:shadow-none gap-2"
              onClick={() => updateStatus('out_for_delivery')}
            >
              <Truck size={20} /> OUT FOR DELIVERY
            </Button>
          )}
          {order.status === 'out_for_delivery' && (
            <Button 
              className="w-full h-14 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-2xl shadow-lg shadow-green-100 dark:shadow-none gap-2"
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