import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Building, Star, CheckCircle, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-estate-blue-light via-background to-estate-gray-light flex flex-col">
      {/* Navigation */}
      <nav className="px-6 py-3 backdrop-blur-sm bg-background/80 border-b border-border/50 flex-shrink-0">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-estate-blue/10 rounded-lg">
              <Building className="h-5 w-5 text-estate-blue" />
            </div>
            <div>
              <span className="text-xl font-bold text-foreground">
                RealEstate
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              onClick={() => navigate("/auth?mode=login")}
              className="text-foreground hover:text-estate-blue font-medium text-sm px-4 py-2"
            >
              Sign In
            </Button>
            <Button
              onClick={() => navigate("/auth?mode=register")}
              className="bg-estate-blue hover:bg-estate-blue-dark shadow-lg hover:shadow-xl transition-all duration-300 text-sm px-4 py-2"
            >
              Sign Up Free
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 px-6 py-4 flex flex-col justify-center">
        <div className="max-w-6xl mx-auto w-full">
          {/* Trust Indicators */}
          <div className="text-center mb-4">
            <div className="flex items-center justify-center space-x-4 text-xs text-muted-foreground">
              <div className="flex items-center space-x-1">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Trusted by 50K+ users</span>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="h-3 w-3 text-yellow-500" />
                <span>4.9/5 rating</span>
              </div>
              <div className="flex items-center space-x-1">
                <Award className="h-3 w-3 text-estate-blue" />
                <span>Industry leader</span>
              </div>
            </div>
          </div>

          {/* Hero Content */}
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 leading-tight">
              <span className="bg-gradient-to-r from-estate-blue via-estate-blue-dark to-purple-600 bg-clip-text text-transparent">
                Find Your Perfect
              </span>
              <br />
              <span className="text-foreground">Property Today</span>
            </h1>

            <p className="text-base md:text-lg text-muted-foreground mb-6 max-w-2xl mx-auto leading-relaxed">
              The most trusted real estate platform connecting buyers, sellers,
              and agents. Discover premium properties, get expert guidance, and
              make informed decisions.
            </p>

            {/* CTA Button */}
            <div className="mb-4">
              <Button
                size="lg"
                className="bg-estate-blue hover:bg-estate-blue-dark text-white px-6 py-3 text-base font-semibold group shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={() => navigate("/auth?mode=register")}
              >
                Start Your Journey
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              ✨ No credit card required • Free to get started • Cancel anytime
            </p>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            <Card className="text-center p-3 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="text-xl md:text-2xl font-bold text-estate-blue mb-1">
                  50K+
                </div>
                <div className="text-xs text-muted-foreground">
                  Active Users
                </div>
              </CardContent>
            </Card>
            <Card className="text-center p-3 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="text-xl md:text-2xl font-bold text-estate-blue mb-1">
                  10K+
                </div>
                <div className="text-xs text-muted-foreground">
                  Properties Listed
                </div>
              </CardContent>
            </Card>
            <Card className="text-center p-3 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="text-xl md:text-2xl font-bold text-estate-blue mb-1">
                  500+
                </div>
                <div className="text-xs text-muted-foreground">
                  Expert Agents
                </div>
              </CardContent>
            </Card>
            <Card className="text-center p-3 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="text-xl md:text-2xl font-bold text-estate-blue mb-1">
                  98%
                </div>
                <div className="text-xs text-muted-foreground">
                  Success Rate
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Landing;
