import apiClient, { uploadDocument } from '@/services/api/client';
import { Document, DocumentType } from '@/types';

export interface DocumentUploadResponse {
  message: string;
  document: Document;
}

export interface DocumentFilters {
  vehicle_id?: string;
  type?: DocumentType;
  search?: string;
}

class DocumentService {
  // Upload document
  async uploadDocument(file: File, vehicleId: string, type: string, notes?: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('vehicle_id', vehicleId);
    formData.append('type', type);
    if (notes) formData.append('notes', notes);

    const response = await apiClient.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Get all documents
  async getDocuments(filters?: DocumentFilters) {
    const response = await apiClient.get('/documents', { params: filters });
    return response.data;
  }

  // Get single document
  async getDocument(id: string) {
    const response = await apiClient.get(`/documents/${id}`);
    return response.data;
  }

  // Update document
  async updateDocument(id: string, documentData: Partial<Document>) {
    const response = await apiClient.put(`/documents/${id}`, documentData);
    return response.data;
  }

  // Delete document
  async deleteDocument(id: string) {
    const response = await apiClient.delete(`/documents/${id}`);
    return response.data;
  }

  // Get vehicle documents
  async getVehicleDocuments(vehicleId: string) {
    const response = await apiClient.get(`/vehicles/${vehicleId}/documents`);
    return response.data;
  }
}

export default new DocumentService(); 