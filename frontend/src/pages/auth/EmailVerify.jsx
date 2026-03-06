import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const EmailVerify = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("verifying");
  const navigate = useNavigate();

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get("token");
      try {
        await axios.post(`http://localhost:5000/api/auth/email-verify`, { token });
        setStatus("success");
        setTimeout(() => navigate("/login"), 4000);
      } catch (error) {
        setStatus("error");
      }
    };
    verifyEmail();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <Card className="max-w-sm w-full border border-gray-200 shadow-sm">
        <CardContent className="p-10 text-center space-y-4">

          {status === "verifying" && (
            <>
              <div className="w-10 h-10 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto" />
              <h1 className="text-gray-800 font-semibold text-lg">Verifying your email...</h1>
              <p className="text-gray-400 text-sm">Please wait a moment.</p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-gray-800 font-semibold text-lg">Email Verified</h1>
              <p className="text-gray-400 text-sm">Redirecting you to login...</p>
              <Button onClick={() => navigate("/login")} className="w-full bg-gray-900 hover:bg-gray-700 text-white">
                Go to Login
              </Button>
            </>
          )}

          {status === "error" && (
            <>
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h1 className="text-gray-800 font-semibold text-lg">Link Expired</h1>
              <p className="text-gray-400 text-sm">This link is invalid or has expired.</p>
            </>
          )}

        </CardContent>
      </Card>
    </div>
  );
};

export default EmailVerify;