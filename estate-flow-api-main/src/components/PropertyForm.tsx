import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Save,
  X,
  Home,
  MapPin,
  DollarSign,
  Phone,
  Mail,
  Image as ImageIcon,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react";
import { propertyService, Property } from "@/services/propertyService";
import { useNavigate, useParams } from "react-router-dom";

interface PropertyFormProps {
  propertyId?: string; // For editing existing property
  onSuccess?: () => void;
}

const PropertyForm = ({
  propertyId: propPropertyId,
  onSuccess,
}: PropertyFormProps) => {
  const navigate = useNavigate();
  const { id: paramPropertyId } = useParams<{ id: string }>();
  const propertyId = propPropertyId || paramPropertyId;
  const [loading, setLoading] = useState(false);
  const [loadingProperty, setLoadingProperty] = useState(!!propertyId);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("basic");
  const [completedTabs, setCompletedTabs] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "house",
    status: "available",
    price: "",
    city: "",
    state: "",
    address: "",
    zipCode: "",
    country: "India",
    bedrooms: "",
    bathrooms: "",
    areaSqFt: "",
    yearBuilt: "",
    contactPhone: "",
    contactEmail: "",
    availableFrom: "",
  });

  // Load existing property data for editing
  useEffect(() => {
    if (propertyId) {
      loadPropertyData();
    }
  }, [propertyId]);

  const loadPropertyData = async () => {
    try {
      setLoadingProperty(true);
      const property = await propertyService.getProperty(propertyId!);

      setFormData({
        title: property.title || "",
        description: property.description || "",
        type: property.type || "house",
        status: property.status || "available",
        price: property.price?.toString() || "",
        city: property.location?.city || "",
        state: property.location?.state || "",
        address: property.location?.address || "",
        zipCode: property.location?.zipCode || "",
        country: property.location?.country || "India",
        bedrooms: property.bedrooms?.toString() || "",
        bathrooms: property.bathrooms?.toString() || "",
        areaSqFt: property.areaSqFt?.toString() || "",
        yearBuilt: property.yearBuilt?.toString() || "",
        contactPhone: property.contactPhone || "",
        contactEmail: property.contactEmail || "",
        availableFrom: property.availableFrom
          ? property.availableFrom.split("T")[0]
          : "",
      });

      setExistingImages(property.images || []);
    } catch (err) {
      console.error("Error loading property:", err);
      setError("Failed to load property data");
    } finally {
      setLoadingProperty(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedImages((prev) => [...prev, ...files]);
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Tab validation functions
  const validateBasicInfo = () => {
    return (
      formData.title && formData.description && formData.type && formData.status
    );
  };

  const validatePricing = () => {
    return formData.price;
  };

  const validateLocation = () => {
    return formData.address && formData.city && formData.state;
  };

  const validateDetails = () => {
    return formData.bedrooms && formData.bathrooms && formData.areaSqFt;
  };

  const validateContact = () => {
    // Contact tab shows checkmark only if at least one contact field is filled
    return !!(formData.contactPhone || formData.contactEmail);
  };

  const validateImages = () => {
    // Images tab shows checkmark only if at least one image is selected or exists
    return selectedImages.length > 0 || existingImages.length > 0;
  };

  // Check if tab is completed
  const isTabCompleted = (tab: string) => {
    switch (tab) {
      case "basic":
        return validateBasicInfo();
      case "pricing":
        return validatePricing();
      case "location":
        return validateLocation();
      case "details":
        return validateDetails();
      case "contact":
        return validateContact();
      case "images":
        return validateImages();
      default:
        return false;
    }
  };

  // Update completed tabs when form data changes
  useEffect(() => {
    const tabs = [
      "basic",
      "pricing",
      "location",
      "details",
      "contact",
      "images",
    ];
    const completed = tabs.filter((tab) => isTabCompleted(tab));
    setCompletedTabs(completed);
  }, [formData, selectedImages, existingImages]);

  const nextTab = () => {
    const tabs = [
      "basic",
      "pricing",
      "location",
      "details",
      "contact",
      "images",
    ];
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex < tabs.length - 1) {
      setActiveTab(tabs[currentIndex + 1]);
    }
  };

  const prevTab = () => {
    const tabs = [
      "basic",
      "pricing",
      "location",
      "details",
      "contact",
      "images",
    ];
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex > 0) {
      setActiveTab(tabs[currentIndex - 1]);
    }
  };

  const canProceedToNext = () => {
    return isTabCompleted(activeTab);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (
      !formData.title ||
      !formData.description ||
      !formData.price ||
      !formData.city ||
      !formData.state ||
      !formData.address ||
      !formData.bedrooms ||
      !formData.bathrooms ||
      !formData.areaSqFt
    ) {
      setError("Please fill in all required fields");
      return;
    }

    // Additional validation
    if (formData.yearBuilt && parseInt(formData.yearBuilt) < 1800) {
      setError('Year built must be 1800 or later');
      return;
    }

    if (parseInt(formData.price) <= 0) {
      setError('Price must be greater than 0');
      return;
    }

    if (parseInt(formData.bedrooms) < 0 || parseInt(formData.bathrooms) < 0) {
      setError('Bedrooms and bathrooms cannot be negative');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formDataToSend = new FormData();

      // Add property data
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("type", formData.type);
      formDataToSend.append("status", formData.status);
      formDataToSend.append("price", formData.price);
      formDataToSend.append("city", formData.city);
      formDataToSend.append("state", formData.state);
      formDataToSend.append("address", formData.address);
      formDataToSend.append("zipCode", formData.zipCode);
      formDataToSend.append("country", formData.country);
      formDataToSend.append("bedrooms", formData.bedrooms);
      formDataToSend.append("bathrooms", formData.bathrooms);
      formDataToSend.append("areaSqFt", formData.areaSqFt);

      if (formData.yearBuilt)
        formDataToSend.append("yearBuilt", formData.yearBuilt);
      if (formData.contactPhone)
        formDataToSend.append("contactPhone", formData.contactPhone);
      if (formData.contactEmail)
        formDataToSend.append("contactEmail", formData.contactEmail);
      if (formData.availableFrom)
        formDataToSend.append("availableFrom", formData.availableFrom);

      // Add images
      selectedImages.forEach((image, index) => {
        formDataToSend.append("images", image);
      });

      let response;
      if (propertyId) {
        // Update existing property
        response = await propertyService.updateProperty(
          propertyId,
          Object.fromEntries(formDataToSend)
        );
      } else {
        // Create new property
        response = await propertyService.createProperty(formDataToSend);
      }

      if (response.success) {
        setSuccess(true);
        if (onSuccess) {
          onSuccess();
        } else {
          setTimeout(() => {
            navigate("/dashboard");
          }, 2000);
        }
      } else {
        setError(
          response.message ||
            `Failed to ${propertyId ? "update" : "create"} property`
        );
      }
    } catch (err: any) {
      console.error(
        `Error ${propertyId ? "updating" : "creating"} property:`,
        err
      );
      
      // Try to extract specific error message from the response
      let errorMessage = `Failed to ${
        propertyId ? "update" : "create"
      } property. Please try again.`;
      
      if (err.message && err.message.includes('HTTP error! status: 400')) {
        errorMessage = 'Please check your input data. Some fields may have invalid values (e.g., year built must be after 1800).';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loadingProperty) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-estate-blue mr-2" />
        <span className="text-lg text-muted-foreground">
          Loading property data...
        </span>
      </div>
    );
  }

  if (success) {
    return (
      <Card className="max-w-2xl mx-auto bg-green-50 border-green-200">
        <CardContent className="p-8 text-center">
          <div className="text-green-600 mb-4">
            <Save className="h-12 w-12 mx-auto mb-4" />
            <h3 className="text-2xl font-bold">
              Property {propertyId ? "Updated" : "Created"} Successfully!
            </h3>
            <p className="text-lg mt-2">
              {propertyId
                ? "Your property has been updated."
                : "Your new property listing is now live."}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <Home className="h-6 w-6 mr-2 text-estate-blue" />
            {propertyId ? "Edit Property" : "Add New Property"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-6">
              {error}
            </div>
          )}

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger
                value="basic"
                className="flex items-center space-x-1"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Basic</span>
                {completedTabs.includes("basic") && (
                  <Check className="h-3 w-3 text-green-600" />
                )}
              </TabsTrigger>
              <TabsTrigger
                value="pricing"
                className="flex items-center space-x-1"
              >
                <DollarSign className="h-4 w-4" />
                <span className="hidden sm:inline">Pricing</span>
                {completedTabs.includes("pricing") && (
                  <Check className="h-3 w-3 text-green-600" />
                )}
              </TabsTrigger>
              <TabsTrigger
                value="location"
                className="flex items-center space-x-1"
              >
                <MapPin className="h-4 w-4" />
                <span className="hidden sm:inline">Location</span>
                {completedTabs.includes("location") && (
                  <Check className="h-3 w-3 text-green-600" />
                )}
              </TabsTrigger>
              <TabsTrigger
                value="details"
                className="flex items-center space-x-1"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Details</span>
                {completedTabs.includes("details") && (
                  <Check className="h-3 w-3 text-green-600" />
                )}
              </TabsTrigger>
              <TabsTrigger
                value="contact"
                className="flex items-center space-x-1"
              >
                <Phone className="h-4 w-4" />
                <span className="hidden sm:inline">Contact</span>
                {completedTabs.includes("contact") && (
                  <Check className="h-3 w-3 text-green-600" />
                )}
              </TabsTrigger>
              <TabsTrigger
                value="images"
                className="flex items-center space-x-1"
              >
                <ImageIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Images</span>
                {completedTabs.includes("images") && (
                  <Check className="h-3 w-3 text-green-600" />
                )}
              </TabsTrigger>
            </TabsList>

            <form onSubmit={handleSubmit}>
              {/* Basic Information Tab */}
              <TabsContent value="basic" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Home className="h-5 w-5 mr-2 text-estate-blue" />
                    Basic Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label htmlFor="title">Property Title *</Label>
                      <Input
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="e.g., Modern Downtown Apartment"
                        required
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Detailed description of the property..."
                        rows={4}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="type">Property Type *</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) =>
                          handleSelectChange("type", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="house">House</SelectItem>
                          <SelectItem value="apartment">Apartment</SelectItem>
                          <SelectItem value="villa">Villa</SelectItem>
                          <SelectItem value="townhouse">Townhouse</SelectItem>
                          <SelectItem value="condo">Condo</SelectItem>
                          <SelectItem value="office">Office</SelectItem>
                          <SelectItem value="shop">Shop</SelectItem>
                          <SelectItem value="land">Land</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="status">Status *</Label>
                      <Select
                        value={formData.status}
                        onValueChange={(value) =>
                          handleSelectChange("status", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="sold">Sold</SelectItem>
                          <SelectItem value="rented">Rented</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Pricing Tab */}
              <TabsContent value="pricing" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <DollarSign className="h-5 w-5 mr-2 text-estate-blue" />
                    Pricing Information (INR)
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price">Price (INR) *</Label>
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        value={formData.price}
                        onChange={handleInputChange}
                        placeholder="62250000"
                        required
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Enter price in Indian Rupees (₹). Example: ₹62,25,000 for a mid-range property
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="availableFrom">Available From</Label>
                      <Input
                        id="availableFrom"
                        name="availableFrom"
                        type="date"
                        value={formData.availableFrom}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Location Tab */}
              <TabsContent value="location" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <MapPin className="h-5 w-5 mr-2 text-estate-blue" />
                    Location Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label htmlFor="address">Street Address *</Label>
                      <Input
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="1234 Ocean Drive"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="Miami"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        placeholder="Florida"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="zipCode">ZIP Code</Label>
                      <Input
                        id="zipCode"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        placeholder="33139"
                      />
                    </div>

                    <div>
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        placeholder="India"
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Property Details Tab */}
              <TabsContent value="details" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Home className="h-5 w-5 mr-2 text-estate-blue" />
                    Property Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor="bedrooms">Bedrooms *</Label>
                      <Input
                        id="bedrooms"
                        name="bedrooms"
                        type="number"
                        value={formData.bedrooms}
                        onChange={handleInputChange}
                        placeholder="4"
                        min="0"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="bathrooms">Bathrooms *</Label>
                      <Input
                        id="bathrooms"
                        name="bathrooms"
                        type="number"
                        value={formData.bathrooms}
                        onChange={handleInputChange}
                        placeholder="3"
                        min="0"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="areaSqFt">Area (Sq Ft) *</Label>
                      <Input
                        id="areaSqFt"
                        name="areaSqFt"
                        type="number"
                        value={formData.areaSqFt}
                        onChange={handleInputChange}
                        placeholder="3200"
                        min="0"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="yearBuilt">Year Built</Label>
                      <Input
                        id="yearBuilt"
                        name="yearBuilt"
                        type="number"
                        value={formData.yearBuilt}
                        onChange={handleInputChange}
                        placeholder="2020"
                        min="1800"
                        max={new Date().getFullYear()}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Contact Information Tab */}
              <TabsContent value="contact" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Phone className="h-5 w-5 mr-2 text-estate-blue" />
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contactPhone">Contact Phone</Label>
                      <Input
                        id="contactPhone"
                        name="contactPhone"
                        type="tel"
                        value={formData.contactPhone}
                        onChange={handleInputChange}
                        placeholder="+1-305-555-0123"
                      />
                    </div>

                    <div>
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input
                        id="contactEmail"
                        name="contactEmail"
                        type="email"
                        value={formData.contactEmail}
                        onChange={handleInputChange}
                        placeholder="agent@luxuryrealty.com"
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Images Tab */}
              <TabsContent value="images" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <ImageIcon className="h-5 w-5 mr-2 text-estate-blue" />
                    Property Images
                  </h3>

                  <div>
                    <Label htmlFor="images">Upload Images</Label>
                    <Input
                      id="images"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageChange}
                      className="mt-1"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      Select multiple images to showcase your property
                    </p>
                  </div>

                  {/* Existing Images (for edit mode) */}
                  {existingImages.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Current Images:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {existingImages.map((image, index) => (
                          <div key={index} className="relative">
                            <img
                              src={image.url}
                              alt={`Property ${index + 1}`}
                              className="w-full h-20 object-cover rounded border"
                            />
                            <Badge className="absolute top-1 right-1 text-xs">
                              Current
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Selected Images Preview */}
                  {selectedImages.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Selected Images:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {selectedImages.map((image, index) => (
                          <div key={index} className="relative">
                            <img
                              src={URL.createObjectURL(image)}
                              alt={`Selected ${index + 1}`}
                              className="w-full h-20 object-cover rounded border"
                            />
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute top-1 right-1 h-6 w-6 p-0"
                              onClick={() => removeImage(index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Navigation and Submit Buttons */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t">
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevTab}
                    disabled={activeTab === "basic"}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>

                  {activeTab !== "images" && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={nextTab}
                      disabled={!canProceedToNext()}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/dashboard")}
                  >
                    Cancel
                  </Button>

                  {activeTab === "images" && (
                    <Button
                      type="submit"
                      disabled={
                        loading ||
                        !completedTabs.includes("basic") ||
                        !completedTabs.includes("pricing") ||
                        !completedTabs.includes("location") ||
                        !completedTabs.includes("details")
                      }
                      className="bg-estate-blue hover:bg-estate-blue-dark"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {propertyId ? "Updating..." : "Creating..."}
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          {propertyId ? "Update Property" : "Create Property"}
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default PropertyForm;
