'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Upload, File } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { documentsService } from '@/lib/documents';

interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

interface FormData {
    title: string;
    description: string;
}

export default function UploadModal({ isOpen, onClose, onSuccess }: UploadModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setError('');
        }
    };

    const onSubmit = async (data: FormData) => {
        if (!file) {
            setError('Please select a file to upload');
            return;
        }

        setUploading(true);
        setError('');

        try {
            await documentsService.create(
                { title: data.title, description: data.description || undefined },
                file
            );
            reset();
            setFile(null);
            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to upload document');
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        reset();
        setFile(null);
        setError('');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Upload Document" size="lg">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                    label="Title"
                    {...register('title', { required: 'Title is required', minLength: { value: 2, message: 'Title must be at least 2 characters' } })}
                    error={errors.title?.message}
                    placeholder="Enter document title"
                />

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Description (optional)
                    </label>
                    <textarea
                        {...register('description')}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        rows={3}
                        placeholder="Enter document description"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        File
                    </label>
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${file
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
                            }`}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            onChange={handleFileChange}
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.gif,.webp"
                        />
                        {file ? (
                            <div className="flex flex-col items-center gap-2">
                                <File className="w-10 h-10 text-blue-500" />
                                <span className="font-medium text-slate-700">{file.name}</span>
                                <span className="text-sm text-slate-500">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                </span>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2">
                                <Upload className="w-10 h-10 text-slate-400" />
                                <span className="text-slate-600">
                                    Click to upload or drag and drop
                                </span>
                                <span className="text-sm text-slate-400">
                                    PDF, DOC, XLS, TXT, Images up to 50MB
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
                        {error}
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="secondary" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button type="submit" loading={uploading}>
                        Upload Document
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
