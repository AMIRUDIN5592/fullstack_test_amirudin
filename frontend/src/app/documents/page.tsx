'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Filter, FileText } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import DocumentCard from '@/components/documents/DocumentCard';
import UploadModal from '@/components/documents/UploadModal';
import { documentsService } from '@/lib/documents';
import { permissionsService } from '@/lib/permissions';
import { Document } from '@/types';

export default function DocumentsPage() {
    const router = useRouter();
    const { user, loading } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [documents, setDocuments] = useState<Document[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [loadingDocs, setLoadingDocs] = useState(true);

    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [replaceModalOpen, setReplaceModalOpen] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
    const [reason, setReason] = useState('');
    const [processing, setProcessing] = useState(false);
    const [replaceFile, setReplaceFile] = useState<File | null>(null);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (user) {
            loadDocuments();
        }
    }, [user, page, search, statusFilter, typeFilter]);

    const loadDocuments = async () => {
        setLoadingDocs(true);
        try {
            const response = await documentsService.getAll({
                page,
                limit: 10,
                search: search || undefined,
                status: statusFilter || undefined,
                documentType: typeFilter || undefined,
            });
            setDocuments(response.documents || []);
            setTotal(response.total);
        } catch (error) {
            console.error('Failed to load documents:', error);
        } finally {
            setLoadingDocs(false);
        }
    };

    const handleRequestDelete = async () => {
        if (!selectedDoc) return;
        setProcessing(true);

        try {
            await documentsService.requestDelete(selectedDoc.id);
            await permissionsService.create({
                requestType: 'DELETE',
                reason,
                documentId: selectedDoc.id,
            });
            loadDocuments();
            setDeleteModalOpen(false);
            setSelectedDoc(null);
            setReason('');
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to request delete');
        } finally {
            setProcessing(false);
        }
    };

    const handleRequestReplace = async () => {
        if (!selectedDoc || !replaceFile) return;
        setProcessing(true);

        try {
            await documentsService.requestReplace(selectedDoc.id, replaceFile);
            await permissionsService.create({
                requestType: 'REPLACE',
                reason,
                documentId: selectedDoc.id,
            });
            loadDocuments();
            setReplaceModalOpen(false);
            setSelectedDoc(null);
            setReason('');
            setReplaceFile(null);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to request replace');
        } finally {
            setProcessing(false);
        }
    };

    const handleView = (doc: Document) => {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3001';
        window.open(`${baseUrl}${doc.fileUrl}`, '_blank');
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
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Documents</h1>
                        <p className="text-slate-600 mt-1">Manage and organize your documents</p>
                    </div>
                    <Button onClick={() => setUploadModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Upload Document
                    </Button>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search documents..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="relative">
                                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <select
                                    value={typeFilter}
                                    onChange={(e) => {
                                        setTypeFilter(e.target.value);
                                        setPage(1);
                                    }}
                                    className="pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white min-w-[150px]"
                                >
                                    <option value="">All Types</option>
                                    <option value="PDF">PDF</option>
                                    <option value="DOC">DOC</option>
                                    <option value="DOCX">DOCX</option>
                                    <option value="XLS">XLS</option>
                                    <option value="XLSX">XLSX</option>
                                    <option value="TXT">TXT</option>
                                    <option value="IMAGE">Image</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <div className="relative">
                                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <select
                                    value={statusFilter}
                                    onChange={(e) => {
                                        setStatusFilter(e.target.value);
                                        setPage(1);
                                    }}
                                    className="pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white min-w-[180px]"
                                >
                                    <option value="">All Status</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="PENDING_DELETE">Pending Delete</option>
                                    <option value="PENDING_REPLACE">Pending Replace</option>
                                </select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Documents Grid */}
                {loadingDocs ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : documents.length === 0 ? (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <FileText className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-medium text-slate-900 mb-2">No documents found</h3>
                            <p className="text-slate-500 mb-6">
                                {search || statusFilter || typeFilter ? 'Try adjusting your filters' : 'Upload your first document to get started'}
                            </p>
                            {!search && !statusFilter && !typeFilter && (
                                <Button onClick={() => setUploadModalOpen(true)}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Upload Document
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {documents.map((doc) => (
                                <DocumentCard
                                    key={doc.id}
                                    document={doc}
                                    isOwner={doc.createdById === user.id}
                                    onView={() => handleView(doc)}
                                    onRequestDelete={() => {
                                        setSelectedDoc(doc);
                                        setDeleteModalOpen(true);
                                    }}
                                    onRequestReplace={() => {
                                        setSelectedDoc(doc);
                                        setReplaceModalOpen(true);
                                    }}
                                />
                            ))}
                        </div>

                        {/* Pagination */}
                        {total > 10 && (
                            <div className="flex items-center justify-between mt-6">
                                <p className="text-sm text-slate-500">
                                    Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, total)} of {total} documents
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
                    </>
                )}
            </main>

            {/* Upload Modal */}
            <UploadModal
                isOpen={uploadModalOpen}
                onClose={() => setUploadModalOpen(false)}
                onSuccess={loadDocuments}
            />

            {/* Delete Request Modal */}
            <Modal
                isOpen={deleteModalOpen}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setSelectedDoc(null);
                    setReason('');
                }}
                title="Request Delete"
                size="md"
            >
                <div className="space-y-4">
                    <p className="text-slate-600">
                        Are you sure you want to request deletion of <strong>{selectedDoc?.title}</strong>?
                        This will require admin approval.
                    </p>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Reason for deletion
                        </label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={3}
                            placeholder="Please provide a reason..."
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setDeleteModalOpen(false);
                                setSelectedDoc(null);
                                setReason('');
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="danger"
                            loading={processing}
                            disabled={!reason.trim()}
                            onClick={handleRequestDelete}
                        >
                            Request Delete
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Replace Request Modal */}
            <Modal
                isOpen={replaceModalOpen}
                onClose={() => {
                    setReplaceModalOpen(false);
                    setSelectedDoc(null);
                    setReason('');
                    setReplaceFile(null);
                }}
                title="Request Replace"
                size="md"
            >
                <div className="space-y-4">
                    <p className="text-slate-600">
                        Upload a new file to replace <strong>{selectedDoc?.title}</strong>.
                        This will require admin approval.
                    </p>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            New File
                        </label>
                        <input
                            ref={fileInputRef}
                            type="file"
                            onChange={(e) => setReplaceFile(e.target.files?.[0] || null)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {replaceFile && (
                            <p className="mt-2 text-sm text-slate-500">
                                Selected: {replaceFile.name} ({(replaceFile.size / 1024 / 1024).toFixed(2)} MB)
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Reason for replacement
                        </label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={3}
                            placeholder="Please provide a reason..."
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setReplaceModalOpen(false);
                                setSelectedDoc(null);
                                setReason('');
                                setReplaceFile(null);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            loading={processing}
                            disabled={!reason.trim() || !replaceFile}
                            onClick={handleRequestReplace}
                        >
                            Request Replace
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
