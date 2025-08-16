import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Bed, Bath, Square, MapPin, Heart, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PropertyImagePlaceholder from "./PropertyImagePlaceholder";
import { formatPropertyPrice } from "@/utils/currencyUtils";
import { useAuth } from "@/contexts/AuthContext";
import { propertyService } from "@/services/propertyService";

interface PropertyCardProps {
  property: {
    id: string;
    title: string;
    price: number;
    location: string;
    bedrooms: number;
    bathrooms: number;
    area: number;
    type: string;
    status: "Sale" | "Rent";
    image: string;
  };
  onPropertyDeleted?: () => void;
}

const PropertyCard = ({ property, onPropertyDeleted }: PropertyCardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);



  const handleImageError = () => {
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  const handleCardClick = () => {
    navigate(`/property/${property.id}`);
  };

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Handle favorite functionality here
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/edit-property/${property.id}`);
  };

  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm("Are you sure you want to delete this property? This action cannot be undone.")) {
      return;
    }

    setDeleting(true);
    try {
      await propertyService.deleteProperty(property.id);
      if (onPropertyDeleted) {
        onPropertyDeleted();
      }
    } catch (error) {
      console.error("Error deleting property:", error);
      alert("Failed to delete property. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card
      className="group overflow-hidden border-0 shadow-sm hover:shadow-lg transition-all duration-300 bg-gradient-to-b from-card to-muted/20 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="relative overflow-hidden">
        {imageError ||
        !property.image ||
        property.image === "/placeholder-property.jpg" ? (
          <PropertyImagePlaceholder
            title={property.title}
            className="w-full h-48"
          />
        ) : (
          <>
            {imageLoading && (
              <PropertyImagePlaceholder
                title={property.title}
                className="w-full h-48 absolute inset-0 z-10"
              />
            )}
            <img
              src={property.image}
              alt={property.title}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              onError={handleImageError}
              onLoad={handleImageLoad}
              style={{ display: imageLoading ? "none" : "block" }}
            />
          </>
        )}
        <div className="absolute top-3 left-3 z-20">
          <Badge
            variant={property.status === "Sale" ? "default" : "secondary"}
            className={
              property.status === "Sale"
                ? "bg-estate-success text-white"
                : "bg-estate-warning text-white"
            }
          >
            For {property.status}
          </Badge>
        </div>
        
        <div className="absolute top-3 right-3 z-20 flex space-x-1">
          {user?.role === "agent" ? (
            <>
              <Button
                size="icon"
                variant="ghost"
                className="bg-white/80 hover:bg-white"
                onClick={handleEditClick}
                title="Edit Property"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="bg-white/80 hover:bg-white text-red-600 hover:text-red-700"
                onClick={handleDeleteClick}
                disabled={deleting}
                title="Delete Property"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button
              size="icon"
              variant="ghost"
              className="bg-white/80 hover:bg-white"
              onClick={handleHeartClick}
            >
              <Heart className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-lg line-clamp-1">
              {property.title}
            </h3>
            <div className="flex items-center text-sm text-muted-foreground mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              {property.location}
            </div>
          </div>

          <div className="text-2xl font-bold text-estate-blue">
            {formatPropertyPrice(property.price, property.status)}
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center space-x-4">
              <span className="flex items-center">
                <Bed className="h-4 w-4 mr-1" />
                {property.bedrooms}
              </span>
              <span className="flex items-center">
                <Bath className="h-4 w-4 mr-1" />
                {property.bathrooms}
              </span>
              <span className="flex items-center">
                <Square className="h-4 w-4 mr-1" />
                {property.area} sqft
              </span>
            </div>
          </div>

          <Badge variant="outline" className="w-fit">
            {property.type}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default PropertyCard;
