import React, { useState } from 'react';
import { Building2, MapPin, Plus, Search, UserPlus } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { CustomerType } from '../../types/system';
import { ImageWithFallback } from '../shared/ImageWithFallback';
import { formatINR, StatusText } from '../shared/StatusText';

export const CustomersBuildersView: React.FC = () => {
  const { state, addCustomer, addProjectSite } = useSystem();
  const [subTab, setSubTab] = useState<'builders' | 'customers'>('builders');
  const [search, setSearch] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    state.projects[0]?.id || ''
  );

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCust, setNewCust] = useState({
    name: '',
    customerType: 'Individual' as CustomerType,
    mobile: '',
    email: '',
    gstin: '',
    doorStreet: '',
    area: '',
    city: 'Chennai',
    pinCode: '600001',
  });

  const [showSiteModal, setShowSiteModal] = useState(false);
  const [newSite, setNewSite] = useState({
    siteName: '',
    address: '',
    contactPerson: '',
    contactNumber: '',
    serviceSummary: '',
  });

  const selectedProject =
    state.projects.find((p) => p.id === selectedProjectId) || state.projects[0];

  const filteredCustomers = state.customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.mobile.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.customerType.toLowerCase().includes(q)
    );
  });

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCust.name.trim() || !newCust.mobile.trim()) return;
    addCustomer({
      name: newCust.name.trim(),
      customerType: newCust.customerType,
      companyName: newCust.customerType !== 'Individual' ? newCust.name.trim() : undefined,
      gstin: newCust.gstin.trim() || undefined,
      mobile: newCust.mobile.trim(),
      whatsapp: newCust.mobile.trim(),
      email: newCust.email.trim(),
      doorStreet: newCust.doorStreet.trim() || 'Main Street',
      area: newCust.area.trim() || 'Central',
      city: newCust.city,
      district: newCust.city,
      pinCode: newCust.pinCode,
    });
    setShowCustomerModal(false);
    setNewCust({
      name: '',
      customerType: 'Individual',
      mobile: '',
      email: '',
      gstin: '',
      doorStreet: '',
      area: '',
      city: 'Chennai',
      pinCode: '600001',
    });
  };

  const handleAddSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !newSite.siteName.trim()) return;
    addProjectSite(selectedProject.id, newSite);
    setShowSiteModal(false);
    setNewSite({
      siteName: '',
      address: '',
      contactPerson: '',
      contactNumber: '',
      serviceSummary: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setSubTab('builders')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'builders'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Builders, Projects & Sites ({state.projects.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('customers')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'customers'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Customer Directory ({state.customers.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomerModal(true)}
          className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Register Customer / Builder</span>
        </button>
      </div>

      {subTab === 'builders' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Construction Projects
            </h2>
            {state.projects.map((project) => {
              const active = project.id === selectedProject?.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelectedProjectId(project.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    active
                      ? 'bg-white border-blue-600 ring-1 ring-blue-600/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono">{project.id}</span>
                    <StatusText status={project.status} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mt-1.5">
                    {project.projectName}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{project.builderName}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                    <span>{project.city}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.sites.length} Sites</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.category}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedProject && (
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
              {selectedProject.photoUrl && (
                <div className="relative h-44 w-full bg-slate-100">
                  <ImageWithFallback
                    src={selectedProject.photoUrl}
                    alt={selectedProject.projectName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
                    <div>
                      <p className="text-xs text-slate-200">
                        {selectedProject.builderName} · {selectedProject.category}
                      </p>
                      <h3 className="text-lg font-bold tracking-tight mt-0.5">
                        {selectedProject.projectName}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSiteModal(true)}
                      className="px-3.5 py-1.5 text-xs font-medium bg-white text-slate-900 rounded-lg hover:bg-slate-100 inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Site</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="p-5 space-y-5">
                {!selectedProject.photoUrl && (
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {selectedProject.projectName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selectedProject.builderName} · {selectedProject.address},{' '}
                        {selectedProject.city}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSiteModal(true)}
                      className="px-3.5 py-1.5 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Site</span>
                    </button>
                  </div>
                )}

                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedProject.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-y border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500">Project Manager</span>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {selectedProject.projectManager}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Timeline</span>
                    <p className="font-mono text-slate-900 mt-0.5">
                      {selectedProject.startDate} → {selectedProject.expectedCompletion}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Project Billed / Outstanding</span>
                    <p className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                      {formatINR(
                        state.invoices
                          .filter((i) => i.projectId === selectedProject.id)
                          .reduce((s, i) => s + i.totalAmount, 0)
                      )}{' '}
                      /{' '}
                      <span className="text-amber-700">
                        {formatINR(
                          state.invoices
                            .filter((i) => i.projectId === selectedProject.id)
                            .reduce((s, i) => s + i.balanceAmount, 0)
                        )}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-slate-900">
                    Project Sites & Site-Wise Progress ({selectedProject.sites.length})
                  </h4>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                    {selectedProject.sites.map((site) => {
                      const assignedTechs = state.employees
                        .filter((e) => site.assignedEmployeeIds.includes(e.id))
                        .map((e) => e.name)
                        .join(', ');
                      const siteJobs = state.bookings.filter((b) => b.siteId === site.id);
                      return (
                        <div key={site.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span className="font-mono text-slate-700">{site.id}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {site.contactPerson} ({site.contactNumber})
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-slate-900">{site.siteName}</p>
                            <p className="text-xs text-slate-600">{site.serviceSummary}</p>
                            <p className="text-xs text-slate-500">
                              Assigned Team: {assignedTechs || 'None'} · {siteJobs.length} Active Job(s)
                            </p>
                          </div>
                          <div className="sm:text-right shrink-0 min-w-[120px]">
                            <p className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                              {site.workProgress}% Complete
                            </p>
                            <div className="w-full sm:w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1.5">
                              <div
                                className="h-full bg-blue-700"
                                style={{ width: `${site.workProgress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, phone, city..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <span className="text-xs text-slate-500">
              Showing {filteredCustomers.length} centralized customer accounts
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium">ID</th>
                  <th className="py-2.5 px-4 font-medium">Customer / Company</th>
                  <th className="py-2.5 px-4 font-medium">Type</th>
                  <th className="py-2.5 px-4 font-medium">Contact & GSTIN</th>
                  <th className="py-2.5 px-4 font-medium">Location</th>
                  <th className="py-2.5 px-4 font-medium text-right">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((c) => {
                  const outstanding = state.invoices
                    .filter((i) => i.customerId === c.id)
                    .reduce((s, i) => s + i.balanceAmount, 0);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono text-slate-600">{c.id}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{c.name}</p>
                        <p className="text-slate-500">{c.email || 'No email recorded'}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{c.customerType}</td>
                      <td className="py-3 px-4">
                        <p className="font-mono text-slate-800">{c.mobile}</p>
                        {c.gstin && (
                          <p className="font-mono text-slate-500 text-[11px]">GSTIN: {c.gstin}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {c.area}, {c.city}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                        <span className={outstanding > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                          {formatINR(outstanding)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateCustomer}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-700" />
                <span>Register Customer / Builder</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomerModal(false)}
                className="text-xs text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-slate-600 mb-1">Customer / Company Name</label>
                <input
                  required
                  value={newCust.name}
                  onChange={(e) => setNewCust({ ...newCust, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="e.g. Cauvery Homes Pvt Ltd"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Customer Type</label>
                <select
                  value={newCust.customerType}
                  onChange={(e) =>
                    setNewCust({ ...newCust, customerType: e.target.value as CustomerType })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Individual">Individual / Residential</option>
                  <option value="Builder">Builder</option>
                  <option value="Contractor">Contractor</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Apartment Association">Apartment Association</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Mobile / WhatsApp</label>
                <input
                  required
                  value={newCust.mobile}
                  onChange={(e) => setNewCust({ ...newCust, mobile: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="+91 98400 00000"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">City (Tamil Nadu)</label>
                <select
                  value={newCust.city}
                  onChange={(e) => setNewCust({ ...newCust, city: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Chennai">Chennai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Madurai">Madurai</option>
                  <option value="Tiruchirappalli">Tiruchirappalli</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">GSTIN (Optional for Business)</label>
                <input
                  value={newCust.gstin}
                  onChange={(e) => setNewCust({ ...newCust, gstin: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono"
                  placeholder="33XXXXX0000X1Z5"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-600 mb-1">Service / Billing Address</label>
                <input
                  value={newCust.doorStreet}
                  onChange={(e) => setNewCust({ ...newCust, doorStreet: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="Door No, Street & Area"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomerModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                Save Account
              </button>
            </div>
          </form>
        </div>
      )}

      {showSiteModal && selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddSite}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Add Site under {selectedProject.projectName}
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">Site / Block Name</label>
                <input
                  required
                  value={newSite.siteName}
                  onChange={(e) => setNewSite({ ...newSite, siteName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="e.g. Club House & STP Pump Room"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Site Address</label>
                <input
                  required
                  value={newSite.address}
                  onChange={(e) => setNewSite({ ...newSite, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Site Contact Person</label>
                  <input
                    required
                    value={newSite.contactPerson}
                    onChange={(e) => setNewSite({ ...newSite, contactPerson: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Contact Phone</label>
                  <input
                    required
                    value={newSite.contactNumber}
                    onChange={(e) => setNewSite({ ...newSite, contactNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Service Requirements Summary</label>
                <input
                  required
                  value={newSite.serviceSummary}
                  onChange={(e) => setNewSite({ ...newSite, serviceSummary: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  placeholder="e.g. Sub-panel wiring & booster pump plumbing"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSiteModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
              >
                Create Site
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
