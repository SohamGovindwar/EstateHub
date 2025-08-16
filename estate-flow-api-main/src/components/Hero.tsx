import { Button } from "@/components/ui/button";
import SearchFilters from "./SearchFilters";
import heroImage from "@/assets/hero-real-estate.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: `url(${heroImage})`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/30 to-black/50" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 text-center">
        <div className="space-y-8">
          {/* Hero Text */}
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              Find Your
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-blue-100">
                {" "}Dream Home
              </span>
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
              Discover the perfect property from our extensive collection of homes, 
              apartments, and commercial spaces. Your dream property awaits.
            </p>
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button variant="hero" size="lg" className="text-lg px-8 py-3 h-auto">
              Browse Properties
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8 py-3 h-auto bg-white/10 border-white text-white hover:bg-white hover:text-foreground">
              Sell Your Property
            </Button>
          </div>
          
          {/* Search Filters */}
          <div className="mt-12">
            <SearchFilters />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;