import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { 
  MessageCircle, 
  Clock, 
  CheckCircle, 
  XCircle, 
  User, 
  Mail, 
  Phone,
  Send,
  Loader2
} from "lucide-react";
import { inquiryService, Inquiry } from "@/services/inquiryService";
import { useAuth } from "@/contexts/AuthContext";

interface InquiryListProps {
  propertyId: string;
  refreshTrigger: number;
}

const InquiryList = ({ propertyId, refreshTrigger }: InquiryListProps) => {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [respondingTo, setRespondingTo] = useState<number | null>(null);
  const [responseMessage, setResponseMessage] = useState('');
  const [submittingResponse, setSubmittingResponse] = useState(false);

  useEffect(() => {
    fetchInquiries();
  }, [propertyId, refreshTrigger]);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await inquiryService.getInquiriesForProperty(propertyId);
      
      if (response.success) {
        setInquiries(response.data || []);
      } else {
        setError(response.message || 'Failed to fetch inquiries');
      }
    } catch (err) {
      console.error('Error fetching inquiries:', err);
      setError('Failed to load inquiries');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (inquiryId: number) => {
    if (!responseMessage.trim()) return;

    setSubmittingResponse(true);
    try {
      const response = await inquiryService.respondToInquiry(inquiryId.toString(), responseMessage);
      
      if (response.success) {
        setResponseMessage('');
        setRespondingTo(null);
        fetchInquiries(); // Refresh the list
      } else {
        setError(response.message || 'Failed to send response');
      }
    } catch (err) {
      console.error('Error responding to inquiry:', err);
      setError('Failed to send response');
    } finally {
      setSubmittingResponse(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'responded':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'closed':
        return <XCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <MessageCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'responded':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canRespond = user?.role === 'agent' || user?.role === 'admin';

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageCircle className="h-5 w-5 mr-2" />
            Property Inquiries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-estate-blue mr-2" />
            <span>Loading inquiries...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageCircle className="h-5 w-5 mr-2" />
            Property Inquiries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <XCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <p className="text-red-600">{error}</p>
            <Button 
              variant="outline" 
              onClick={fetchInquiries}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <MessageCircle className="h-5 w-5 mr-2" />
            Property Inquiries
          </div>
          <Badge variant="outline">
            {inquiries.length} {inquiries.length === 1 ? 'inquiry' : 'inquiries'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {inquiries.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No inquiries yet</h3>
            <p className="text-gray-500">Be the first to inquire about this property!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inquiry, index) => (
              <div key={inquiry.id}>
                <div className="space-y-3">
                  {/* Inquiry Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(inquiry.status)}
                      <Badge className={getStatusColor(inquiry.status)}>
                        {inquiry.status}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(inquiry.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      {inquiry.contactInfo.name}
                    </div>
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      {inquiry.contactInfo.email}
                    </div>
                    {inquiry.contactInfo.phone && (
                      <div className="flex items-center">
                        <Phone className="h-4 w-4 mr-1" />
                        {inquiry.contactInfo.phone}
                      </div>
                    )}
                  </div>

                  {/* Inquiry Message */}
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-sm">{inquiry.message}</p>
                  </div>

                  {/* Response */}
                  {inquiry.response && (
                    <div className="bg-blue-50 p-3 rounded-lg border-l-4 border-blue-400">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-blue-800">Agent Response</span>
                        <span className="text-xs text-blue-600">
                          {formatDate(inquiry.response.respondedAt)}
                        </span>
                      </div>
                      <p className="text-sm text-blue-700">{inquiry.response.message}</p>
                    </div>
                  )}

                  {/* Response Form */}
                  {canRespond && inquiry.status === 'pending' && (
                    <div className="space-y-2">
                      {respondingTo === inquiry.id ? (
                        <div className="space-y-2">
                          <Textarea
                            value={responseMessage}
                            onChange={(e) => setResponseMessage(e.target.value)}
                            placeholder="Type your response..."
                            rows={3}
                          />
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              onClick={() => handleRespond(inquiry.id)}
                              disabled={submittingResponse || !responseMessage.trim()}
                              className="bg-estate-blue hover:bg-estate-blue-dark"
                            >
                              {submittingResponse ? (
                                <>
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                  Sending...
                                </>
                              ) : (
                                <>
                                  <Send className="h-3 w-3 mr-1" />
                                  Send Response
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRespondingTo(null);
                                setResponseMessage('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRespondingTo(inquiry.id)}
                        >
                          <MessageCircle className="h-3 w-3 mr-1" />
                          Respond
                        </Button>
                      )}
                    </div>
                  )}
                </div>
                
                {index < inquiries.length - 1 && <Separator className="my-4" />}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InquiryList;