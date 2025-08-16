import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Building } from "lucide-react";

interface RoleSelectionProps {
  onRoleSelect: (role: 'user' | 'agent') => void;
}

const RoleSelection: React.FC<RoleSelectionProps> = ({ onRoleSelect }) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Choose Your Account Type</h2>
        <p className="text-muted-foreground">
          Select the type of account you want to create
        </p>
      </div>

      <div className="grid gap-4">
        <Card 
          className="cursor-pointer hover:shadow-md transition-all duration-200 hover:border-estate-blue"
          onClick={() => onRoleSelect('user')}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="bg-estate-blue-light p-3 rounded-full">
                <User className="h-6 w-6 text-estate-blue" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">Property Buyer/Seller</h3>
                <p className="text-muted-foreground text-sm">
                  Browse properties, connect with agents, and manage your real estate needs
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="cursor-pointer hover:shadow-md transition-all duration-200 hover:border-estate-blue"
          onClick={() => onRoleSelect('agent')}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="bg-estate-blue-light p-3 rounded-full">
                <Building className="h-6 w-6 text-estate-blue" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">Real Estate Agent</h3>
                <p className="text-muted-foreground text-sm">
                  List properties, manage clients, and grow your real estate business
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RoleSelection;