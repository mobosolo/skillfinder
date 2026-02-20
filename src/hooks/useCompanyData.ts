import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

interface CompanyData {
  id: number;
  company_name: string;
  email: string;
  sector: string | null;
  company_size: string | null;
  logo_url: string | null;
}

export function useCompanyData() {
  const { user, updateUser } = useAuth();
  const [companyData, setCompanyData] = useState<CompanyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanyData = async () => {
    if (!user?.token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:3001/api/company/me', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch company data');
      }
      const data: CompanyData = await response.json();
      setCompanyData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred while fetching company data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyData();
  }, [user?.token]);

  const updateCompanyInfo = async (updatedFields: Partial<CompanyData>) => {
    if (!user?.token || !companyData) return;
    setError(null);
    try {
      const response = await fetch('http://localhost:3001/api/company/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(updatedFields),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update company information');
      }
      const mergedData: CompanyData = {
        ...companyData,
        ...data,
        email: data.email ?? companyData.email
      };
      setCompanyData(mergedData);
      // Also update the user context if company_name or email changes
      if (updateUser && (updatedFields.company_name || updatedFields.email)) {
        updateUser({ 
          ...user, 
          company_name: mergedData.company_name, 
          email: mergedData.email 
        });
      }
      return mergedData;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred while updating company info');
      throw err; // Re-throw to allow caller to handle
    }
  };

  const uploadCompanyLogo = async (file: File) => {
    if (!user?.token) return;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('logo', file);

      const response = await fetch('http://localhost:3001/api/company/logo', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to upload logo');
      }
      setCompanyData(prev => prev ? { ...prev, logo_url: data.logo_url } : null);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred while uploading logo');
      throw err; // Re-throw to allow caller to handle
    } finally {
      setLoading(false);
    }
  };

  return { companyData, loading, error, fetchCompanyData, updateCompanyInfo, uploadCompanyLogo };
}
