import { useState, useEffect } from "react";
import PropertyCard from "./PropertyCard";
import { Button } from "@/components/ui/button";
import { propertyService, Property } from "@/services/propertyService";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, AlertCircle, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const PropertyListings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchProperties = async (
    pageNum: number = 1,
    reset: boolean = false
  ) => {
    try {
      setLoading(true);
      setError(null);

      // Set up filters based on user role
      const filters: any = {
        page: pageNum,
        limit: 6,
        sortBy: "createdAt",
        sortOrder: "desc",
      };

      // If user is an agent, filter by their properties only
      // Admin sees all properties, regular users see all available properties
      if (user?.role === "agent") {
        filters.createdBy = user.id;
      }
      // Admin and regular users see all properties (no additional filters needed)

      const response = await propertyService.getProperties(filters);

      if (response.success) {
        const newProperties = response.data || [];

        if (reset) {
          setProperties(newProperties);
        } else {
          setProperties((prev) => [...prev, ...newProperties]);
        }

        // Check if there are more properties to load
        setHasMore(newProperties.length === 6);
      } else {
        setError(response.message || "Failed to fetch properties");
      }
    } catch (err) {
      console.error("Error fetching properties:", err);
      setError("Failed to connect to the server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProperties(1, true);
    }
  }, [user]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProperties(nextPage, false);
  };

  // Transform API data to match PropertyCard expected format
  const transformedProperties = properties.map((property) => ({
    id: property.id,
    title: property.title,
    price: property.price,
    location:
      property.fullAddress ||
      `${property.location.city}, ${property.location.state}`,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    area: property.areaSqFt,
    type: property.type,
    status:
      property.status === "available" ? ("Sale" as const) : ("Rent" as const),
    image:
      property.images && property.images.length > 0
        ? property.images[0].url
        : "/placeholder-property.jpg",
  }));

  if (!user) {
    return (
      <section className="py-16 bg-estate-gray-light/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Featured Properties
          </h2>
          <p className="text-lg text-muted-foreground">
            Please sign in to view properties
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-estate-gray-light/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="relative mb-6">
            {(user?.role === "agent" || user?.role === "admin") && (
              <div className="absolute top-0 right-0">
                <Button
                  onClick={() => navigate("/add-property")}
                  className="bg-estate-blue hover:bg-estate-blue-dark"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Property
                </Button>
              </div>
            )}

            <div className="text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {user?.role === "agent"
                  ? "My Properties"
                  : user?.role === "admin"
                  ? "All Properties"
                  : "Featured Properties"}
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                {user?.role === "agent"
                  ? "Manage your property listings and track inquiries"
                  : user?.role === "admin"
                  ? "View and manage all properties in the system"
                  : "Explore our hand-picked selection of premium properties in the most desirable locations"}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center justify-center mb-8 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {loading && properties.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-estate-blue mr-2" />
            <span className="text-lg text-muted-foreground">
              Loading properties...
            </span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {transformedProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onPropertyDeleted={() => fetchProperties(1, true)}
                />
              ))}
            </div>

            {transformedProperties.length === 0 && !loading && (
              <div className="text-center py-12">
                <p className="text-lg text-muted-foreground mb-4">
                  {user?.role === "agent"
                    ? "You haven't added any properties yet. Start by creating your first listing!"
                    : user?.role === "admin"
                    ? "No properties found in the system. Add the first property!"
                    : "No properties found. Check back later for new listings!"}
                </p>
                {(user?.role === "agent" || user?.role === "admin") && (
                  <Button
                    onClick={() => navigate("/add-property")}
                    className="bg-estate-blue hover:bg-estate-blue-dark"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {user?.role === "agent"
                      ? "Add Your First Property"
                      : "Add First Property"}
                  </Button>
                )}
              </div>
            )}

            {hasMore && transformedProperties.length > 0 && (
              <div className="text-center">
                <Button
                  variant="outline"
                  size="lg"
                  className="px-8"
                  onClick={loadMore}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Loading...
                    </>
                  ) : (
                    "Load More Properties"
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default PropertyListings;
