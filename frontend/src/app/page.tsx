'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { FileText, Upload, Shield, Users } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 flex items-center justify-center">
      <div className="text-center text-white">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <FileText className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold mb-4">Document Management System</h1>
        <p className="text-white/80 text-lg mb-8">Enterprise-grade document management with workflow approval</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mt-12">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-left">
            <Upload className="w-8 h-8 text-white mb-3" />
            <h3 className="font-semibold text-lg mb-2">Easy Upload</h3>
            <p className="text-white/70 text-sm">Upload and manage documents with simple drag-and-drop interface</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-left">
            <Shield className="w-8 h-8 text-white mb-3" />
            <h3 className="font-semibold text-lg mb-2">Secure Workflow</h3>
            <p className="text-white/70 text-sm">Admin approval required for document modifications</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-left">
            <Users className="w-8 h-8 text-white mb-3" />
            <h3 className="font-semibold text-lg mb-2">Role-Based Access</h3>
            <p className="text-white/70 text-sm">User and Admin roles with different permissions</p>
          </div>
        </div>

        <div className="mt-8 animate-pulse">
          <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
        </div>
      </div>
    </div>
  );
}
