import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { showSuccess, showError } from "@/utils/toast";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      showSuccess("Login Successful!");
      navigate("/");
    } catch (error: any) {
      showError(error.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 max-w-md mx-auto">
      <Card className="w-full border-none shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="w-20 h-20 bg-[#FF6B00] rounded-full mx-auto flex items-center justify-center mb-2">
            <span className="text-white text-4xl font-bold">D</span>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">DIPRAJ PANI PURI</CardTitle>
          <p className="text-gray-500 text-sm">Delivery Partner Login</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 rounded-xl border-gray-200"
                required
              />
            </div>
            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-xl border-gray-200"
                required
              />
            </div>
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 bg-[#FF6B00] hover:bg-[#e66000] text-white font-bold text-lg rounded-xl transition-all active:scale-95"
            >
              {loading ? "LOGGING IN..." : "LOGIN"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;