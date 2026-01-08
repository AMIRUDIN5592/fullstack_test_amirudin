'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Users, Clock, CheckCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import { documentsService } from '@/lib/documents';
import { permissionsService } from '@/lib/permissions';
import { Document, PermissionRequest } from '@/types';

export default function DashboardPage() {
    const router = useRouter();
    const { user, loading } = useAuth();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [recentRequests, setRecentRequests] = useState<PermissionRequest[]>([]);
    const [stats, setStats] = useState({
        totalDocuments: 0,
        pendingRequests: 0,
        activeDocuments: 0,
        myDocuments: 0,
    });

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (user) {
            loadData();
        }
    }, [user]);

    const loadData = async () => {
        try {
            const [docsResponse] = await Promise.all([
                documentsService.getAll({ limit: 5 }),
            ]);

            setDocuments(docsResponse.documents || []);
            setStats({
                totalDocuments: docsResponse.total,
                pendingRequests: 0,
                activeDocuments: docsResponse.documents?.filter(d => d.status === 'ACTIVE').length || 0,
                myDocuments: docsResponse.documents?.filter(d => d.createdById === user?.id).length || 0,
            });

            try {
                const requests = await permissionsService.getMyRequests();
                setRecentRequests(requests.slice(0, 5));
                setStats(prev => ({
                    ...prev,
                    pendingRequests: requests.filter(r => r.status === 'PENDING').length,
                }));
            } catch (e) {
                // User might not have permission requests
            }
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        }
    };

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-slate-900">
                        Welcome back, {user.name}! 👋
                    </h1>
                    <p className="text-slate-600 mt-1">
                        Here&apos;s what&apos;s happening with your documents today.
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 rounded-xl">
                                    <FileText className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">Total Documents</p>
                                    <p className="text-2xl font-bold text-slate-900">{stats.totalDocuments}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-50 rounded-xl">
                                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">Active Documents</p>
                                    <p className="text-2xl font-bold text-slate-900">{stats.activeDocuments}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-amber-50 rounded-xl">
                                    <Clock className="w-6 h-6 text-amber-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">Pending Requests</p>
                                    <p className="text-2xl font-bold text-slate-900">{stats.pendingRequests}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-50 rounded-xl">
                                    <Users className="w-6 h-6 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">My Documents</p>
                                    <p className="text-2xl font-bold text-slate-900">{stats.myDocuments}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Documents */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <Card>
                        <CardHeader>
                            <h2 className="text-lg font-semibold text-slate-900">Recent Documents</h2>
                        </CardHeader>
                        <CardContent className="p-0">
                            {documents.length === 0 ? (
                                <div className="p-8 text-center text-slate-500">
                                    <FileText className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                                    <p>No documents yet</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-200">
                                    {documents.map((doc) => (
                                        <div
                                            key={doc.id}
                                            className="p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                                            onClick={() => router.push('/documents')}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                                                    <FileText className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-slate-900 truncate">{doc.title}</p>
                                                    <p className="text-sm text-slate-500">{doc.documentType} • v{doc.version}</p>
                                                </div>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${doc.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' :
                                                        doc.status === 'PENDING_DELETE' ? 'bg-red-100 text-red-700' :
                                                            'bg-amber-100 text-amber-700'
                                                    }`}>
                                                    {doc.status.replace('_', ' ')}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <h2 className="text-lg font-semibold text-slate-900">My Requests</h2>
                        </CardHeader>
                        <CardContent className="p-0">
                            {recentRequests.length === 0 ? (
                                <div className="p-8 text-center text-slate-500">
                                    <Clock className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                                    <p>No permission requests</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-200">
                                    {recentRequests.map((request) => (
                                        <div key={request.id} className="p-4 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${request.requestType === 'DELETE' ? 'bg-red-50' : 'bg-amber-50'
                                                    }`}>
                                                    <Clock className={`w-5 h-5 ${request.requestType === 'DELETE' ? 'text-red-600' : 'text-amber-600'
                                                        }`} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-slate-900 truncate">
                                                        {request.requestType} Request
                                                    </p>
                                                    <p className="text-sm text-slate-500">{request.document?.title}</p>
                                                </div>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${request.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                                                        request.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                                            'bg-amber-100 text-amber-700'
                                                    }`}>
                                                    {request.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
