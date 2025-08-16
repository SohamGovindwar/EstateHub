import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Users,
  Building2,
  Plus,
  Eye,
  Edit,
  Trash2,
  UserCheck,
  Shield,
  TrendingUp,
  Loader2,
  AlertCircle,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Info,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface UserData {
  _id: string;
  name: string;
  email: string;
  role: "user" | "agent" | "admin";
  phone?: string;
  createdAt: string;
}

interface Property {
  id: number;
  title: string;
  description?: string;
  price: number;
  type: string;
  status: string;
  bedrooms?: number;
  bathrooms?: number;
  areaSqFt?: number;
  location: {
    city: string;
    state: string;
    address?: string;
  };
  createdBy: string;
  viewCount: number;
  createdAt: string;
  images?: Array<{
    url: string;
    filename: string;
  }>;
}

interface AdminStats {
  totalUsers: number;
  totalAgents: number;
  totalProperties: number;
  totalViews: number;
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [users, setUsers] = useState<UserData[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalAgents: 0,
    totalProperties: 0,
    totalViews: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null
  );
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [propertyModalOpen, setPropertyModalOpen] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("authToken");

      if (!token) {
        setError("No authentication token found. Please login again.");
        return;
      }

      console.log(
        "Admin Dashboard: Fetching data with token:",
        token ? "Token exists" : "No token"
      );

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      console.log("Admin Dashboard: Making API calls...");

      // First, test if backend is running
      try {
        const healthResponse = await fetch("http://localhost:5000/health");
        console.log("Health check status:", healthResponse.status);
        if (!healthResponse.ok) {
          throw new Error("Backend server is not responding");
        }
      } catch (healthError) {
        console.error("Backend health check failed:", healthError);
        setError(
          "Cannot connect to backend server. Please ensure the server is running on port 5000."
        );
        return;
      }

      // Fetch users
      const usersResponse = await fetch(
        "http://localhost:5000/api/auth/users?limit=50",
        {
          headers,
        }
      );

      console.log("Users response status:", usersResponse.status);

      // Fetch all properties
      const propertiesResponse = await fetch(
        "http://localhost:5000/api/properties?limit=50",
        {
          headers,
        }
      );

      console.log("Properties response status:", propertiesResponse.status);

