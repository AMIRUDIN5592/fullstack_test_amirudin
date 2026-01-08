'use client';

import { FileText, File, FileSpreadsheet, Image, FileType } from 'lucide-react';
import Card, { CardContent } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Document } from '@/types';

interface DocumentCardProps {
    document: Document;
    onView: () => void;
    onRequestDelete: () => void;
    onRequestReplace: () => void;
    isOwner: boolean;
}

export default function DocumentCard({
    document,
    onView,
    onRequestDelete,
    onRequestReplace,
    isOwner,
}: DocumentCardProps) {
    const getIcon = () => {
        switch (document.documentType) {
            case 'PDF':
                return <FileText className="w-10 h-10 text-red-500" />;
            case 'DOC':
            case 'DOCX':
                return <FileType className="w-10 h-10 text-blue-500" />;
            case 'XLS':
            case 'XLSX':
                return <FileSpreadsheet className="w-10 h-10 text-green-500" />;
            case 'IMAGE':
                return <Image className="w-10 h-10 text-purple-500" />;
            default:
                return <File className="w-10 h-10 text-slate-400" />;
        }
    };

    const getStatusBadge = () => {
        switch (document.status) {
            case 'ACTIVE':
                return <Badge variant="success">Active</Badge>;
            case 'PENDING_DELETE':
                return <Badge variant="danger">Pending Delete</Badge>;
            case 'PENDING_REPLACE':
                return <Badge variant="warning">Pending Replace</Badge>;
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <Card hover className="group">
            <CardContent className="p-5">
                <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 p-3 bg-slate-50 rounded-xl group-hover:bg-slate-100 transition-colors">
                        {getIcon()}
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <h3 className="font-semibold text-slate-900 truncate">
                                    {document.title}
                                </h3>
                                <p className="text-sm text-slate-500 mt-0.5 line-clamp-1">
                                    {document.originalFileName}
                                </p>
                            </div>
                            {getStatusBadge()}
                        </div>

                        {document.description && (
                            <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                                {document.description}
                            </p>
                        )}

                        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                            <span>{formatFileSize(Number(document.fileSize))}</span>
                            <span>•</span>
                            <span>v{document.version}</span>
                            <span>•</span>
                            <span>{formatDate(document.createdAt)}</span>
                            <span>•</span>
                            <span>by {document.createdBy?.name}</span>
                        </div>

                        <div className="flex items-center gap-2 mt-4">
                            <Button size="sm" onClick={onView}>
                                View
                            </Button>
                            {isOwner && document.status === 'ACTIVE' && (
                                <>
                                    <Button size="sm" variant="secondary" onClick={onRequestReplace}>
                                        Replace
                                    </Button>
                                    <Button size="sm" variant="danger" onClick={onRequestDelete}>
                                        Delete
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
