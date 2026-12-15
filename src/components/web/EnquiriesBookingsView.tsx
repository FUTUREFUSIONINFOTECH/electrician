import React, { useState } from 'react';
import { Calendar, Camera, Check, MapPin, Plus, UserCheck, X } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { ComplaintStatus, JobStatus, ServiceBooking, ServiceCategoryName } from '../../types/system';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { formatINR, StatusText } from '../shared/StatusText';

export const EnquiriesBookingsView: React.FC = () => {
  const {
    state,
    addEnquiry,
    convertEnquiryToBooking,
    createBooking,
    assignEmployeesToBooking,
    updateJobStatus,
    updateComplaint,
  } = useSystem();

  const [subTab, setSubTab] = useState<'bookings' | 'enquiries' | 'complaints'>('bookings');
  const [selectedJobId, setSelectedJobId] = useState<string>(state.bookings[0]?.id || '');
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    url: string;
    title: string;
    meta?: string;
  } | null>(null);

  const [enqForm, setEnqForm] = useState({
    customerName: '',
    mobile: '',
    customerType: 'Individual' as const,
    serviceCategory: 'Electrical' as ServiceCategoryName,
    description: '',
    address: '',
    city: 'Chennai',
    source: 'Phone Call' as const,
    followUpDate: '2026-12-15',
    expectedServiceDate: '2026-12-16',
    assignedAdmin: 'Priya Dharshini',
    remarks: '',
  });

  const [bookForm, setBookForm] = useState({
    customerId: state.customers[0]?.id || '',
    serviceCategory: 'Electrical' as ServiceCategoryName,
    workDescription: '',
    preferredDate: '2026-12-15',
    estimatedAmount: 5500,
    priority: 'Standard' as ServiceBooking['priority'],
    assignedEmployeeIds: ['EMP-101'],
  });

  const selectedJob =
    state.bookings.find((b) => b.id === selectedJobId) || state.bookings[0];

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addEnquiry({
      ...enqForm,
      whatsapp: enqForm.mobile,
    });
    setShowEnquiryModal(false);
    setEnqForm({
      customerName: '',
      mobile: '',
      customerType: 'Individual',
      serviceCategory: 'Electrical',
      description: '',
      address: '',
      city: 'Chennai',
      source: 'Phone Call',
      followUpDate: '2026-12-15',
      expectedServiceDate: '2026-12-16',
      assignedAdmin: 'Priya Dharshini',
      remarks: '',
    });
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createBooking(bookForm);
    setShowBookingModal(false);
  };

  const toggleEmployeeOnJob = (job: ServiceBooking, empId: string) => {
    const exists = job.assignedEmployeeIds.includes(empId);
    const next = exists
      ? job.assignedEmployeeIds.filter((id) => id !== empId)
      : [...job.assignedEmployeeIds, empId];
    assignEmployeesToBooking(job.id, next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setSubTab('bookings')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'bookings'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Service Bookings & Dispatch ({state.bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('enquiries')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'enquiries'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Enquiries & Leads ({state.enquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('complaints')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'complaints'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Complaints ({state.complaints.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEnquiryModal(true)}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Enquiry</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBookingModal(true)}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Create Service Booking</span>
          </button>
        </div>
      </div>

      {subTab === 'bookings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {state.bookings.map((job) => {
              const active = job.id === selectedJob?.id;
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => setSelectedJobId(job.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    active
                      ? 'bg-white border-blue-600 ring-1 ring-blue-600/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900">{job.id}</span>
                    <StatusText status={job.status} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mt-1.5">
                    {job.customerName}
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                    {job.workDescription}
                  </p>
                  <div className="flex items-center justify-between text-xs text-slate-500 mt-2.5">
                    <span className="inline-flex items-center gap-2">
                      <span>
                        {job.serviceCategory} · {job.city}
                      </span>
                      {job.workPhotos.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                          <Camera className="w-3 h-3" />
                          {job.workPhotos.length}
                        </span>
                      )}
                    </span>
                    <span className="font-mono tabular-nums text-slate-800 font-medium">
                      {formatINR(job.agreedAmount)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedJob && (
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-slate-900 font-semibold">{selectedJob.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedJob.serviceCategory}</span>
                    <span aria-hidden="true">·</span>
                    <span>Priority: {selectedJob.priority}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    {selectedJob.customerName}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {selectedJob.siteName ? `${selectedJob.siteName} · ` : ''}
                    {selectedJob.serviceAddress}
                  </p>
                </div>

                <select
                  value={selectedJob.status}
                  onChange={(e) => updateJobStatus(selectedJob.id, e.target.value as JobStatus)}
                  className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white"
                >
                  {[
                    'New',
                    'Assigned',
                    'Accepted',
                    'On the Way',
                    'Checked In',
                    'Work Started',
                    'Work on Hold',
                    'Work Completed',
                    'Payment Pending',
                    'Closed',
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-900 mb-1.5">Scope of Work</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {selectedJob.workDescription}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h4 className="text-xs font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-blue-700" />
                  <span>Multi-Technician Assignment</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {state.employees.map((emp) => {
                    const assigned = selectedJob.assignedEmployeeIds.includes(emp.id);
                    return (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => toggleEmployeeOnJob(selectedJob, emp.id)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-colors inline-flex items-center gap-1.5 ${
                          assigned
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {assigned && <Check className="w-3 h-3" />}
                        <span>
                          {emp.name} ({emp.specialty})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedJob.checkIn && (
                <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-slate-700">
                    <MapPin className="w-4 h-4 text-emerald-700" />
                    <span>
                      GPS Check-In by <strong>{selectedJob.checkIn.employeeName}</strong> at{' '}
                      <span className="font-mono">{selectedJob.checkIn.time}</span>
                    </span>
                  </div>
                  <span className="font-mono text-slate-500">
                    {selectedJob.checkIn.coordinates}
                  </span>
                </div>
              )}

              {selectedJob.workPhotos.length > 0 && (
                <div className="border-t border-slate-200 pt-4 space-y-3">
                  <h4 className="text-xs font-semibold text-slate-900">
                    Site, Issue & Field Work Photographs ({selectedJob.workPhotos.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedJob.workPhotos.map((photo) => {
                      const isCustomerUpload =
                        photo.uploadedBy.includes('Individual') ||
                        photo.uploadedBy.includes('Builder');
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() =>
                            setLightboxPhoto({
                              url: photo.url,
                              title: photo.caption,
                              meta: `${photo.stage} Photo · Uploaded by ${photo.uploadedBy} (${photo.uploadedAt})`,
                            })
                          }
                          className="text-left border border-slate-200 hover:border-blue-400 rounded-lg overflow-hidden transition-colors"
                        >
                          <ImageWithFallback
                            src={photo.url}
                            alt={photo.caption}
                            className="w-full h-36 object-cover"
                          />
                          <div className="p-2.5 text-xs">
                            <div className="flex items-center justify-between text-slate-500 gap-2">
                              <span
                                className={`font-medium ${
                                  isCustomerUpload ? 'text-amber-700' : 'text-blue-700'
                                }`}
                              >
                                {isCustomerUpload ? 'Customer Issue / Site' : `${photo.stage} Photo`}
                              </span>
                              <span>{photo.uploadedAt}</span>
                            </div>
                            <p className="text-slate-800 mt-1 font-medium">{photo.caption}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              By: {photo.uploadedBy}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedJob.completionRemarks && (
                <div className="border-t border-slate-200 pt-4 text-xs">
                  <h4 className="font-semibold text-slate-900 mb-1">Work Completion Report</h4>
                  <p className="text-slate-700">{selectedJob.completionRemarks}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subTab === 'enquiries' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Enquiry ID</th>
                  <th className="py-2.5 px-4 font-medium">Customer & Source</th>
                  <th className="py-2.5 px-4 font-medium">Requirement</th>
                  <th className="py-2.5 px-4 font-medium">Follow-Up</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.enquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                      {enq.id}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{enq.customerName}</p>
                      <p className="text-slate-500">
                        {enq.mobile} · via {enq.source}
                      </p>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-medium text-slate-800">
                        {enq.serviceCategory} · {enq.city}
                      </p>
                      <p className="text-slate-500 truncate">{enq.description}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                      {enq.followUpDate}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={enq.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {enq.status !== 'Service Booking Created' ? (
                        <button
                          type="button"
                          onClick={() => convertEnquiryToBooking(enq.id, ['EMP-101'], 4500)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                        >
                          Convert to Booking
                        </button>
                      ) : (
                        <span className="text-slate-400">Converted</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'complaints' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Complaint ID</th>
                  <th className="py-2.5 px-4 font-medium">Customer & Location</th>
                  <th className="py-2.5 px-4 font-medium">Description</th>
                  <th className="py-2.5 px-4 font-medium">Assigned Technician</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.complaints.map((c) => {
                  const photos =
                    c.photoUrls && c.photoUrls.length > 0
                      ? c.photoUrls
                      : c.photoUrl
                        ? [c.photoUrl]
                        : [];
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap align-top">
                        <p>{c.id}</p>
                        <p className="text-[11px] text-slate-500">{c.priority}</p>
                        {c.relatedJobId && (
                          <p className="text-[11px] text-blue-700 mt-0.5">{c.relatedJobId}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top">
                        <p className="font-semibold text-slate-900">{c.customerName}</p>
                        {c.projectOrSite && (
                          <p className="text-[11px] font-medium text-blue-700 mt-0.5">
                            Site: {c.projectOrSite}
                          </p>
                        )}
                        <p className="text-slate-500">
                          {c.serviceCategory} · {c.location}
                        </p>
                      </td>
                      <td className="py-3 px-4 max-w-sm text-slate-700 align-top">
                        <p>{c.description}</p>
                        {photos.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {photos.map((url, idx) => (
                              <button
                                key={`${c.id}-img-${idx}`}
                                type="button"
                                onClick={() =>
                                  setLightboxPhoto({
                                    url,
                                    title: `${c.id} · ${c.customerName}`,
                                    meta: `${c.projectOrSite || c.location} · Photo ${idx + 1} of ${photos.length}`,
                                  })
                                }
                                className="group relative rounded-lg overflow-hidden border border-slate-200 hover:border-blue-500 transition-colors"
                              >
                                <ImageWithFallback
                                  src={url}
                                  alt={`${c.id} issue photo ${idx + 1}`}
                                  className="w-14 h-14 object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </td>
                    <td className="py-3 px-4">
                      <select
                        value={c.assignedEmployeeId || ''}
                        onChange={(e) =>
                          updateComplaint(c.id, 'Assigned', e.target.value || undefined)
                        }
                        className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs"
                      >
                        <option value="">Select Technician</option>
                        {state.employees.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={c.status}
                        onChange={(e) =>
                          updateComplaint(c.id, e.target.value as ComplaintStatus)
                        }
                        className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs"
                      >
                        {['New Complaint', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showEnquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleEnquirySubmit}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">Register New Customer Enquiry</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Customer Name</label>
                <input
                  required
                  value={enqForm.customerName}
                  onChange={(e) => setEnqForm({ ...enqForm, customerName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Mobile / WhatsApp</label>
                <input
                  required
                  value={enqForm.mobile}
                  onChange={(e) => setEnqForm({ ...enqForm, mobile: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Service Category</label>
                <select
                  value={enqForm.serviceCategory}
                  onChange={(e) =>
                    setEnqForm({
                      ...enqForm,
                      serviceCategory: e.target.value as ServiceCategoryName,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Electrical">Electrical</option>
                  <option value="Lift">Lift</option>
                  <option value="Inverter">Inverter</option>
                  <option value="Plumbing">Plumbing</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">City</label>
                <select
                  value={enqForm.city}
                  onChange={(e) => setEnqForm({ ...enqForm, city: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Chennai">Chennai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Madurai">Madurai</option>
                  <option value="Tiruchirappalli">Tiruchirappalli</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Address</label>
                <input
                  required
                  value={enqForm.address}
                  onChange={(e) => setEnqForm({ ...enqForm, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Work / Enquiry Description</label>
                <textarea
                  required
                  rows={2}
                  value={enqForm.description}
                  onChange={(e) => setEnqForm({ ...enqForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowEnquiryModal(false)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg"
              >
                Register Enquiry
              </button>
            </div>
          </form>
        </div>
      )}

      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleBookingSubmit}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">Create New Service Booking</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Select Customer</label>
                <select
                  value={bookForm.customerId}
                  onChange={(e) => setBookForm({ ...bookForm, customerId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  {state.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.customerType} · {c.city})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Service Category</label>
                <select
                  value={bookForm.serviceCategory}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      serviceCategory: e.target.value as ServiceCategoryName,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Electrical">Electrical</option>
                  <option value="Lift">Lift</option>
                  <option value="Inverter">Inverter</option>
                  <option value="Plumbing">Plumbing</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Assign Lead Technician</label>
                <select
                  value={bookForm.assignedEmployeeIds[0] || ''}
                  onChange={(e) =>
                    setBookForm({
                      ...bookForm,
                      assignedEmployeeIds: e.target.value ? [e.target.value] : [],
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="">Leave Unassigned</option>
                  {state.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.specialty})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Preferred Date</label>
                <input
                  type="date"
                  value={bookForm.preferredDate}
                  onChange={(e) => setBookForm({ ...bookForm, preferredDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Estimated Charge (INR)</label>
                <input
                  type="number"
                  value={bookForm.estimatedAmount}
                  onChange={(e) =>
                    setBookForm({ ...bookForm, estimatedAmount: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-slate-600 mb-1">Work Description</label>
                <textarea
                  required
                  rows={2}
                  value={bookForm.workDescription}
                  onChange={(e) => setBookForm({ ...bookForm, workDescription: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="Describe scope, site location, and equipment..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="px-4 py-2 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg"
              >
                Create & Notify
              </button>
            </div>
          </form>
        </div>
      )}

      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {lightboxPhoto.title}
                </p>
                {lightboxPhoto.meta && (
                  <p className="text-xs text-slate-500 truncate">{lightboxPhoto.meta}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close photo preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-900 flex items-center justify-center max-h-[75vh] overflow-hidden">
              <ImageWithFallback
                src={lightboxPhoto.url}
                alt={lightboxPhoto.title}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