      // Handle users response
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        if (usersData.success) {
          setUsers(usersData.data.users || []);

          // Calculate stats from users
          const userCount =
            usersData.data.users?.filter((u: UserData) => u.role === "user")
              .length || 0;
          const agentCount =
            usersData.data.users?.filter((u: UserData) => u.role === "agent")
              .length || 0;

          setStats((prev) => ({
            ...prev,
            totalUsers: userCount,
            totalAgents: agentCount,
          }));
        }
      } else {
        console.error(
          "Failed to fetch users:",
          usersResponse.status,
          usersResponse.statusText
        );
        if (usersResponse.status === 401) {
          setError("Authentication failed. Please login again.");
        } else {
          setError(
            `Failed to fetch users: ${usersResponse.status} ${usersResponse.statusText}`
          );
        }
      }

      // Handle properties response
      if (propertiesResponse.ok) {
        const propertiesData = await propertiesResponse.json();
        if (propertiesData.success) {
          setProperties(propertiesData.data || []);

          // Calculate property stats
          const totalViews =
            propertiesData.data?.reduce(
              (sum: number, prop: Property) => sum + (prop.viewCount || 0),
              0
            ) || 0;

          setStats((prev) => ({
            ...prev,
            totalProperties: propertiesData.data?.length || 0,
            totalViews,
          }));
        }
      } else {
        console.error(
          "Failed to fetch properties:",
          propertiesResponse.status,
          propertiesResponse.statusText
        );
        if (propertiesResponse.status === 401) {
          setError("Authentication failed. Please login again.");
        } else {
          setError(
            `Failed to fetch properties: ${propertiesResponse.status} ${propertiesResponse.statusText}`
          );
        }
      }
    } catch (err) {
      console.error("Error fetching admin data:", err);
      setError("Failed to load admin data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `http://localhost:5000/api/auth/users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        toast({
          title: "User deleted",
          description: "User has been successfully deleted.",
        });
        fetchAdminData(); // Refresh data
      } else {
        throw new Error("Failed to delete user");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user. Please try again.",
        variant: "destructive",
      });
    }
  };

  const deleteProperty = async (propertyId: number) => {
    if (!confirm("Are you sure you want to delete this property?")) return;

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `http://localhost:5000/api/properties/${propertyId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        toast({
          title: "Property deleted",
          description: "Property has been successfully deleted.",
        });
        fetchAdminData(); // Refresh data
      } else {
        throw new Error("Failed to delete property");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete property. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleViewUser = (user: UserData) => {
    setSelectedUser(user);
    setUserModalOpen(true);
  };

  const handleViewProperty = (property: Property) => {
    setSelectedProperty(property);
    setPropertyModalOpen(true);
  };

  const handleViewPropertyDetail = (propertyId: number) => {
    navigate(`/property/${propertyId}`);
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchAdminData();
    }
  }, [user]);

  if (user?.role !== "admin") {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-8 h-8 text-blue-600" />
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Manage users, properties, and system settings
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchAdminData}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            onClick={() => navigate("/add-property")}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Property
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span className="text-red-700 font-medium">Error</span>
          </div>
          <p className="text-red-600 mt-1">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading admin data...</span>
        </div>
      )}

      {!loading && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Users
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  Active user accounts
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Agents
                </CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalAgents}</div>
                <p className="text-xs text-muted-foreground">
                  Registered agents
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Properties
                </CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.totalProperties}
                </div>
                <p className="text-xs text-muted-foreground">
                  Listed properties
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Views
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalViews}</div>
                <p className="text-xs text-muted-foreground">Property views</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-6"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="users">Users Management</TabsTrigger>
              <TabsTrigger value="properties">
                Properties Management
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Users</CardTitle>
                    <CardDescription>Latest registered users</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {users.slice(0, 5).map((user) => (
                        <div
                          key={user._id}
                          className="flex items-center justify-between"
                        >
                          <div
                            className="cursor-pointer hover:bg-gray-50 p-2 rounded flex-1"
                            onClick={() => handleViewUser(user)}
                          >
                            <p className="font-medium">{user.name}</p>
                            <p className="text-sm text-gray-500">
                              {user.email}
                            </p>
                          </div>
                          <Badge
                            variant={
                              user.role === "agent" ? "default" : "secondary"
                            }
                          >
                            {user.role}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Properties</CardTitle>
                    <CardDescription>Latest property listings</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {properties.slice(0, 5).map((property) => (
                        <div
                          key={property.id}
                          className="flex items-center justify-between"
                        >
                          <div
                            className="cursor-pointer hover:bg-gray-50 p-2 rounded flex-1"
                            onClick={() => handleViewProperty(property)}
                          >
                            <p className="font-medium">{property.title}</p>
                            <p className="text-sm text-gray-500">
                              {property.location.city},{" "}
                              {property.location.state}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              ${property.price.toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-500">
                              {property.viewCount} views
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="users" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>All Users</CardTitle>
                  <CardDescription>
                    Manage system users and agents
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {users.map((user) => (
                      <div
                        key={user._id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <div
                            className="cursor-pointer hover:bg-gray-50 p-2 rounded flex-1"
                            onClick={() => handleViewUser(user)}
                          >
                            <p className="font-medium">{user.name}</p>
                            <p className="text-sm text-gray-500">
                              {user.email}
                            </p>
                            {user.phone && (
                              <p className="text-sm text-gray-500">
                                {user.phone}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              user.role === "agent" ? "default" : "secondary"
                            }
                          >
                            {user.role}
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewUser(user)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteUser(user._id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="properties" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>All Properties</CardTitle>
                  <CardDescription>
                    Manage all property listings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {properties.map((property) => (
                      <div
                        key={property.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div
                          className="cursor-pointer hover:bg-gray-50 p-2 rounded flex-1"
                          onClick={() => handleViewProperty(property)}
                        >
                          <p className="font-medium hover:text-blue-600">
                            {property.title}
                          </p>
                          <p className="text-sm text-gray-500">
                            {property.location.city}, {property.location.state}
                          </p>
                          <div className="flex items-center gap-4 mt-2">
                            <Badge variant="outline">{property.type}</Badge>
                            <Badge
                              variant={
                                property.status === "available"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {property.status}
                            </Badge>
                            <span className="text-sm text-gray-500">
                              {property.viewCount} views
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg">
                            ${property.price.toLocaleString()}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewProperty(property)}
                            title="Quick View"
                          >
                            <Info className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleViewPropertyDetail(property.id)
                            }
                            title="Full Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              navigate(`/edit-property/${property.id}`)
                            }
                            title="Edit Property"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteProperty(property.id)}
                            className="text-red-600 hover:text-red-700"
                            title="Delete Property"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}

      {/* User Detail Modal */}
      <Dialog open={userModalOpen} onOpenChange={setUserModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              User Details
            </DialogTitle>
            <DialogDescription>
              Complete information about this user
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <User className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-medium">{selectedUser.name}</p>
                    <p className="text-sm text-gray-500">Full Name</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Mail className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-medium">{selectedUser.email}</p>
                    <p className="text-sm text-gray-500">Email Address</p>
                  </div>
                </div>

                {selectedUser.phone && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="font-medium">{selectedUser.phone}</p>
                      <p className="text-sm text-gray-500">Phone Number</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Shield className="w-5 h-5 text-gray-500" />
                  <div>
                    <Badge
                      variant={
                        selectedUser.role === "agent" ? "default" : "secondary"
                      }
                    >
                      {selectedUser.role.charAt(0).toUpperCase() +
                        selectedUser.role.slice(1)}
                    </Badge>
                    <p className="text-sm text-gray-500 mt-1">Account Type</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-medium">
                      {new Date(selectedUser.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-500">Member Since</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setUserModalOpen(false)}
                  className="flex-1"
                >
                  Close
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setUserModalOpen(false);
                    deleteUser(selectedUser._id);
                  }}
                  className="flex-1"
                >
                  Delete User
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Property Detail Modal */}
      <Dialog open={propertyModalOpen} onOpenChange={setPropertyModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Property Details
            </DialogTitle>
            <DialogDescription>
              Quick overview of this property
            </DialogDescription>
          </DialogHeader>
          {selectedProperty && (
            <div className="space-y-4">
              {/* Property Image */}
              {selectedProperty.images &&
                selectedProperty.images.length > 0 && (
                  <div className="w-full h-48 bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={selectedProperty.images[0].url}
                      alt={selectedProperty.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                      }}
                    />
                  </div>
                )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {selectedProperty.title}
                    </h3>
                    <p className="text-2xl font-bold text-blue-600">
                      ${selectedProperty.price.toLocaleString()}
                    </p>
                  </div>

                  {selectedProperty.description && (
                    <div>
                      <p className="text-sm text-gray-600 line-clamp-3">
                        {selectedProperty.description}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{selectedProperty.type}</Badge>
                    <Badge
                      variant={
                        selectedProperty.status === "available"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {selectedProperty.status}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="font-medium">
                        {selectedProperty.location.city},{" "}
                        {selectedProperty.location.state}
                      </p>
                      {selectedProperty.location.address && (
                        <p className="text-sm text-gray-500">
                          {selectedProperty.location.address}
                        </p>
                      )}
                    </div>
                  </div>

                  {(selectedProperty.bedrooms ||
                    selectedProperty.bathrooms ||
                    selectedProperty.areaSqFt) && (
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {selectedProperty.bedrooms && (
                        <div className="p-2 bg-gray-50 rounded">
                          <p className="font-semibold">
                            {selectedProperty.bedrooms}
                          </p>
                          <p className="text-xs text-gray-500">Beds</p>
                        </div>
                      )}
                      {selectedProperty.bathrooms && (
                        <div className="p-2 bg-gray-50 rounded">
                          <p className="font-semibold">
                            {selectedProperty.bathrooms}
                          </p>
                          <p className="text-xs text-gray-500">Baths</p>
                        </div>
                      )}
                      {selectedProperty.areaSqFt && (
                        <div className="p-2 bg-gray-50 rounded">
                          <p className="font-semibold">
                            {selectedProperty.areaSqFt.toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-500">Sq Ft</p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                    <Eye className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="font-medium">
                        {selectedProperty.viewCount} views
                      </p>
                      <p className="text-sm text-gray-500">Total Views</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="font-medium">
                        {new Date(
                          selectedProperty.createdAt
                        ).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-500">Listed Date</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setPropertyModalOpen(false)}
                  className="flex-1"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    setPropertyModalOpen(false);
                    handleViewPropertyDetail(selectedProperty.id);
                  }}
                  className="flex-1"
                >
                  View Full Details
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setPropertyModalOpen(false);
                    navigate(`/edit-property/${selectedProperty.id}`);
                  }}
                >
                  Edit
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
