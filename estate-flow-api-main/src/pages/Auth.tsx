import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Building, ArrowLeft } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);

  useEffect(() => {
    const mode = searchParams.get("mode");
    if (mode === "register") {
      setIsLogin(false);
    } else if (mode === "login") {
      setIsLogin(true);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-estate-blue-light via-background to-estate-gray-light flex items-center justify-center p-4">
      {/* Back Button */}
      <Button
        variant="ghost"
        className="absolute top-4 left-4 text-muted-foreground hover:text-foreground"
        onClick={() => navigate("/")}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Home
      </Button>

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <Building className="h-8 w-8 text-estate-blue mr-2" />
          <span className="text-2xl font-bold text-foreground">RealEstate</span>
        </div>

        {/* Auth Card */}
        <Card className="shadow-2xl border-0">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              {isLogin ? "Welcome Back" : "Create Account"}
            </CardTitle>
            <CardDescription>
              {isLogin
                ? "Sign in to your account to continue"
                : "Join our platform to get started"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Login Form */}
            {isLogin && (
              <div className="space-y-4">
                <LoginForm />

                {/* Switch to Register */}
                <div className="text-center pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">
                    Don't have an account?
                  </p>
                  <Button
                    variant="ghost"
                    onClick={() => setIsLogin(false)}
                    className="text-estate-blue hover:text-estate-blue-dark"
                  >
                    Create new account
                  </Button>
                </div>
              </div>
            )}

            {/* Register Form */}
            {!isLogin && (
              <div className="space-y-4">
                <RegisterForm />

                {/* Switch to Login */}
                <div className="text-center pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">
                    Already have an account?
                  </p>
                  <Button
                    variant="ghost"
                    onClick={() => setIsLogin(true)}
                    className="text-estate-blue hover:text-estate-blue-dark"
                  >
                    Sign in instead
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
