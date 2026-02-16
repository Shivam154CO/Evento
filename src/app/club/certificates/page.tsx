'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Printer, Check, Clock, Eye, FileText, Award, Zap, Users, Mail, Upload, Sparkles, Star, Heart, TrendingUp, Target, Rocket, Shield } from 'lucide-react';
import {
  getCurrentClubId,
  listEventsForClub,
  listAttendance,
  listRegistrations,
  Event,
  ensureDemoData,
} from '../../../../lib/api';
import jsPDF from 'jspdf';

interface Certificate {
  id: string;
  prn: string;
  name: string;
  eventId: string;
  eventName: string;
  date: string;
  status: 'generated' | 'pending' | 'uploaded';
  uploadedFile?: File;
  uploadedFileUrl?: string;
}

export default function CertificatesPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [uploadedCertificates, setUploadedCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [templateName, setTemplateName] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const clubId = (await getCurrentClubId()) || ensureDemoData();
      const ev = await listEventsForClub(clubId);
      setEvents(ev);
      setLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('certificateTemplateName');
      if (stored) setTemplateName(stored);
    }
  }, []);

  const handleSelectEvent = async (eventId: string) => {
    setSelectedEvent(eventId);
    if (!eventId) {
      setCertificates([]);
      return;
    }

    // Get attendance for this event and map to certificates
    const attendance = await listAttendance(eventId);
    const registrations = await listRegistrations(eventId);
    const event = events.find((e) => e.id === eventId);

    const certs: Certificate[] = attendance
      .filter((a) => a.status === 'PRESENT')
      .map((att) => {
        const reg = registrations.find((r) => r.prn === att.prn);
        return {
          id: att.id,
          prn: att.prn,
          name: reg?.name || 'Unknown',
          eventId,
          eventName: event?.title || '',
          date: new Date(event?.date_time || '').toLocaleDateString(),
          status: 'generated' as const,
        };
      });

    setCertificates(certs);
  };

  const handleGenerateCertificate = async (id: string) => {
    setGeneratingId(id);
    // Simulate certificate generation
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setGeneratingId(null);
  };

  const generateCertificatePDF = async (cert: Certificate) => {
    const pdf = new jsPDF('landscape', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    // Background gradient
    pdf.setFillColor(240, 248, 255);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');

    // Border
    pdf.setDrawColor(59, 130, 246);
    pdf.setLineWidth(2);
    pdf.rect(10, 10, pageWidth - 20, pageHeight - 20);

    // Title
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(28);
    pdf.setTextColor(59, 130, 246);
    pdf.text('CERTIFICATE OF PARTICIPATION', pageWidth / 2, 50, { align: 'center' });

    // Decorative line
    pdf.setDrawColor(59, 130, 246);
    pdf.setLineWidth(1);
    pdf.line(50, 60, pageWidth - 50, 60);

    // Main text
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(16);
    pdf.setTextColor(0, 0, 0);
    pdf.text('This is to certify that', pageWidth / 2, 80, { align: 'center' });

    // Name
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(24);
    pdf.setTextColor(31, 41, 55);
    pdf.text(cert.name.toUpperCase(), pageWidth / 2, 100, { align: 'center' });

    // PRN
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(14);
    pdf.setTextColor(107, 114, 128);
    pdf.text(`PRN: ${cert.prn}`, pageWidth / 2, 115, { align: 'center' });

    // Event text
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(16);
    pdf.setTextColor(0, 0, 0);
    pdf.text('Has successfully participated in', pageWidth / 2, 135, { align: 'center' });

    // Event name
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(20);
    pdf.setTextColor(31, 41, 55);
    pdf.text(cert.eventName, pageWidth / 2, 150, { align: 'center' });

    // Date
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(14);
    pdf.setTextColor(107, 114, 128);
    pdf.text(`On ${cert.date}`, pageWidth / 2, 165, { align: 'center' });

    // Footer
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(12);
    pdf.setTextColor(75, 85, 99);
    pdf.text('Issued by Campus Events Platform', pageWidth / 2, 185, { align: 'center' });
    pdf.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth / 2, 195, { align: 'center' });

    // Signature line
    pdf.setDrawColor(156, 163, 175);
    pdf.line(pageWidth - 100, 210, pageWidth - 30, 210);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text('Authorized Signature', pageWidth - 65, 220, { align: 'center' });

    return pdf;
  };

  const handleDownloadCertificate = async (cert: Certificate) => {
    const pdf = await generateCertificatePDF(cert);
    pdf.save(`certificate-${cert.prn}-${cert.eventId}.pdf`);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const uploadedCerts: Certificate[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileUrl = URL.createObjectURL(file);

      // Extract PRN from filename if possible (e.g., certificate-12345-event.pdf)
      const prnMatch = file.name.match(/certificate-(\w+)-/);
      const prn = prnMatch ? prnMatch[1] : `UPLOAD-${Date.now()}-${i}`;

      const cert: Certificate = {
        id: `upload-${Date.now()}-${i}`,
        prn,
        name: `Uploaded Certificate ${i + 1}`,
        eventId: selectedEvent,
        eventName: events.find(e => e.id === selectedEvent)?.title || '',
        date: new Date().toLocaleDateString(),
        status: 'uploaded',
        uploadedFile: file,
        uploadedFileUrl: fileUrl,
      };

      uploadedCerts.push(cert);
    }

    setUploadedCertificates(prev => [...prev, ...uploadedCerts]);
    setUploading(false);
  };

  const handleSingleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, certId: string) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);

    // Update the specific certificate with uploaded file
    setCertificates(prev => prev.map(cert =>
      cert.id === certId
        ? {
          ...cert,
          status: 'uploaded' as const,
          uploadedFile: file,
          uploadedFileUrl: fileUrl,
        }
        : cert
    ));
  };

  const handleDownloadAllAsZip = () => {
    // Simulate bulk download
    alert(`Ready to download ${certificates.length} certificates as ZIP`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Section with Animated Background */}
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-2xl relative">
          <div className="absolute inset-0 bg-black/10"></div>
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 -left-8 w-24 h-24 bg-white/5 rounded-full animate-bounce"></div>
            <div className="absolute -bottom-4 right-1/4 w-20 h-20 bg-white/10 rounded-full animate-pulse delay-1000"></div>
            <Sparkles className="absolute top-4 right-4 w-6 h-6 text-yellow-300 animate-spin" />
            <Star className="absolute bottom-4 left-4 w-5 h-5 text-yellow-200 animate-ping" />
          </div>
          <div className="relative flex items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Rocket className="w-6 h-6 animate-bounce" />
                <p className="text-lg opacity-90 font-medium">Certificate Management Hub</p>
              </div>
              <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
                Certificates
              </h1>
              <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
                Generate, manage, and distribute certificates for event participants. Auto-generate certificates for attended students and track distribution status with ease.
              </p>
              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => router.push('/club/events')}
                  className="group inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-8 py-4 text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Target className="h-5 w-5 group-hover:animate-pulse" />
                  View Events
                  <Sparkles className="h-4 w-4 group-hover:animate-spin" />
                </button>
                <button
                  onClick={() => router.push('/club/notifications')}
                  className="inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-4 text-sm font-medium hover:bg-white/20 transition-all duration-300"
                >
                  <Mail className="h-5 w-5" />
                  Notifications
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Event Selector */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <label className="block text-sm font-semibold text-slate-900 mb-3">Select Event</label>
          <select
            value={selectedEvent}
            onChange={(e) => handleSelectEvent(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition text-slate-900"
          >
            <option value="">Choose an event...</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} ({new Date(e.date_time).toLocaleDateString()})
              </option>
            ))}
          </select>
        </div>

        {/* Certificate Template Upload */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Upload className="h-5 w-5 text-indigo-600" />
            Certificate Template
          </h3>
          <p className="text-sm text-slate-600 mb-4">
            Upload a custom certificate template (PNG, JPG, PDF) to use for generating certificates. The template will be used as the background with dynamic text overlay.
          </p>
          <div className="flex items-center gap-4">
            <label className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 cursor-pointer">
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Store template in localStorage for demo
                    const reader = new FileReader();
                    reader.onload = () => {
                      localStorage.setItem('certificateTemplate', reader.result as string);
                      localStorage.setItem('certificateTemplateName', file.name);
                      setTemplateName(file.name);
                      alert('Template uploaded successfully!');
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="hidden"
              />
              <Upload className="h-4 w-4 mr-2" /> Upload Template
            </label>
            {templateName && (
              <div className="flex items-center gap-2 text-sm text-green-700">
                <Check className="h-4 w-4" />
                Template: {templateName}
              </div>
            )}
          </div>
        </div>

        {/* Upload Certificates Section */}
        {selectedEvent && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-600" />
              Upload Certificates
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              Upload certificates that were created online or externally. Supported formats: PDF, PNG, JPG.
            </p>
            <div className="flex items-center gap-4">
              <label className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-sm font-medium rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
                {uploading ? 'Uploading...' : 'Choose Files'}
              </label>
              {uploading && <span className="text-sm text-slate-500">Processing files...</span>}
            </div>
            {uploadedCertificates.length > 0 && (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
                <p className="text-sm text-purple-700">
                  {uploadedCertificates.length} certificate(s) uploaded successfully!
                </p>
              </div>
            )}
          </div>
        )}

        {selectedEvent && (
          <>
            {/* Enhanced Stats Cards with Animations */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Users, label: 'Eligible for Certificate', value: certificates.length, color: 'from-emerald-500 to-emerald-600', bg: 'from-emerald-50 to-emerald-100', text: 'text-emerald-700' },
                { icon: Check, label: 'Generated', value: certificates.filter((c) => c.status === 'generated').length, color: 'from-sky-500 to-sky-600', bg: 'from-sky-50 to-sky-100', text: 'text-sky-700' },
                { icon: Clock, label: 'Pending', value: certificates.filter((c) => c.status === 'pending').length, color: 'from-amber-500 to-amber-600', bg: 'from-amber-50 to-amber-100', text: 'text-amber-700' },
                { icon: Upload, label: 'Uploaded', value: certificates.filter((c) => c.status === 'uploaded').length + uploadedCertificates.length, color: 'from-purple-500 to-purple-600', bg: 'from-purple-50 to-purple-100', text: 'text-purple-700' },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.bg} p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className={`relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:rotate-12`}>
                    <stat.icon className="h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="relative mt-4">
                    <p className="text-3xl font-bold text-slate-900 group-hover:text-slate-800 transition-colors duration-300">{stat.value}</p>
                    <p className={`text-sm font-medium mt-1 ${stat.text} group-hover:font-semibold transition-all duration-300`}>{stat.label}</p>
                  </div>
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <TrendingUp className="h-4 w-4 text-slate-500" />
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            {certificates.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Bulk Actions
                </h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => window.print()}
                    className="px-6 py-3 bg-gradient-to-r from-slate-500 to-gray-600 text-white text-sm font-medium rounded-lg hover:from-slate-600 hover:to-gray-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    <Printer className="h-4 w-4 mr-2" /> Print Certificates
                  </button>
                  <button
                    onClick={() => {
                      // Simulate bulk email sending
                      alert(`Certificate emails sent to ${certificates.length} students!`);
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    <Mail className="h-4 w-4 mr-2" /> Send via Email
                  </button>
                  <button
                    onClick={async () => {
                      // Simulate bulk download as ZIP
                      alert(`Downloading ${certificates.length} certificates as ZIP file...`);
                      // In a real implementation, this would generate and download a ZIP file
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    <FileText className="h-4 w-4 mr-2" /> Download ZIP
                  </button>
                </div>
              </div>
            )}

            {/* Certificates Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  Certificates ({certificates.length})
                </h2>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-slate-400" />
                  <span className="text-sm text-slate-500">Preview available</span>
                </div>
              </div>

              {certificates.length === 0 ? (
                <div className="p-12 text-center">
                  <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-sm text-slate-500">No attendees found for this event</p>
                  <p className="text-xs text-slate-400 mt-1">Students who marked present will appear here</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">PRN</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">Name</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">Event</th>
                        <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
                        <th className="px-4 py-3 text-right font-semibold text-slate-700 no-print">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {certificates.map((cert) => (
                        <tr key={cert.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-slate-900">{cert.prn}</td>
                          <td className="px-4 py-3 text-slate-700 font-medium">{cert.name}</td>
                          <td className="px-4 py-3 text-slate-600">{cert.eventName}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${cert.status === 'generated'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                              }`}>
                              {cert.status === 'generated' ? <><Check className="h-3 w-3" /> Generated</> : <><Clock className="h-3 w-3" /> Pending</>}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right no-print">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => cert.status === 'uploaded' && window.open(cert.uploadedFileUrl, '_blank')}
                                disabled={cert.status !== 'uploaded'}
                                className={`px-3 py-1 text-xs font-medium rounded-lg transform hover:-translate-y-0.5 ${cert.status === 'uploaded'
                                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-sm hover:shadow-md'
                                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                  }`}
                              >
                                <Eye className="h-3 w-3 mr-1" /> View
                              </button>
                              <label className="px-3 py-1 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs font-medium rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5 cursor-pointer">
                                <input
                                  type="file"
                                  accept=".pdf,.png,.jpg,.jpeg"
                                  onChange={(e) => handleSingleFileUpload(e, cert.id)}
                                  className="hidden"
                                />
                                <FileText className="h-3 w-3 mr-1" /> Upload
                              </label>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}


