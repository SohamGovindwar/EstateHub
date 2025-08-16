import Header from "@/components/Header";
import PropertyListings from "@/components/PropertyListings";
import AdminDashboard from "@/components/AdminDashboard.tsx";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const { user } = useAuth();

  // Mock user stats - would come from API
  const userStats = {
    savedProperties: 12,
    viewedProperties: 45,
    inquiries: 8,
    listings: user?.role === "agent" ? 15 : 0,
  };

  return (
    <div className="min-h-screen bg-estate-gray-light/20">
      <Header />

      {/* Admin Dashboard - Only show for admin users */}
      {user?.role === "admin" ? (
        <AdminDashboard />
      ) : (
        <>
          {/* Search Section - For regular users and agents */}
          <section className="py-8">
            <div className="container mx-auto px-4">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold mb-4">
                  Find Your Perfect Property
                </h2>
                <p className="text-muted-foreground">
                  Search through thousands of properties to find your dream home
                </p>
              </div>
            </div>
          </section>
          {/* Property Listings - For regular users and agents */}
          <PropertyListings />
        </>
      )}
    </div>
  );
};

export default Index;
