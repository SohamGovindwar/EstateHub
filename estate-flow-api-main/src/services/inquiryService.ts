const API_BASE_URL = "http://localhost:5000/api";

export interface Inquiry {
  id: number;
  property: number;
  user: string;
  message: string;
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
  status: "pending" | "responded" | "closed";
  response?: {
    message: string;
    respondedAt: string;
    respondedBy: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateInquiryData {
  propertyId: string;
  message: string;
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
}

class InquiryService {
  private getAuthHeaders() {
    const token = localStorage.getItem("authToken");
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async handleResponse(response: Response) {
    if (response.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("authToken");
      localStorage.removeItem("userData");
      window.location.href = "/auth?mode=login";
      throw new Error("Session expired. Please login again.");
    }

    if (response.status === 403) {
      // Forbidden - role/permission issue
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "You do not have permission to perform this action.");
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async createInquiry(inquiryData: CreateInquiryData): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/inquiries`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(inquiryData),
      });

      const data = await this.handleResponse(response);
      return data;
    } catch (error) {
      console.error("Error creating inquiry:", error);
      throw error;
    }
  }

  async getInquiriesForProperty(propertyId: string): Promise<{
    success: boolean;
    message: string;
    data: Inquiry[];
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/inquiries?propertyId=${propertyId}`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await this.handleResponse(response);
      return data;
    } catch (error) {
      console.error("Error fetching inquiries:", error);
      throw error;
    }
  }

  async getMyInquiries(): Promise<{
    success: boolean;
    data: {
      inquiries: Inquiry[];
      pagination: {
        current: number;
        pages: number;
        total: number;
      };
    };
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/inquiries/my`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      const data = await this.handleResponse(response);
      return data;
    } catch (error) {
      console.error("Error fetching my inquiries:", error);
      throw error;
    }
  }

  async respondToInquiry(
    inquiryId: string,
    message: string
  ): Promise<{
    success: boolean;
    message: string;
    data: { inquiry: Inquiry };
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/inquiries/${inquiryId}/respond`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
          body: JSON.stringify({ message }),
        }
      );

      const data = await this.handleResponse(response);
      return data;
    } catch (error) {
      console.error("Error responding to inquiry:", error);
      throw error;
    }
  }

  async updateInquiryStatus(
    inquiryId: string,
    status: string
  ): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/inquiries/${inquiryId}/status`,
        {
          method: "PUT",
          headers: this.getAuthHeaders(),
          body: JSON.stringify({ status }),
        }
      );

      const data = await this.handleResponse(response);
      return data;
    } catch (error) {
      console.error("Error updating inquiry status:", error);
      throw error;
    }
  }
}

export const inquiryService = new InquiryService();
