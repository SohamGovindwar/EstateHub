import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Bed,
  Bath,
  Square,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Heart,
  Share2,
  Building,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { propertyService, Property } from "@/services/propertyService";
import { useAuth } from "@/contexts/AuthContext";
import PropertyImagePlaceholder from "@/components/PropertyImagePlaceholder";
import Header from "@/components/Header";
import InquiryForm from "@/components/InquiryForm";
import InquiryList from "@/components/InquiryList";
import { formatIndianCurrencyWithUnits, formatUsdReference } from "@/utils/currencyUtils";

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState<{ [key: number]: boolean }>({});
  const [inquiryRefreshTrigger, setInquiryRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!user) {
      navigate("/auth?mode=login");
      return;
    }

    if (id) {
      fetchProperty(id);
    }
  }, [id, user, navigate]);

  const fetchProperty = async (propertyId: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await propertyService.getProperty(propertyId);
      setProperty(data);
    } catch (err) {
      console.error("Error fetching property:", err);
      setError("Failed to load property details. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = (index: number) => {
    setImageError((prev) => ({ ...prev, [index]: true }));
  };

  const nextImage = () => {
    if (property?.images && property.images.length > 1) {
      setCurrentImageIndex((prev) =>
        prev === property.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (property?.images && property.images.length > 1) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? property.images.length - 1 : prev - 1
      );
    }
  };

  const handleInquirySubmitted = () => {
    setInquiryRefreshTrigger(prev => prev + 1);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-estate-gray-light/20">
        <Header />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-estate-blue mr-2" />
          <span className="text-lg text-muted-foreground">
            Loading property details...
          </span>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-estate-gray-light/20">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
              <p className="text-muted-foreground mb-4">
                {error ||
                  "The property you're looking for doesn't exist or has been removed."}
              </p>
              <Button
                onClick={() => navigate("/dashboard")}
                className="bg-estate-blue hover:bg-estate-blue-dark"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Properties
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-estate-gray-light/20">
      <Header />

      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Properties
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <Card className="overflow-hidden">
              <div className="relative">
                {property.images && property.images.length > 0 ? (
                  <>
                    {imageError[currentImageIndex] ? (
                      <PropertyImagePlaceholder
                        title={property.title}
                        className="w-full h-96"
                      />
                    ) : (
                      <img
                        src={property.images[currentImageIndex]?.url}
                        alt={`${property.title} - Image ${
                          currentImageIndex + 1
                        }`}
                        className="w-full h-96 object-cover"
                        onError={() => handleImageError(currentImageIndex)}
                      />
                    )}

                    {property.images.length > 1 && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
                          onClick={prevImage}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white"
                          onClick={nextImage}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>

                        {/* Image Counter */}
                        <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                          {currentImageIndex + 1} / {property.images.length}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <PropertyImagePlaceholder
                    title={property.title}
                    className="w-full h-96"
                  />
                )}

                {/* Status Badge */}
                <div className="absolute top-4 left-4">
                  <Badge
                    variant={
                      property.status === "available" ? "default" : "secondary"
                    }
                    className="bg-estate-success text-white"
                  >
                    {property.status === "available"
                      ? "Available"
                      : property.status}
                  </Badge>
                </div>

                {/* Action Buttons */}
                <div className="absolute top-4 right-4 flex space-x-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="bg-white/80 hover:bg-white"
                  >
                    <Heart className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="bg-white/80 hover:bg-white"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Thumbnail Gallery */}
              {property.images && property.images.length > 1 && (
                <div className="p-4">
                  <div className="flex space-x-2 overflow-x-auto">
                    {property.images.map((image, index) => (
                      <button
                        key={image.fileId}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                          currentImageIndex === index
                            ? "border-estate-blue"
                            : "border-transparent hover:border-estate-blue/50"
                        }`}
                      >
                        {imageError[index] ? (
                          <PropertyImagePlaceholder className="w-full h-full" />
                        ) : (
                          <img
                            src={image.url}
                            alt={`Thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={() => handleImageError(index)}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Property Details */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-2">
                      {property.title}
                    </CardTitle>
                    <div className="flex items-center text-muted-foreground mb-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      {property.fullAddress}
                    </div>
                    
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-estate-blue mb-1">
                      {formatIndianCurrencyWithUnits(property.price)}
                    </div>
                    <div className="text-sm text-muted-foreground mb-2">
                      {formatUsdReference(property.price)} (approx.)
                    </div>
                    <Badge variant="outline">
                      <Building className="h-3 w-3 mr-1" />
                      {property.type}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-estate-gray-light/30 rounded-lg">
                    <Bed className="h-6 w-6 mx-auto mb-2 text-estate-blue" />
                    <div className="font-semibold">{property.bedrooms}</div>
                    <div className="text-sm text-muted-foreground">
                      Bedrooms
                    </div>
                  </div>
                  <div className="text-center p-4 bg-estate-gray-light/30 rounded-lg">
                    <Bath className="h-6 w-6 mx-auto mb-2 text-estate-blue" />
                    <div className="font-semibold">{property.bathrooms}</div>
                    <div className="text-sm text-muted-foreground">
                      Bathrooms
                    </div>
                  </div>
                  <div className="text-center p-4 bg-estate-gray-light/30 rounded-lg">
                    <Square className="h-6 w-6 mx-auto mb-2 text-estate-blue" />
                    <div className="font-semibold">
                      {property.areaSqFt.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Sq Ft</div>
                  </div>
                  <div className="text-center p-4 bg-estate-gray-light/30 rounded-lg">
                    <Calendar className="h-6 w-6 mx-auto mb-2 text-estate-blue" />
                    <div className="font-semibold">
                      {property.yearBuilt || "N/A"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Year Built
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                <div>
                  <h3 className="text-lg font-semibold mb-3">Description</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {property.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Inquiries Section - Only for Users */}
            {user?.role === "user" && (
              <InquiryForm 
                propertyId={property.id}
                propertyTitle={property.title}
                onInquirySubmitted={handleInquirySubmitted}
              />
            )}

            {/* Agent Inquiry Management - Only for Agents viewing their own properties */}
            {user?.role === "agent" && property.createdBy === user.id && (
              <InquiryList 
                propertyId={property.id}
                refreshTrigger={inquiryRefreshTrigger}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {property.contactPhone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-estate-blue" />
                    <div>
                      <div className="font-medium">Phone</div>
                      <div className="text-sm text-muted-foreground">
                        {property.contactPhone}
                      </div>
                    </div>
                  </div>
                )}

                {property.contactEmail && (
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-estate-blue" />
                    <div>
                      <div className="font-medium">Email</div>
                      <div className="text-sm text-muted-foreground">
                        {property.contactEmail}
                      </div>
                    </div>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <Button className="w-full bg-estate-blue hover:bg-estate-blue-dark">
                    <Phone className="h-4 w-4 mr-2" />
                    Call Now
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Mail className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Property Information */}
            <Card>
              <CardHeader>
                <CardTitle>Property Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Property ID</span>
                  <span className="font-medium">#{property.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="font-medium capitalize">
                    {property.type}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="outline" className="capitalize">
                    {property.status}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">{property.formattedPrice}</span>
                </div>
                {property.availableFrom && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Available From
                    </span>
                    <span className="font-medium">
                      {formatDate(property.availableFrom)}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Location Details */}
            <Card>
              <CardHeader>
                <CardTitle>Location</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Address</span>
                  <span className="font-medium text-right">
                    {property.location.address}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">City</span>
                  <span className="font-medium">{property.location.city}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">State</span>
                  <span className="font-medium">{property.location.state}</span>
                </div>
                {property.location.zipCode && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ZIP Code</span>
                    <span className="font-medium">
                      {property.location.zipCode}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Country</span>
                  <span className="font-medium">
                    {property.location.country}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>


    </div>
  );
};

export default PropertyDetail;
