'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, CheckCircle, XCircle, Clock, FileText, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { permissionsService } from '@/lib/permissions';
import { PermissionRequest } from '@/types';

export default function AdminApprovalsPage() {
    const router = useRouter();
    const { user, loading, isAdmin } = useAuth();

    const [requests, setRequests] = useState<PermissionRequest[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState('PENDING');
    const [loadingData, setLoadingData] = useState(true);

    const [processModalOpen, setProcessModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<PermissionRequest | null>(null);
    const [adminNote, setAdminNote] = useState('');
    const [processing, setProcessing] = useState(false);
    const [action, setAction] = useState<'approve' | 'reject'>('approve');

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push('/login');
            } else if (!isAdmin) {
                router.push('/dashboard');
            }
        }
    }, [user, loading, isAdmin, router]);

    useEffect(() => {
        if (user && isAdmin) {
            loadRequests();
        }
    }, [user, isAdmin, page, statusFilter]);

    const loadRequests = async () => {
        setLoadingData(true);
        try {
            const response = await permissionsService.getAll(page, 10, statusFilter || undefined);
            setRequests(response.requests || []);
            setTotal(response.total);
        } catch (error) {
            console.error('Failed to load requests:', error);
        } finally {
            setLoadingData(false);
        }
    };

    const handleProcess = async () => {
        if (!selectedRequest) return;
        setProcessing(true);

        try {
            if (action === 'approve') {
                await permissionsService.approve(selectedRequest.id, { adminNote: adminNote || undefined });
            } else {
                await permissionsService.reject(selectedRequest.id, { adminNote: adminNote || undefined });
            }
            loadRequests();
            setProcessModalOpen(false);
            setSelectedRequest(null);
            setAdminNote('');
        } catch (error: any) {
            alert(error.response?.data?.message || `Failed to ${action} request`);
        } finally {
            setProcessing(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading || !user || !isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                            <Shield className="w-7 h-7 text-blue-600" />
                            Admin Approvals
                        </h1>
                        <p className="text-slate-600 mt-1">Review and process permission requests</p>
                    </div>

                    <div className="flex gap-2">
                        {['PENDING', 'APPROVED', 'REJECTED', ''].map((status) => (
                            <Button
                                key={status || 'all'}
                                variant={statusFilter === status ? 'primary' : 'secondary'}
                                size="sm"
                                onClick={() => {
                                    setStatusFilter(status);
                                    setPage(1);
                                }}
                            >
                                {status || 'All'}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Requests List */}
                {loadingData ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : requests.length === 0 ? (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Shield className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-medium text-slate-900 mb-2">No requests found</h3>
                            <p className="text-slate-500">
                                {statusFilter === 'PENDING'
                                    ? 'No pending requests to review'
                                    : 'No requests match the selected filter'}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {requests.map((request) => (
                            <Card key={request.id}>
                                <CardContent className="p-6">
                                    <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                                        {/* Request Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className={`p-2 rounded-lg ${request.requestType === 'DELETE' ? 'bg-red-50' : 'bg-amber-50'
                                                    }`}>
                                                    {request.requestType === 'DELETE' ? (
                                                        <XCircle className={`w-5 h-5 text-red-500`} />
                                                    ) : (
                                                        <Clock className={`w-5 h-5 text-amber-500`} />
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-slate-900">
                                                        {request.requestType} Request
                                                    </h3>
                                                    <p className="text-sm text-slate-500">
                                                        {formatDate(request.createdAt)}
                                                    </p>
                                                </div>
                                                <Badge
                                                    variant={
                                                        request.status === 'APPROVED' ? 'success' :
                                                            request.status === 'REJECTED' ? 'danger' : 'warning'
                                                    }
                                                >
                                                    {request.status}
                                                </Badge>
                                            </div>

                                            {/* Document */}
                                            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg mb-3">
                                                <FileText className="w-5 h-5 text-slate-400" />
                                                <div>
                                                    <p className="font-medium text-slate-900">{request.document?.title}</p>
                                                    <p className="text-sm text-slate-500">{request.document?.originalFileName}</p>
                                                </div>
                                            </div>

                                            {/* Requester & Reason */}
                                            <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                                                <User className="w-4 h-4" />
                                                <span>Requested by: <strong>{request.requestedBy?.name}</strong></span>
                                            </div>
                                            {request.reason && (
                                                <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
                                                    <strong>Reason:</strong> {request.reason}
                                                </p>
                                            )}

                                            {/* Admin Note */}
                                            {request.adminNote && (
                                                <p className="text-sm text-slate-600 bg-blue-50 p-3 rounded-lg mt-2">
                                                    <strong>Admin Note:</strong> {request.adminNote}
                                                </p>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        {request.status === 'PENDING' && (
                                            <div className="flex lg:flex-col gap-2">
                                                <Button
                                                    onClick={() => {
                                                        setSelectedRequest(request);
                                                        setAction('approve');
                                                        setProcessModalOpen(true);
                                                    }}
                                                >
                                                    <CheckCircle className="w-4 h-4 mr-2" />
                                                    Approve
                                                </Button>
                                                <Button
                                                    variant="danger"
                                                    onClick={() => {
                                                        setSelectedRequest(request);
                                                        setAction('reject');
                                                        setProcessModalOpen(true);
                                                    }}
                                                >
                                                    <XCircle className="w-4 h-4 mr-2" />
                                                    Reject
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}

                        {/* Pagination */}
                        {total > 10 && (
                            <div className="flex items-center justify-between pt-4">
                                <p className="text-sm text-slate-500">
                                    Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, total)} of {total}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        disabled={page === 1}
                                        onClick={() => setPage(page - 1)}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        disabled={page * 10 >= total}
                                        onClick={() => setPage(page + 1)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* Process Modal */}
            <Modal
                isOpen={processModalOpen}
                onClose={() => {
                    setProcessModalOpen(false);
                    setSelectedRequest(null);
                    setAdminNote('');
                }}
                title={action === 'approve' ? 'Approve Request' : 'Reject Request'}
                size="md"
            >
                <div className="space-y-4">
                    <p className="text-slate-600">
                        You are about to <strong>{action}</strong> the {selectedRequest?.requestType?.toLowerCase()} request
                        for <strong>{selectedRequest?.document?.title}</strong>.
                    </p>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Admin Note (optional)
                        </label>
                        <textarea
                            value={adminNote}
                            onChange={(e) => setAdminNote(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={3}
                            placeholder="Add a note for the requester..."
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setProcessModalOpen(false);
                                setSelectedRequest(null);
                                setAdminNote('');
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant={action === 'approve' ? 'primary' : 'danger'}
                            loading={processing}
                            onClick={handleProcess}
                        >
                            {action === 'approve' ? 'Approve' : 'Reject'}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
