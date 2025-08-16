import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

interface TokenPayload {
  exp: number; // expiration time (seconds)
  [key: string]: any; // any other JWT payload fields
}

const TokenValidator: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      console.warn("No token found, redirecting to login...");
      navigate("/");
      return;
    }

    try {
      const decoded: TokenPayload = jwtDecode(token);

      // Check if token has expired
      if (decoded.exp * 1000 < Date.now()) {
        console.warn("Token expired, redirecting to login...");
        localStorage.removeItem("authToken");
        navigate("/");
      }
    } catch (error) {
      console.error("Invalid token, redirecting to login...", error);
      localStorage.removeItem("authToken");
      navigate("/");
    }
  }, [navigate]);

  return null; // This component doesn't render anything visible
};

export default TokenValidator;
