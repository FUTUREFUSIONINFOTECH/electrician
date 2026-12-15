import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AccountTransaction,
  Complaint,
  ComplaintStatus,
  Customer,
  CustomerPayment,
  Employee,
  EmployeeReimbursement,
  Enquiry,
  EnquiryStatus,
  GstInvoice,
  JobStatus,
  LocalPurchaseEntry,
  NotificationLog,
  PaymentMode,
  PlatformView,
  ProductItem,
  ProductRequest,
  Project,
  PurchaseOrder,
  QuotationEstimate,
  ServiceBooking,
  ServiceCategoryConfig,
  ServiceCategoryName,
  Supplier,
  SupplierQuote,
  SystemState,
  WebDepartmentUser,
  WebModuleId,
  WebRole,
  WebSession,
} from '../types/system';
import {
  DEFAULT_DEPARTMENT_MODULES,
  DEMO_IMAGES,
  INITIAL_SYSTEM_STATE,
} from '../data/seedData';
import { APP_THEMES, AppThemeId } from '../theme/themes';

const STORAGE_KEY = 'kaveri_mep_demo_state_v3';
const THEME_STORAGE_KEY = 'kaveri_mep_theme_v1';

interface SystemContextValue {
  state: SystemState;
  platformView: PlatformView;
  setPlatformView: (view: PlatformView) => void;
  webRole: WebRole;
  setWebRole: (role: WebRole) => void;
  webSession: WebSession | null;
  registerSuperAdmin: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
    companyName?: string;
  }) => { ok: boolean; error?: string };
  loginWebUser: (identifier: string, password: string) => { ok: boolean; error?: string };
  logoutWebUser: () => void;
  createWebDepartmentUser: (input: {
    name: string;
    email: string;
    phone: string;
    username: string;
    password: string;
    role: Exclude<WebRole, 'super_admin'>;
    allowedModules?: WebModuleId[];
  }) => { ok: boolean; error?: string };
  updateWebDepartmentUser: (id: string, updates: Partial<WebDepartmentUser>) => void;
  loggedInPurchaseUserId: string | null;
  loginPurchaseOfficer: (identifier: string, password: string) => { ok: boolean; error?: string };
  logoutPurchaseOfficer: () => void;
  activeEmployeeId: string;
  setActiveEmployeeId: (id: string) => void;
  loggedInEmployeeId: string | null;
  loginEmployee: (username: string, password: string) => { ok: boolean; error?: string };
  logoutEmployee: () => void;
  addEmployee: (input: {
    name: string;
    username: string;
    password: string;
    role: string;
    specialty: ServiceCategoryName;
    phone: string;
    branchCity: string;
  }) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  activeCustomerId: string;
  setActiveCustomerId: (id: string) => void;
  loggedInCustomerId: string | null;
  loginCustomer: (mobile: string, password: string) => { ok: boolean; error?: string };
  registerCustomer: (input: {
    name: string;
    customerType: 'Individual' | 'Builder' | 'Contractor';
    companyName?: string;
    gstin?: string;
    mobile: string;
    email: string;
    password: string;
    address: string;
    city: string;
  }) => Customer;
  logoutCustomer: () => void;
  addCustomerAddress: (customerId: string, address: string) => void;
  updateCustomerProfile: (customerId: string, updates: Partial<Customer>) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  demoResetCount: number;
  resetDemoData: () => void;
  appTheme: AppThemeId;
  setAppTheme: (theme: AppThemeId) => void;

  // Enquiries & Bookings
  addEnquiry: (input: Omit<Enquiry, 'id' | 'enquiryDate' | 'status'>) => void;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  convertEnquiryToBooking: (enquiryId: string, assignedEmployeeIds: string[], estimatedAmount: number) => void;
  createBooking: (input: {
    customerId: string;
    serviceCategory: ServiceCategoryName;
    workDescription: string;
    preferredDate: string;
    estimatedAmount: number;
    priority: ServiceBooking['priority'];
    assignedEmployeeIds: string[];
    projectId?: string;
    siteId?: string;
    siteName?: string;
    serviceAddress?: string;
    issuePhotoUrls?: string[];
  }) => void;
  assignEmployeesToBooking: (bookingId: string, employeeIds: string[]) => void;
  updateJobStatus: (bookingId: string, status: JobStatus) => void;
  performGpsCheckIn: (bookingId: string, employeeId: string) => void;
  uploadWorkPhoto: (bookingId: string, stage: 'Before' | 'During' | 'After' | 'Equipment', caption: string, employeeName: string, url?: string) => void;
  submitCompletionReport: (bookingId: string, remarks: string, materialUsed: { name: string; quantity: number; unit: string } | null) => void;

  // Customers, Projects & Admin Config
  addCustomer: (input: Omit<Customer, 'id' | 'registeredDate'>) => void;
  createProject: (input: {
    builderCustomerId: string;
    projectName: string;
    category: Project['category'];
    description: string;
    address: string;
    city: string;
    expectedCompletion: string;
    projectManager: string;
    initialSiteName: string;
    initialServiceSummary: string;
  }) => void;
  addProjectSite: (projectId: string, site: { siteName: string; address: string; contactPerson: string; contactNumber: string; serviceSummary: string }) => void;
  updateSiteProgress: (projectId: string, siteId: string, workProgress: number) => void;
  updateServiceCategory: (id: string, updates: Partial<ServiceCategoryConfig>) => void;
  addBranch: (input: { name: string; city: string; district: string; manager: string; activeTechnicians: number }) => void;

  // Procurement, Catalogue, Approved Suppliers & Local Purchase
  addProduct: (input: Omit<ProductItem, 'id' | 'active'>) => void;
  adjustProductStock: (productId: string, delta: number) => void;
  addSupplier: (input: Omit<Supplier, 'id'>) => void;
  toggleSupplierApproval: (supplierId: string) => void;
  submitProductRequest: (input: {
    productId?: string;
    employeeId: string;
    serviceJobId?: string;
    productName: string;
    category: string;
    brandModel: string;
    quantity: number;
    unit: string;
    urgency: ProductRequest['urgency'];
    requiredDate: string;
    reason: string;
    autoApprove?: boolean;
  }) => void;
  approveProductRequestToPurchase: (requestId: string) => void;
  rejectProductRequest: (requestId: string, reason: string) => void;
  sendRfqToSuppliers: (requestId: string, supplierIds: string[]) => void;
  addOrUpdateSupplierQuote: (requestId: string, quote: SupplierQuote) => void;
  createPurchaseOrder: (requestId: string, supplierId: string) => void;
  markPurchaseDelivered: (requestId: string) => void;
  uploadLocalPurchaseBill: (input: {
    employeeId: string;
    billPhotoUrl: string;
    shopName?: string;
    billNumber?: string;
    amount?: number;
    serviceJobId?: string;
    remarks?: string;
    paidPersonally: boolean;
  }) => LocalPurchaseEntry;
  verifyLocalPurchaseBill: (
    id: string,
    updates: {
      shopName: string;
      billNumber: string;
      amount: number;
      taxAmount: number;
      productDetails: string;
      accountsRemarks: string;
      createReimbursement: boolean;
    }
  ) => void;
  rejectLocalPurchaseBill: (id: string, reason: string) => void;

  // Billing, Invoices, Payments, Supplier Bills & Reimbursements
  createEstimate: (input: {
    customerId: string;
    description: string;
    labourCharges: number;
    materialCharges: number;
    additionalCharges: number;
    discount: number;
    projectOrSite?: string;
  }) => void;
  convertEstimateToInvoice: (estimateId: string) => void;
  createGstInvoice: (input: {
    customerId: string;
    serviceJobId?: string;
    projectId?: string;
    siteName?: string;
    serviceDescription: string;
    hsnSac: string;
    taxableAmount: number;
    gstRate: number;
  }) => void;
  recordCustomerPayment: (input: {
    invoiceId: string;
    amount: number;
    mode: PaymentMode;
    reference: string;
    receivedBy: string;
    remarks?: string;
  }) => void;
  payReimbursement: (id: string, mode: PaymentMode) => void;
  verifySupplierBill: (id: string, supplierBillNumber: string) => void;
  paySupplierBill: (id: string, mode: PaymentMode, amount?: number) => void;
  addAccountTransaction: (input: Omit<AccountTransaction, 'id'>) => void;
  shareInvoiceNotification: (
    docId: string,
    channel: 'WhatsApp' | 'SMS' | 'Email' | 'Text Copy',
    docType?: 'invoice' | 'estimate',
    recipientDetail?: string
  ) => void;

  // Complaints
  submitComplaint: (input: {
    customerId: string;
    serviceCategory: ServiceCategoryName;
    description: string;
    priority: Complaint['priority'];
    relatedJobId?: string;
    projectOrSite?: string;
    photoUrl?: string;
    photoUrls?: string[];
  }) => void;
  updateComplaint: (id: string, status: ComplaintStatus, assignedEmployeeId?: string, resolutionRemarks?: string) => void;
}

const SystemContext = createContext<SystemContextValue | null>(null);

function nextSeqId(prefix: string, existingIds: string[], pad = 3): string {
  const nums = existingIds
    .map((id) => {
      const m = id.match(/(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `${prefix}${String(next).padStart(pad, '0')}`;
}

export const SystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SystemState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SystemState;
        const seedProdImgs = new Map(
          INITIAL_SYSTEM_STATE.products.map((p) => [p.id, p.imageUrl])
        );
        const seedProjectImgs = new Map(
          INITIAL_SYSTEM_STATE.projects.map((p) => [p.id, p.photoUrl])
        );
        const seedSiteImgs = new Map(
          INITIAL_SYSTEM_STATE.projects.flatMap((p) =>
            p.sites.map((s) => [s.id, s.photoUrl] as const)
          )
        );
        const seedWorkPhotoUrls = new Map(
          INITIAL_SYSTEM_STATE.bookings.flatMap((b) =>
            b.workPhotos.map((wp) => [wp.id, wp.url] as const)
          )
        );
        const seedLocalBillImgs = new Map(
          INITIAL_SYSTEM_STATE.localPurchases.map((l) => [l.id, l.billPhotoUrl])
        );
        const seedComplaintImgs = new Map(
          INITIAL_SYSTEM_STATE.complaints.map((c) => [c.id, c.photoUrl])
        );
        const keepOrSeed = (current: string | undefined, seedVal: string | undefined) =>
          current && current.startsWith('data:') ? current : seedVal || current;

        return {
          ...parsed,
          superAdmin: parsed.superAdmin
            ? {
                ...parsed.superAdmin,
                companyName:
                  parsed.superAdmin.companyName === 'Kaveri MEP & Engineering Services Pvt. Ltd.'
                    ? 'SERVICE MANAGEMENT SYSTEM'
                    : parsed.superAdmin.companyName,
              }
            : INITIAL_SYSTEM_STATE.superAdmin,
          webUsers:
            parsed.webUsers && parsed.webUsers.length > 0
              ? parsed.webUsers
              : INITIAL_SYSTEM_STATE.webUsers,
          products: (parsed.products || []).map((p) => ({
            ...p,
            imageUrl: keepOrSeed(p.imageUrl, seedProdImgs.get(p.id)),
          })),
          productRequests: (parsed.productRequests || []).map((r) => ({
            ...r,
            productImageUrl: keepOrSeed(
              r.productImageUrl,
              r.productId ? seedProdImgs.get(r.productId) : undefined
            ),
          })),
          projects: (parsed.projects || []).map((prj) => ({
            ...prj,
            photoUrl: keepOrSeed(prj.photoUrl, seedProjectImgs.get(prj.id)),
            sites: (prj.sites || []).map((site) => ({
              ...site,
              photoUrl: keepOrSeed(site.photoUrl, seedSiteImgs.get(site.id)),
            })),
          })),
          bookings: (parsed.bookings || []).map((b) => ({
            ...b,
            workPhotos: (b.workPhotos || []).map((wp) => ({
              ...wp,
              url: keepOrSeed(wp.url, seedWorkPhotoUrls.get(wp.id)) || wp.url,
            })),
          })),
          localPurchases: (parsed.localPurchases || []).map((lp) => ({
            ...lp,
            billPhotoUrl:
              keepOrSeed(lp.billPhotoUrl, seedLocalBillImgs.get(lp.id)) ||
              DEMO_IMAGES.localBill,
          })),
          complaints: (parsed.complaints || []).map((cmp) => {
            const hydratedUrl = keepOrSeed(cmp.photoUrl, seedComplaintImgs.get(cmp.id));
            return {
              ...cmp,
              photoUrl: hydratedUrl,
              photoUrls:
                cmp.photoUrls && cmp.photoUrls.length > 0
                  ? cmp.photoUrls.map((u) => (u.startsWith('data:') ? u : hydratedUrl || u))
                  : hydratedUrl
                    ? [hydratedUrl]
                    : undefined,
            };
          }),
        };
      }
    } catch {
      // ignore parse errors
    }
    return INITIAL_SYSTEM_STATE;
  });

  const [platformView, setPlatformView] = useState<PlatformView>('web_admin');
  const [webRole, setWebRole] = useState<WebRole>('super_admin');
  const [webSession, setWebSession] = useState<WebSession | null>(null);
  const [loggedInPurchaseUserId, setLoggedInPurchaseUserId] = useState<string | null>(null);
  const [activeEmployeeId, setActiveEmployeeId] = useState<string>('EMP-101');
  const [loggedInEmployeeId, setLoggedInEmployeeId] = useState<string | null>(null);
  const [activeCustomerId, setActiveCustomerId] = useState<string>('CUST-001');
  const [loggedInCustomerId, setLoggedInCustomerId] = useState<string | null>(null);
  const [demoResetCount, setDemoResetCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [appTheme, setAppTheme] = useState<AppThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as AppThemeId | null;
      if (saved && APP_THEMES.some((t) => t.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'cobalt_amber';
  });

  useEffect(() => {
    const preset = APP_THEMES.find((t) => t.id === appTheme) || APP_THEMES[0];
    const root = document.documentElement;
    Object.entries(preset.vars).forEach(([k, v]) => {
      root.style.setProperty(k, v);
    });
    try {
      localStorage.setItem(THEME_STORAGE_KEY, appTheme);
    } catch {
      // ignore
    }
  }, [appTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const pushNotification = (
    prev: SystemState,
    notification: Omit<NotificationLog, 'id' | 'timestamp'>
  ): NotificationLog[] => {
    const newItem: NotificationLog = {
      ...notification,
      id: `NTF-${Date.now().toString().slice(-5)}`,
      timestamp: 'Just now',
    };
    return [newItem, ...prev.notifications].slice(0, 25);
  };

  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    const freshState: SystemState = JSON.parse(JSON.stringify(INITIAL_SYSTEM_STATE));
    setState(freshState);

    // Keep demo sessions active if the signed-in user exists in the seeded demo dataset,
    // otherwise clear custom/newly registered sessions cleanly.
    setWebSession((prev) => {
      if (!prev) return null;
      if (prev.type === 'super_admin') {
        return freshState.superAdmin && prev.email === freshState.superAdmin.email ? prev : null;
      }
      return freshState.webUsers.some((u) => u.id === prev.userId) ? prev : null;
    });
    setLoggedInPurchaseUserId((prev) => {
      if (!prev) return null;
      const isSeedSuper = freshState.superAdmin?.id === prev;
      const isSeedPur = freshState.webUsers.some((u) => u.id === prev && u.role === 'purchase');
      return isSeedSuper || isSeedPur ? prev : null;
    });
    setLoggedInEmployeeId((prev) =>
      prev && freshState.employees.some((e) => e.id === prev) ? prev : null
    );
    setLoggedInCustomerId((prev) =>
      prev && freshState.customers.some((c) => c.id === prev) ? prev : null
    );
    setDemoResetCount((c) => c + 1);
    showToast('Demo data reset! Fresh sample records restored.');
  };

  const registerSuperAdmin: SystemContextValue['registerSuperAdmin'] = (input) => {
    const cleanName = input.name.trim();
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanPhone = input.phone.trim();
    if (!cleanName || !cleanEmail || !cleanPhone || !input.password.trim()) {
      return { ok: false, error: 'Please complete Name, Email ID, Phone Number, and Password.' };
    }
    const profile = {
      id: 'SA-001',
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password: input.password,
      companyName: input.companyName?.trim() || 'SERVICE MANAGEMENT SYSTEM',
      registeredAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      superAdmin: profile,
      notifications: pushNotification(prev, {
        channel: 'Accounts Alert',
        recipient: cleanName,
        title: 'Super Admin Registered',
        message: `${cleanName} (${cleanEmail}) registered as Super Admin & Owner.`,
        module: 'Access Control',
      }),
    }));
    setWebRole('super_admin');
    setWebSession({
      type: 'super_admin',
      id: profile.id,
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
    });
    showToast(`Super Admin registered & signed in as ${cleanName}.`);
    return { ok: true };
  };

  const loginWebUser: SystemContextValue['loginWebUser'] = (identifier, password) => {
    const idClean = identifier.trim().toLowerCase();
    const sa = state.superAdmin;
    if (
      sa &&
      (sa.email.toLowerCase() === idClean ||
        sa.phone.replace(/\D/g, '') === idClean.replace(/\D/g, '')) &&
      sa.password === password
    ) {
      setWebRole('super_admin');
      setWebSession({
        type: 'super_admin',
        id: sa.id,
        name: sa.name,
        email: sa.email,
        phone: sa.phone,
      });
      showToast(`Signed in as Super Admin (${sa.name}).`);
      return { ok: true };
    }

    const staff = state.webUsers.find(
      (u) =>
        (u.username.toLowerCase() === idClean || u.email.toLowerCase() === idClean) &&
        u.password === password
    );
    if (!staff) {
      return {
        ok: false,
        error: 'Invalid credentials. Department users must use Super Admin-issued username & password.',
      };
    }
    if (!staff.active) {
      return {
        ok: false,
        error: 'This department account has been suspended by Super Admin.',
      };
    }

    setWebRole(staff.role);
    setWebSession({
      type: 'staff',
      userId: staff.id,
      role: staff.role,
      name: staff.name,
      username: staff.username,
      email: staff.email,
    });
    showToast(`Signed in as ${staff.name} (${staff.role.toUpperCase()} Dept).`);
    return { ok: true };
  };

  const logoutWebUser = () => {
    setWebSession(null);
    showToast('Signed out of Office Web App.');
  };

  const createWebDepartmentUser: SystemContextValue['createWebDepartmentUser'] = (input) => {
    const uname = input.username.trim().toLowerCase();
    if (!input.name.trim() || !uname || !input.password.trim()) {
      return { ok: false, error: 'Name, username, and password are required.' };
    }
    if (state.webUsers.some((u) => u.username.toLowerCase() === uname)) {
      return { ok: false, error: `Username "${uname}" already exists.` };
    }
    const newUser: WebDepartmentUser = {
      id: nextSeqId(`USR-${input.role.slice(0, 3).toUpperCase()}-`, state.webUsers.map((u) => u.id), 2),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      username: uname,
      password: input.password,
      role: input.role,
      allowedModules:
        input.allowedModules && input.allowedModules.length > 0
          ? input.allowedModules
          : DEFAULT_DEPARTMENT_MODULES[input.role],
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: state.superAdmin?.name || 'Super Admin',
    };
    setState((prev) => ({
      ...prev,
      webUsers: [newUser, ...prev.webUsers],
      notifications: pushNotification(prev, {
        channel: 'SMS',
        recipient: `${newUser.name} (${newUser.phone || newUser.email})`,
        title: `${input.role.toUpperCase()} Web Login Created`,
        message: `Super Admin issued login @${newUser.username} for ${input.role.toUpperCase()} department.`,
        module: 'Access Control',
      }),
    }));
    showToast(`Created ${input.role.toUpperCase()} login "@${uname}".`);
    return { ok: true };
  };

  const updateWebDepartmentUser: SystemContextValue['updateWebDepartmentUser'] = (id, updates) => {
    setState((prev) => ({
      ...prev,
      webUsers: prev.webUsers.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    }));
    showToast('Department access & credentials updated.');
  };

  const loginPurchaseOfficer: SystemContextValue['loginPurchaseOfficer'] = (
    identifier,
    password
  ) => {
    const idClean = identifier.trim().toLowerCase();
    const sa = state.superAdmin;
    if (
      sa &&
      (sa.email.toLowerCase() === idClean ||
        sa.phone.replace(/\D/g, '') === idClean.replace(/\D/g, '')) &&
      sa.password === password
    ) {
      setLoggedInPurchaseUserId(sa.id);
      showToast(`Signed in to Purchase Mobile App as ${sa.name} (Super Admin).`);
      return { ok: true };
    }
    const found = state.webUsers.find(
      (u) =>
        u.role === 'purchase' &&
        (u.username.toLowerCase() === idClean || u.email.toLowerCase() === idClean) &&
        u.password === password
    );
    if (!found) {
      return {
        ok: false,
        error: 'Invalid Purchase credentials. Use username & password assigned by Super Admin.',
      };
    }
    if (!found.active) {
      return { ok: false, error: 'This Purchase account is suspended by Super Admin.' };
    }
    setLoggedInPurchaseUserId(found.id);
    showToast(`Purchase Mobile App signed in as ${found.name}.`);
    return { ok: true };
  };

  const logoutPurchaseOfficer = () => {
    setLoggedInPurchaseUserId(null);
    showToast('Signed out of Purchase Mobile App.');
  };

  const loginEmployee: SystemContextValue['loginEmployee'] = (username, password) => {
    const found = state.employees.find(
      (e) =>
        e.username.toLowerCase() === username.trim().toLowerCase() &&
        e.password === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid username or password. Check Admin-issued credentials.' };
    }
    setLoggedInEmployeeId(found.id);
    setActiveEmployeeId(found.id);
    showToast(`Signed in as ${found.name} (${found.specialty})`);
    return { ok: true };
  };

  const logoutEmployee = () => {
    setLoggedInEmployeeId(null);
    showToast('Technician signed out.');
  };

  const addEmployee: SystemContextValue['addEmployee'] = (input) => {
    setState((prev) => {
      const id = nextSeqId('EMP-', prev.employees.map((e) => e.id));
      const newEmp: Employee = {
        id,
        name: input.name,
        username: input.username.trim().toLowerCase(),
        password: input.password,
        role: input.role,
        specialty: input.specialty,
        phone: input.phone,
        branchCity: input.branchCity,
        district: input.branchCity,
        activeJobsCount: 0,
        completedJobsCount: 0,
        status: 'Available',
      };
      return {
        ...prev,
        employees: [newEmp, ...prev.employees],
        notifications: pushNotification(prev, {
          channel: 'SMS',
          recipient: `${input.name} (${input.phone})`,
          title: 'Employee App Credentials Issued',
          message: `Username: ${newEmp.username} · Password: ${input.password}`,
          module: 'Employee Management',
        }),
      };
    });
    showToast(`Technician registered with login "${input.username.trim().toLowerCase()}".`);
  };

  const updateEmployee: SystemContextValue['updateEmployee'] = (id, updates) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
    showToast(`Employee ${id} updated.`);
  };

  const loginCustomer: SystemContextValue['loginCustomer'] = (mobile, password) => {
    const cleaned = mobile.replace(/\D/g, '').slice(-10);
    const found = state.customers.find((c) => {
      const cMob = c.mobile.replace(/\D/g, '').slice(-10);
      return cMob === cleaned && (!c.password || c.password === password);
    });
    if (!found) {
      return { ok: false, error: 'Mobile number or password did not match.' };
    }
    setLoggedInCustomerId(found.id);
    setActiveCustomerId(found.id);
    showToast(`Welcome back, ${found.name}`);
    return { ok: true };
  };

  const registerCustomer: SystemContextValue['registerCustomer'] = (input) => {
    let created!: Customer;
    setState((prev) => {
      const id = nextSeqId('CUST-', prev.customers.map((c) => c.id));
      const fullAddress = `${input.address}, ${input.city}`;
      created = {
        id,
        name:
          input.customerType !== 'Individual' && input.companyName
            ? input.companyName
            : input.name,
        customerType: input.customerType,
        companyName: input.customerType !== 'Individual' ? input.companyName || input.name : undefined,
        gstin: input.gstin || undefined,
        mobile: input.mobile.replace(/\D/g, '').slice(-10) || input.mobile,
        whatsapp: input.mobile,
        email: input.email,
        password: input.password,
        doorStreet: input.address,
        area: input.city,
        city: input.city,
        district: input.city,
        pinCode: '600001',
        savedAddresses: [fullAddress],
        registeredDate: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        customers: [created, ...prev.customers],
        notifications: pushNotification(prev, {
          channel: 'WhatsApp',
          recipient: `${created.name} (${created.mobile})`,
          title: 'Customer Account Registered',
          message: `Registered as ${created.customerType} account via Mobile App.`,
          module: 'Customer App',
        }),
      };
    });
    setLoggedInCustomerId(created.id);
    setActiveCustomerId(created.id);
    showToast(`Registered & signed in as ${created.customerType}.`);
    return created;
  };

  const logoutCustomer = () => {
    setLoggedInCustomerId(null);
    showToast('Signed out of Customer App.');
  };

  const addCustomerAddress: SystemContextValue['addCustomerAddress'] = (customerId, address) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              savedAddresses: [
                ...(c.savedAddresses || [`${c.doorStreet}, ${c.area}, ${c.city}`]),
                address,
              ],
            }
          : c
      ),
    }));
    showToast('Service address added to profile.');
  };

  const updateCustomerProfile: SystemContextValue['updateCustomerProfile'] = (
    customerId,
    updates
  ) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...updates } : c)),
    }));
    showToast('Profile details updated.');
  };

  const addEnquiry: SystemContextValue['addEnquiry'] = (input) => {
    setState((prev) => {
      const id = nextSeqId('ENQ-2026-', prev.enquiries.map((e) => e.id));
      const newEnquiry: Enquiry = {
        ...input,
        id,
        enquiryDate: new Date().toISOString().slice(0, 10),
        status: 'New Enquiry',
      };
      return {
        ...prev,
        enquiries: [newEnquiry, ...prev.enquiries],
        notifications: pushNotification(prev, {
          channel: 'WhatsApp',
          recipient: `${input.customerName} (${input.mobile})`,
          title: 'Enquiry Registered',
          message: `Enquiry ${id} for ${input.serviceCategory} received and assigned to ${input.assignedAdmin}.`,
          module: 'Enquiries',
        }),
      };
    });
    showToast('New enquiry logged and confirmation queued.');
  };

  const updateEnquiryStatus: SystemContextValue['updateEnquiryStatus'] = (id, status) => {
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) => (e.id === id ? { ...e, status } : e)),
    }));
    showToast(`Enquiry ${id} updated to ${status}.`);
  };

  const convertEnquiryToBooking: SystemContextValue['convertEnquiryToBooking'] = (
    enquiryId,
    assignedEmployeeIds,
    estimatedAmount
  ) => {
    setState((prev) => {
      const enq = prev.enquiries.find((e) => e.id === enquiryId);
      if (!enq) return prev;
      const existingCustomer = prev.customers.find((c) => c.mobile === enq.mobile || c.name === enq.customerName);
      let customerId = existingCustomer?.id;
      let customers = prev.customers;
      if (!customerId) {
        customerId = nextSeqId('CUST-', prev.customers.map((c) => c.id));
        const newCust: Customer = {
          id: customerId,
          name: enq.customerName,
          customerType: enq.customerType,
          mobile: enq.mobile,
          whatsapp: enq.whatsapp,
          email: '',
          doorStreet: enq.address,
          area: enq.city,
          city: enq.city,
          district: enq.city,
          pinCode: '600001',
          registeredDate: new Date().toISOString().slice(0, 10),
        };
        customers = [newCust, ...customers];
      }
      const jobId = nextSeqId('JOB-2026-', prev.bookings.map((b) => b.id));
      const newJob: ServiceBooking = {
        id: jobId,
        customerId,
        customerName: enq.customerName,
        customerType: enq.customerType,
        contactNumber: enq.mobile,
        serviceAddress: `${enq.address}, ${enq.city}`,
        city: enq.city,
        serviceCategory: enq.serviceCategory,
        workDescription: enq.description,
        bookingDate: new Date().toISOString().slice(0, 10),
        preferredDate: enq.expectedServiceDate,
        assignedEmployeeIds,
        estimatedAmount,
        agreedAmount: estimatedAmount,
        advanceAmount: 0,
        priority: 'High',
        status: assignedEmployeeIds.length ? 'Assigned' : 'New',
        workPhotos: [],
        materialsUsed: [],
      };
      return {
        ...prev,
        customers,
        enquiries: prev.enquiries.map((e) =>
          e.id === enquiryId ? { ...e, status: 'Service Booking Created' } : e
        ),
        bookings: [newJob, ...prev.bookings],
        notifications: pushNotification(prev, {
          channel: 'Push FCM',
          recipient: assignedEmployeeIds.length ? 'Assigned Technician(s)' : 'Dispatch Queue',
          title: `New Service Booking ${jobId}`,
          message: `Converted from ${enquiryId} for ${enq.customerName} (${enq.serviceCategory}).`,
          module: 'Service Bookings',
        }),
      };
    });
    showToast('Enquiry converted to active service booking.');
  };

  const createBooking: SystemContextValue['createBooking'] = (input) => {
    setState((prev) => {
      const cust = prev.customers.find((c) => c.id === input.customerId);
      if (!cust) return prev;
      const jobId = nextSeqId('JOB-2026-', prev.bookings.map((b) => b.id));
      const attachedPhotos = (input.issuePhotoUrls || []).map((url, idx) => ({
        id: `CWP-${Date.now().toString().slice(-4)}-${idx + 1}`,
        stage: 'Before' as const,
        url,
        caption: input.siteName
          ? `Customer Site Photo (${input.siteName})`
          : 'Customer Work / Issue Photo',
        uploadedAt: 'Just now',
        uploadedBy: `${cust.name} (${cust.customerType})`,
      }));
      const newJob: ServiceBooking = {
        id: jobId,
        customerId: cust.id,
        customerName: cust.name,
        customerType: cust.customerType,
        builderName: cust.customerType === 'Builder' || cust.customerType === 'Contractor' ? cust.name : undefined,
        projectId: input.projectId,
        siteId: input.siteId,
        siteName: input.siteName,
        contactNumber: cust.mobile,
        serviceAddress: input.serviceAddress || `${cust.doorStreet}, ${cust.area}, ${cust.city}`,
        city: cust.city,
        serviceCategory: input.serviceCategory,
        workDescription: input.workDescription,
        bookingDate: new Date().toISOString().slice(0, 10),
        preferredDate: input.preferredDate,
        assignedEmployeeIds: input.assignedEmployeeIds,
        estimatedAmount: input.estimatedAmount,
        agreedAmount: input.estimatedAmount,
        advanceAmount: 0,
        priority: input.priority,
        status: input.assignedEmployeeIds.length ? 'Assigned' : 'New',
        workPhotos: attachedPhotos,
        issuePhotoUrls: input.issuePhotoUrls,
        materialsUsed: [],
      };
      return {
        ...prev,
        bookings: [newJob, ...prev.bookings],
        notifications: pushNotification(prev, {
          channel: 'WhatsApp',
          recipient: `${cust.name} (${cust.mobile})`,
          title: `Booking Confirmed: ${jobId}`,
          message: `${input.serviceCategory} service scheduled for ${input.preferredDate}${attachedPhotos.length ? ` with ${attachedPhotos.length} site photo(s)` : ''}.`,
          module: 'Service Bookings',
        }),
      };
    });
    showToast('Service booking created with site details & notified.');
  };

  const assignEmployeesToBooking: SystemContextValue['assignEmployeesToBooking'] = (
    bookingId,
    employeeIds
  ) => {
    setState((prev) => {
      const names = prev.employees
        .filter((e) => employeeIds.includes(e.id))
        .map((e) => e.name)
        .join(', ');
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                assignedEmployeeIds: employeeIds,
                status: b.status === 'New' && employeeIds.length ? 'Assigned' : b.status,
              }
            : b
        ),
        notifications: pushNotification(prev, {
          channel: 'Push FCM',
          recipient: names || 'Field Team',
          title: `Job ${bookingId} Assigned`,
          message: `Assigned technicians: ${names || 'Unassigned'}.`,
          module: 'Dispatch',
        }),
      };
    });
    showToast(`Technicians updated for ${bookingId}.`);
  };

  const updateJobStatus: SystemContextValue['updateJobStatus'] = (bookingId, status) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
    }));
    showToast(`Job ${bookingId} status updated to ${status}.`);
  };

  const performGpsCheckIn: SystemContextValue['performGpsCheckIn'] = (bookingId, employeeId) => {
    setState((prev) => {
      const emp = prev.employees.find((e) => e.id === employeeId);
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const coords =
        emp?.branchCity === 'Coimbatore'
          ? '11.0168° N, 76.9558° E'
          : emp?.branchCity === 'Madurai'
            ? '9.9252° N, 78.1198° E'
            : '13.0624° N, 80.2281° E';
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'Checked In',
                checkIn: {
                  date: now.toISOString().slice(0, 10),
                  time: timeStr,
                  coordinates: coords,
                  employeeId,
                  employeeName: emp?.name || employeeId,
                },
              }
            : b
        ),
        notifications: pushNotification(prev, {
          channel: 'Push FCM',
          recipient: 'Operations Admin',
          title: `GPS Check-In · ${bookingId}`,
          message: `${emp?.name || employeeId} checked in at ${timeStr} (${coords}).`,
          module: 'Field Employee App',
        }),
      };
    });
    showToast('GPS Check-in recorded and synced to Office Admin.');
  };

  const uploadWorkPhoto: SystemContextValue['uploadWorkPhoto'] = (
    bookingId,
    stage,
    caption,
    employeeName,
    url
  ) => {
    setState((prev) => {
      const booking = prev.bookings.find((b) => b.id === bookingId);
      const fallbackUrl =
        booking?.serviceCategory === 'Lift'
          ? DEMO_IMAGES.liftMachine
          : booking?.serviceCategory === 'Inverter'
            ? DEMO_IMAGES.inverterBackup
            : DEMO_IMAGES.electricalPanel;
      const photo = {
        id: `WP-${Date.now().toString().slice(-4)}`,
        stage,
        url: url || fallbackUrl,
        caption,
        uploadedAt: 'Just now',
        uploadedBy: employeeName,
      };
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, workPhotos: [photo, ...b.workPhotos] } : b
        ),
      };
    });
    showToast(`${stage} work photo attached to ${bookingId}.`);
  };

  const submitCompletionReport: SystemContextValue['submitCompletionReport'] = (
    bookingId,
    remarks,
    materialUsed
  ) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Work Completed',
              completionRemarks: remarks,
              completedAt: new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              materialsUsed: materialUsed ? [...b.materialsUsed, materialUsed] : b.materialsUsed,
            }
          : b
      ),
      notifications: pushNotification(prev, {
        channel: 'WhatsApp',
        recipient: 'Customer & Admin',
        title: `Service Completed · ${bookingId}`,
        message: `Work completion report submitted. Ready for GST Invoice generation.`,
        module: 'Field Employee App',
      }),
    }));
    showToast(`Completion report submitted for ${bookingId}.`);
  };

  const addCustomer: SystemContextValue['addCustomer'] = (input) => {
    setState((prev) => {
      const id = nextSeqId('CUST-', prev.customers.map((c) => c.id));
      const newCustomer: Customer = {
        ...input,
        id,
        registeredDate: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        customers: [newCustomer, ...prev.customers],
      };
    });
    showToast('Customer record saved to central directory.');
  };

  const createProject: SystemContextValue['createProject'] = (input) => {
    setState((prev) => {
      const builder = prev.customers.find((c) => c.id === input.builderCustomerId);
      const id = nextSeqId('PRJ-2026-', prev.projects.map((p) => p.id), 2);
      const newProject: Project = {
        id,
        builderCustomerId: input.builderCustomerId,
        builderName: builder?.companyName || builder?.name || 'Builder',
        projectName: input.projectName,
        category: input.category,
        description: input.description,
        address: input.address,
        city: input.city,
        district: input.city,
        startDate: new Date().toISOString().slice(0, 10),
        expectedCompletion: input.expectedCompletion,
        projectManager: input.projectManager,
        status: 'Active',
        photoUrl: DEMO_IMAGES.chennaiSite,
        sites: [
          {
            id: `SITE-${Date.now().toString().slice(-3)}`,
            projectId: id,
            siteName: input.initialSiteName || 'Main Site Block A',
            address: `${input.address}, ${input.city}`,
            contactPerson: builder?.name || 'Site Engineer',
            contactNumber: builder?.mobile || '',
            assignedEmployeeIds: ['EMP-101'],
            workProgress: 10,
            serviceSummary: input.initialServiceSummary || 'Initial MEP commissioning',
          },
        ],
      };
      return {
        ...prev,
        projects: [newProject, ...prev.projects],
        notifications: pushNotification(prev, {
          channel: 'WhatsApp',
          recipient: builder?.name || 'Builder',
          title: `Project Created · ${id}`,
          message: `${input.projectName} registered with site ${newProject.sites[0].siteName}.`,
          module: 'Projects',
        }),
      };
    });
    showToast('Builder project created.');
  };

  const addProjectSite: SystemContextValue['addProjectSite'] = (projectId, site) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              sites: [
                ...p.sites,
                {
                  id: `SITE-${Date.now().toString().slice(-3)}`,
                  projectId,
                  siteName: site.siteName,
                  address: site.address,
                  contactPerson: site.contactPerson,
                  contactNumber: site.contactNumber,
                  assignedEmployeeIds: ['EMP-101'],
                  workProgress: 10,
                  serviceSummary: site.serviceSummary,
                },
              ],
            }
          : p
      ),
    }));
    showToast('New project site added.');
  };

  const updateSiteProgress: SystemContextValue['updateSiteProgress'] = (
    projectId,
    siteId,
    workProgress
  ) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              sites: p.sites.map((s) =>
                s.id === siteId ? { ...s, workProgress } : s
              ),
            }
          : p
      ),
    }));
    showToast(`Site progress updated to ${workProgress}%.`);
  };

  const updateServiceCategory: SystemContextValue['updateServiceCategory'] = (id, updates) => {
    setState((prev) => ({
      ...prev,
      serviceCategories: prev.serviceCategories.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    }));
    showToast('Service category configuration updated.');
  };

  const addBranch: SystemContextValue['addBranch'] = (input) => {
    setState((prev) => ({
      ...prev,
      branches: [
        ...prev.branches,
        {
          id: `BR-${input.city.slice(0, 3).toUpperCase()}`,
          ...input,
        },
      ],
    }));
    showToast(`Branch "${input.name}" added.`);
  };

  const addProduct: SystemContextValue['addProduct'] = (input) => {
    setState((prev) => {
      const id = nextSeqId('PROD-', prev.products.map((p) => p.id), 2);
      const fallbackImg =
        input.category === 'Wires and Cables'
          ? DEMO_IMAGES.prodCopperCable
          : input.category === 'Lift Components'
            ? DEMO_IMAGES.prodLiftRelay
            : input.category === 'Batteries'
              ? DEMO_IMAGES.prodTubularBattery
              : input.category === 'Inverter Equipment'
                ? DEMO_IMAGES.prodSineInverter
                : input.category === 'Plumbing Materials'
                  ? DEMO_IMAGES.prodCpvcPipe
                  : DEMO_IMAGES.prodMcbBreaker;
      const newProd: ProductItem = {
        ...input,
        id,
        imageUrl: input.imageUrl || fallbackImg,
        active: true,
      };
      return {
        ...prev,
        products: [newProd, ...prev.products],
      };
    });
    showToast(`Product "${input.name}" added to catalogue.`);
  };

  const adjustProductStock: SystemContextValue['adjustProductStock'] = (productId, delta) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stockQty: Math.max(0, p.stockQty + delta) } : p
      ),
    }));
  };

  const addSupplier: SystemContextValue['addSupplier'] = (input) => {
    setState((prev) => {
      const id = nextSeqId('SUP-', prev.suppliers.map((s) => s.id), 2);
      return {
        ...prev,
        suppliers: [{ ...input, id }, ...prev.suppliers],
      };
    });
    showToast(`Supplier "${input.name}" registered.`);
  };

  const toggleSupplierApproval: SystemContextValue['toggleSupplierApproval'] = (supplierId) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId ? { ...s, approved: !s.approved } : s
      ),
    }));
    showToast('Supplier approval status updated.');
  };

  const submitProductRequest: SystemContextValue['submitProductRequest'] = (input) => {
    setState((prev) => {
      const emp = prev.employees.find((e) => e.id === input.employeeId);
      const staffUser = prev.webUsers.find((u) => u.id === input.employeeId);
      const saUser = prev.superAdmin?.id === input.employeeId ? prev.superAdmin : undefined;
      const requesterName = emp?.name || staffUser?.name || saUser?.name || input.employeeId;
      const job = prev.bookings.find((b) => b.id === input.serviceJobId);
      const prod = prev.products.find(
        (p) => p.id === input.productId || p.name === input.productName
      );
      const id = nextSeqId('PR-2026-', prev.productRequests.map((r) => r.id));
      const basePrice = prod?.standardPrice || 1450;

      const matchingApproved = prev.suppliers.filter(
        (s) =>
          s.approved &&
          (s.suppliedCategories.includes(input.category) ||
            s.id === prod?.preferredSupplierId)
      );
      const rfqVendors =
        matchingApproved.length >= 2
          ? matchingApproved.slice(0, 3)
          : prev.suppliers.filter((s) => s.approved).slice(0, 3);

      const initialQuotes: SupplierQuote[] = input.autoApprove
        ? rfqVendors.map((sup, idx) => ({
            supplierId: sup.id,
            supplierName: sup.name,
            unitPrice: Math.round(basePrice * (idx === 0 ? 0.96 : idx === 1 ? 1.02 : 0.99)),
            taxPercent: 18,
            availability: sup.leadTimeDays <= 1 ? 'In Stock' : '2 Days',
            deliveryTime: sup.leadTimeDays <= 1 ? 'Same Day (4 hrs)' : `${sup.leadTimeDays} Days`,
            warranty: 'OEM Standard Warranty',
          }))
        : [];

      const newReq: ProductRequest = {
        id,
        productId: prod?.id || input.productId,
        productImageUrl: prod?.imageUrl,
        employeeId: input.employeeId,
        employeeName: requesterName,
        serviceJobId: input.serviceJobId,
        customerName: job?.customerName || 'Central Store Stock',
        projectName: job?.siteName,
        deliveryLocation: job?.serviceAddress || 'Vadapalani Central Store, Chennai - 600026',
        productName: input.productName,
        category: input.category,
        brandModel: input.brandModel,
        quantity: input.quantity,
        unit: input.unit,
        urgency: input.urgency,
        requiredDate: input.requiredDate,
        reason: input.reason,
        status: input.autoApprove ? 'Price Comparison' : 'Pending Admin Review',
        rfqSentSupplierIds: input.autoApprove ? rfqVendors.map((s) => s.id) : [],
        createdAt: 'Just now',
        quotes: initialQuotes,
      };
      return {
        ...prev,
        productRequests: [newReq, ...prev.productRequests],
        notifications: pushNotification(prev, {
          channel: 'Push FCM',
          recipient: input.autoApprove ? 'Purchase Dept' : 'Admin & Purchase Dept',
          title: `Product Request ${id}`,
          message: `${requesterName} requested ${input.quantity} ${input.unit} of ${input.productName}.`,
          module: 'Procurement',
        }),
      };
    });
    showToast('Material request submitted.');
  };

  const approveProductRequestToPurchase: SystemContextValue['approveProductRequestToPurchase'] = (
    requestId
  ) => {
    setState((prev) => {
      const req = prev.productRequests.find((r) => r.id === requestId);
      if (!req) return prev;
      const prod = prev.products.find((p) => p.id === req.productId || p.name === req.productName);
      const basePrice = prod?.standardPrice || 1450;
      const matchingApproved = prev.suppliers.filter(
        (s) =>
          s.approved &&
          (s.suppliedCategories.includes(req.category) || s.id === prod?.preferredSupplierId)
      );
      const rfqVendors =
        matchingApproved.length > 0
          ? matchingApproved.slice(0, 3)
          : prev.suppliers.filter((s) => s.approved).slice(0, 3);
      const autoQuotes: SupplierQuote[] =
        req.quotes.length > 0
          ? req.quotes
          : rfqVendors.map((sup, idx) => ({
              supplierId: sup.id,
              supplierName: sup.name,
              unitPrice: Math.round(basePrice * (idx === 0 ? 0.95 : idx === 1 ? 1.01 : 0.98)),
              taxPercent: 18,
              availability: sup.leadTimeDays <= 1 ? 'In Stock' : '2 Days',
              deliveryTime: sup.leadTimeDays <= 1 ? 'Same Day' : `${sup.leadTimeDays} Days`,
              warranty: '1 Year OEM',
            }));

      return {
        ...prev,
        productRequests: prev.productRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'Price Comparison',
                rfqSentSupplierIds: rfqVendors.map((s) => s.id),
                quotes: autoQuotes,
              }
            : r
        ),
        notifications: pushNotification(prev, {
          channel: 'Push FCM',
          recipient: 'Purchase Department',
          title: `RFQ Ready · ${requestId}`,
          message: `Admin approved ${req.productName} (${req.quantity} ${req.unit}). Sent to ${rfqVendors.length} approved suppliers.`,
          module: 'Procurement',
        }),
      };
    });
    showToast(`Request ${requestId} approved and RFQs dispatched to matching suppliers.`);
  };

  const rejectProductRequest: SystemContextValue['rejectProductRequest'] = (requestId, reason) => {
    setState((prev) => ({
      ...prev,
      productRequests: prev.productRequests.map((r) =>
        r.id === requestId ? { ...r, status: 'Rejected', reason: `${r.reason} [Rejected: ${reason}]` } : r
      ),
    }));
    showToast(`Request ${requestId} rejected.`);
  };

  const sendRfqToSuppliers: SystemContextValue['sendRfqToSuppliers'] = (
    requestId,
    supplierIds
  ) => {
    setState((prev) => {
      const req = prev.productRequests.find((r) => r.id === requestId);
      if (!req) return prev;
      const prod = prev.products.find((p) => p.id === req.productId || p.name === req.productName);
      const basePrice = prod?.standardPrice || 1450;
      const existingQuoteIds = new Set(req.quotes.map((q) => q.supplierId));
      const addedQuotes: SupplierQuote[] = supplierIds
        .filter((sid) => !existingQuoteIds.has(sid))
        .map((sid, idx) => {
          const sup = prev.suppliers.find((s) => s.id === sid);
          return {
            supplierId: sid,
            supplierName: sup?.name || sid,
            unitPrice: Math.round(basePrice * (0.94 + idx * 0.04)),
            taxPercent: 18,
            availability: (sup?.leadTimeDays || 1) <= 1 ? 'In Stock' : '2 Days',
            deliveryTime:
              (sup?.leadTimeDays || 1) <= 1 ? 'Same Day' : `${sup?.leadTimeDays || 2} Days`,
            warranty: 'OEM Warranty',
          };
        });

      return {
        ...prev,
        productRequests: prev.productRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'Price Comparison',
                rfqSentSupplierIds: Array.from(
                  new Set([...(r.rfqSentSupplierIds || []), ...supplierIds])
                ),
                quotes: [...r.quotes, ...addedQuotes],
              }
            : r
        ),
        notifications: pushNotification(prev, {
          channel: 'WhatsApp',
          recipient: `${supplierIds.length} Approved Suppliers`,
          title: `RFQ Sent · ${requestId}`,
          message: `Quotation request sent for ${req.quantity} ${req.unit} of ${req.productName}.`,
          module: 'Procurement',
        }),
      };
    });
    showToast(`RFQ sent to ${supplierIds.length} approved supplier(s).`);
  };

  const addOrUpdateSupplierQuote: SystemContextValue['addOrUpdateSupplierQuote'] = (
    requestId,
    quote
  ) => {
    setState((prev) => ({
      ...prev,
      productRequests: prev.productRequests.map((r) => {
        if (r.id !== requestId) return r;
        const exists = r.quotes.some((q) => q.supplierId === quote.supplierId);
        return {
          ...r,
          status: r.status === 'Sent to Purchase Department' ? 'Price Comparison' : r.status,
          quotes: exists
            ? r.quotes.map((q) => (q.supplierId === quote.supplierId ? quote : q))
            : [...r.quotes, quote],
        };
      }),
    }));
    showToast(`Quote from ${quote.supplierName} saved.`);
  };

  const createPurchaseOrder: SystemContextValue['createPurchaseOrder'] = (requestId, supplierId) => {
    setState((prev) => {
      const req = prev.productRequests.find((r) => r.id === requestId);
      const quote = req?.quotes.find((q) => q.supplierId === supplierId);
      const sup = prev.suppliers.find((s) => s.id === supplierId);
      if (!req || !quote || !sup) return prev;

      const allPoNums = [
        ...prev.purchaseOrders.map((p) => p.poNumber),
        ...prev.supplierBills.map((s) => s.poNumber),
      ];
      const poNumber = nextSeqId('PUR-2026-', allPoNums, 4);
      const poDate = new Date().toISOString().slice(0, 10);
      const subTotal = quote.unitPrice * req.quantity;
      const totalWithTax = Math.round(subTotal * (1 + quote.taxPercent / 100));

      const newPo: PurchaseOrder = {
        poNumber,
        requestId: req.id,
        supplierId: sup.id,
        supplierName: sup.name,
        supplierGstin: sup.gstin,
        poDate,
        expectedDelivery: req.requiredDate,
        deliveryAddress: req.deliveryLocation || 'Vadapalani Central Store, Chennai - 600026',
        productName: req.productName,
        quantity: req.quantity,
        unit: req.unit,
        unitPrice: quote.unitPrice,
        taxPercent: quote.taxPercent,
        totalAmount: totalWithTax,
        status: 'Issued',
      };

      return {
        ...prev,
        purchaseOrders: [newPo, ...prev.purchaseOrders],
        productRequests: prev.productRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'Ordered',
                selectedSupplierId: supplierId,
                poNumber,
                poDate,
                orderedQuantity: r.quantity,
                receivedQuantity: 0,
              }
            : r
        ),
        supplierBills: [
          {
            id: nextSeqId('SB-2026-', prev.supplierBills.map((b) => b.id)),
            poNumber,
            supplierId: sup.id,
            supplierName: sup.name,
            supplierBillNumber: `PEND-${poNumber.slice(-4)}`,
            billDate: poDate,
            productSummary: `${req.productName} (${req.quantity} ${req.unit})`,
            totalAmount: totalWithTax,
            paidAmount: 0,
            status: 'Pending Verification',
          },
          ...prev.supplierBills,
        ],
        notifications: pushNotification(prev, {
          channel: 'WhatsApp',
          recipient: sup.name,
          title: `Purchase Order ${poNumber} Issued`,
          message: `Ordered ${req.quantity} ${req.unit} of ${req.productName} @ ₹${quote.unitPrice}. Synced to Accounts Payables.`,
          module: 'Procurement',
        }),
      };
    });
    showToast('Formal PO generated and synced to Supplier & Accounts.');
  };

  const markPurchaseDelivered: SystemContextValue['markPurchaseDelivered'] = (requestId) => {
    setState((prev) => {
      const req = prev.productRequests.find((r) => r.id === requestId);
      if (!req) return prev;
      return {
        ...prev,
        productRequests: prev.productRequests.map((r) =>
          r.id === requestId
            ? { ...r, status: 'Delivered', receivedQuantity: r.quantity }
            : r
        ),
        purchaseOrders: prev.purchaseOrders.map((po) =>
          po.requestId === requestId || po.poNumber === req.poNumber
            ? { ...po, status: 'Delivered' }
            : po
        ),
        products: prev.products.map((p) =>
          p.id === req.productId || p.name === req.productName
            ? { ...p, stockQty: p.stockQty + req.quantity }
            : p
        ),
        notifications: pushNotification(prev, {
          channel: 'Accounts Alert',
          recipient: 'Store & Accounts Dept',
          title: `GRN Confirmed · ${req.poNumber || requestId}`,
          message: `Received ${req.quantity} ${req.unit} of ${req.productName}. Store stock updated & ready for Supplier Bill payment.`,
          module: 'Procurement',
        }),
      };
    });
    showToast(`Delivery (GRN) confirmed, stock updated, and synced with Accounts.`);
  };

  const uploadLocalPurchaseBill: SystemContextValue['uploadLocalPurchaseBill'] = (input) => {
    let created!: LocalPurchaseEntry;
    setState((prev) => {
      const emp = prev.employees.find((e) => e.id === input.employeeId);
      const staffUser = prev.webUsers.find((u) => u.id === input.employeeId);
      const saUser = prev.superAdmin?.id === input.employeeId ? prev.superAdmin : undefined;
      const buyerName = emp?.name || staffUser?.name || saUser?.name || input.employeeId;
      const job = prev.bookings.find((b) => b.id === input.serviceJobId);
      const id = nextSeqId('LP-2026-', prev.localPurchases.map((l) => l.id));
      const duplicateWarning = Boolean(
        input.billNumber &&
          prev.localPurchases.some(
            (l) => l.billNumber?.toLowerCase() === input.billNumber?.toLowerCase()
          )
      );
      created = {
        id,
        employeeId: input.employeeId,
        employeeName: buyerName,
        purchaseDate: new Date().toISOString().slice(0, 10),
        billPhotoUrl: input.billPhotoUrl,
        shopName: input.shopName || undefined,
        billNumber: input.billNumber || undefined,
        amount: input.amount || undefined,
        serviceJobId: input.serviceJobId || undefined,
        projectName: job?.siteName || job?.customerName,
        remarks: input.remarks || undefined,
        paidPersonally: input.paidPersonally,
        status: 'Pending Accounts Review',
        duplicateWarning,
      };
      return {
        ...prev,
        localPurchases: [created, ...prev.localPurchases],
        notifications: pushNotification(prev, {
          channel: 'Accounts Alert',
          recipient: 'Accounts Department',
          title: `Local Bill Photo Uploaded (${id})`,
          message: `${created.employeeName} uploaded a local shop bill${created.amount ? ` for ₹${created.amount.toLocaleString('en-IN')}` : ''}. Ready for verification.`,
          module: 'Local Purchase',
        }),
      };
    });
    showToast('Local shop bill photo sent directly to Accounts Department.');
    return created;
  };

  const verifyLocalPurchaseBill: SystemContextValue['verifyLocalPurchaseBill'] = (id, updates) => {
    setState((prev) => {
      const entry = prev.localPurchases.find((l) => l.id === id);
      if (!entry) return prev;
      const txnId = nextSeqId('TXN-', prev.transactions.map((t) => t.id), 4);
      const newReimbursements: EmployeeReimbursement[] = updates.createReimbursement
        ? [
            {
              id: nextSeqId('RMB-2026-', prev.reimbursements.map((r) => r.id)),
              employeeId: entry.employeeId,
              employeeName: entry.employeeName,
              localPurchaseId: entry.id,
              billReference: updates.billNumber,
              amountPaid: updates.amount,
              approvedAmount: updates.amount,
              requestDate: entry.purchaseDate,
              status: 'Approved',
            },
            ...prev.reimbursements,
          ]
        : prev.reimbursements;

      return {
        ...prev,
        localPurchases: prev.localPurchases.map((l) =>
          l.id === id
            ? {
                ...l,
                shopName: updates.shopName,
                billNumber: updates.billNumber,
                amount: updates.amount,
                taxAmount: updates.taxAmount,
                productDetails: updates.productDetails,
                accountsRemarks: updates.accountsRemarks,
                status: 'Verified',
                verifiedBy: 'Lakshmi Narayanan (Accounts)',
                verifiedAt: 'Just now',
              }
            : l
        ),
        reimbursements: newReimbursements,
        transactions: [
          {
            id: txnId,
            date: entry.purchaseDate,
            type: 'Expense',
            category: 'Local Shop Purchase',
            description: `${updates.shopName} (${updates.billNumber}) — ${updates.productDetails}`,
            amount: updates.amount,
            mode: entry.paidPersonally ? 'UPI' : 'Cash',
            reference: entry.id,
            relatedParty: entry.employeeName,
            enteredBy: 'Lakshmi Narayanan',
          },
          ...prev.transactions,
        ],
        notifications: pushNotification(prev, {
          channel: 'Push FCM',
          recipient: entry.employeeName,
          title: `Local Bill ${id} Verified`,
          message: `Accounts verified ₹${updates.amount.toLocaleString('en-IN')} bill${updates.createReimbursement ? ' & queued reimbursement.' : '.'}`,
          module: 'Accounts',
        }),
      };
    });
    showToast(`Local purchase ${id} verified and posted to Accounts.`);
  };

  const rejectLocalPurchaseBill: SystemContextValue['rejectLocalPurchaseBill'] = (id, reason) => {
    setState((prev) => ({
      ...prev,
      localPurchases: prev.localPurchases.map((l) =>
        l.id === id ? { ...l, status: 'Rejected', accountsRemarks: reason } : l
      ),
    }));
    showToast(`Local purchase ${id} marked Rejected.`);
  };

  const createEstimate: SystemContextValue['createEstimate'] = (input) => {
    setState((prev) => {
      const cust = prev.customers.find((c) => c.id === input.customerId);
      const id = nextSeqId('EST-2026-', prev.estimates.map((e) => e.id), 4);
      const total =
        input.labourCharges + input.materialCharges + input.additionalCharges - input.discount;
      const newEst: QuotationEstimate = {
        id,
        customerId: input.customerId,
        customerName: cust?.name || 'Customer',
        projectOrSite: input.projectOrSite,
        description: input.description,
        labourCharges: input.labourCharges,
        materialCharges: input.materialCharges,
        additionalCharges: input.additionalCharges,
        discount: input.discount,
        totalAmount: Math.max(0, total),
        issueDate: new Date().toISOString().slice(0, 10),
        validityDate: '2026-12-31',
        status: 'Sent',
      };
      return {
        ...prev,
        estimates: [newEst, ...prev.estimates],
      };
    });
    showToast('Estimate generated (non-GST quotation).');
  };

  const convertEstimateToInvoice: SystemContextValue['convertEstimateToInvoice'] = (estimateId) => {
    setState((prev) => {
      const est = prev.estimates.find((e) => e.id === estimateId);
      const cust = prev.customers.find((c) => c.id === est?.customerId);
      if (!est || !cust) return prev;
      const id = nextSeqId('GST-2026-', prev.invoices.map((i) => i.id), 4);
      const taxableAmount = est.totalAmount;
      const cgst = Math.round(taxableAmount * 0.09);
      const sgst = Math.round(taxableAmount * 0.09);
      const totalAmount = taxableAmount + cgst + sgst;
      const newInv: GstInvoice = {
        id,
        customerId: cust.id,
        customerName: cust.name,
        customerAddress: `${cust.doorStreet}, ${cust.area}, ${cust.city} - ${cust.pinCode}`,
        customerGstin: cust.gstin,
        siteName: est.projectOrSite,
        invoiceDate: new Date().toISOString().slice(0, 10),
        serviceDescription: `${est.description} (Ref: ${est.id})`,
        hsnSac: '995461',
        taxableAmount,
        gstRate: 18,
        cgst,
        sgst,
        totalAmount,
        amountReceived: 0,
        balanceAmount: totalAmount,
        paymentTerms: cust.paymentTerms || 'Due on Receipt',
        status: 'Unpaid',
      };
      return {
        ...prev,
        estimates: prev.estimates.map((e) =>
          e.id === estimateId ? { ...e, status: 'Approved' } : e
        ),
        invoices: [newInv, ...prev.invoices],
        notifications: pushNotification(prev, {
          channel: 'WhatsApp',
          recipient: cust.name,
          title: `Estimate ${est.id} Converted to GST Invoice ${id}`,
          message: `Tax Invoice for ₹${totalAmount.toLocaleString('en-IN')} is ready in Billing.`,
          module: 'Accounts',
        }),
      };
    });
    showToast('Estimate converted to GST Tax Invoice.');
  };

  const createGstInvoice: SystemContextValue['createGstInvoice'] = (input) => {
    setState((prev) => {
      const cust = prev.customers.find((c) => c.id === input.customerId);
      if (!cust) return prev;
      const id = nextSeqId('GST-2026-', prev.invoices.map((i) => i.id), 4);
      const halfRate = input.gstRate / 2;
      const cgst = Math.round((input.taxableAmount * halfRate) / 100);
      const sgst = Math.round((input.taxableAmount * halfRate) / 100);
      const totalAmount = input.taxableAmount + cgst + sgst;
      const newInv: GstInvoice = {
        id,
        customerId: cust.id,
        customerName: cust.name,
        customerAddress: `${cust.doorStreet}, ${cust.area}, ${cust.city} - ${cust.pinCode}`,
        customerGstin: cust.gstin,
        projectId: input.projectId,
        siteName: input.siteName,
        serviceJobId: input.serviceJobId,
        invoiceDate: new Date().toISOString().slice(0, 10),
        serviceDescription: input.serviceDescription,
        hsnSac: input.hsnSac,
        taxableAmount: input.taxableAmount,
        gstRate: input.gstRate,
        cgst,
        sgst,
        totalAmount,
        amountReceived: 0,
        balanceAmount: totalAmount,
        paymentTerms: cust.paymentTerms || 'Due on Receipt',
        status: 'Unpaid',
      };
      return {
        ...prev,
        invoices: [newInv, ...prev.invoices],
        notifications: pushNotification(prev, {
          channel: 'WhatsApp',
          recipient: `${cust.name} (${cust.mobile})`,
          title: `GST Tax Invoice ${id}`,
          message: `Tax Invoice for ₹${totalAmount.toLocaleString('en-IN')} generated and shared.`,
          module: 'Billing',
        }),
      };
    });
    showToast('GST Tax Invoice generated.');
  };

  const recordCustomerPayment: SystemContextValue['recordCustomerPayment'] = (input) => {
    setState((prev) => {
      const inv = prev.invoices.find((i) => i.id === input.invoiceId);
      if (!inv) return prev;
      const payId = nextSeqId('REC-2026-', prev.payments.map((p) => p.id), 4);
      const newReceived = Math.min(inv.totalAmount, inv.amountReceived + input.amount);
      const newBalance = Math.max(0, inv.totalAmount - newReceived);
      const newStatus: GstInvoice['status'] =
        newBalance === 0 ? 'Paid' : newReceived > 0 ? 'Partially Paid' : 'Unpaid';

      const payment: CustomerPayment = {
        id: payId,
        customerId: inv.customerId,
        customerName: inv.customerName,
        invoiceId: inv.id,
        serviceJobId: inv.serviceJobId,
        projectId: inv.projectId,
        paymentDate: new Date().toISOString().slice(0, 10),
        mode: input.mode,
        reference: input.reference || payId,
        amountReceived: input.amount,
        receivedBy: input.receivedBy,
        remarks: input.remarks,
      };

      const txn: AccountTransaction = {
        id: nextSeqId('TXN-', prev.transactions.map((t) => t.id), 4),
        date: payment.paymentDate,
        type: 'Income',
        category: inv.projectId ? 'Project Payment' : 'Customer Service Payment',
        description: `Payment against ${inv.id} (${inv.customerName})`,
        amount: input.amount,
        mode: input.mode,
        reference: payId,
        relatedParty: inv.customerName,
        enteredBy: input.receivedBy,
      };

      return {
        ...prev,
        invoices: prev.invoices.map((i) =>
          i.id === inv.id
            ? {
                ...i,
                amountReceived: newReceived,
                balanceAmount: newBalance,
                status: newStatus,
              }
            : i
        ),
        payments: [payment, ...prev.payments],
        transactions: [txn, ...prev.transactions],
        notifications: pushNotification(prev, {
          channel: 'SMS',
          recipient: inv.customerName,
          title: `Payment Receipt ${payId}`,
          message: `Received ₹${input.amount.toLocaleString('en-IN')} via ${input.mode}. Updated balance: ₹${newBalance.toLocaleString('en-IN')}.`,
          module: 'Payments',
        }),
      };
    });
    showToast('Payment recorded and invoice balance recalculated.');
  };

  const payReimbursement: SystemContextValue['payReimbursement'] = (id, mode) => {
    setState((prev) => ({
      ...prev,
      reimbursements: prev.reimbursements.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'Paid',
              mode,
              paidDate: new Date().toISOString().slice(0, 10),
            }
          : r
      ),
    }));
    showToast(`Reimbursement ${id} marked Paid via ${mode}.`);
  };

  const verifySupplierBill: SystemContextValue['verifySupplierBill'] = (
    id,
    supplierBillNumber
  ) => {
    setState((prev) => ({
      ...prev,
      supplierBills: prev.supplierBills.map((b) =>
        b.id === id
          ? {
              ...b,
              supplierBillNumber: supplierBillNumber.trim() || b.supplierBillNumber,
              status: b.status === 'Pending Verification' ? 'Verified' : b.status,
            }
          : b
      ),
    }));
    showToast(`Supplier bill ${id} verified against PO.`);
  };

  const paySupplierBill: SystemContextValue['paySupplierBill'] = (id, mode, amount) => {
    setState((prev) => {
      const bill = prev.supplierBills.find((b) => b.id === id);
      if (!bill) return prev;
      const due = Math.max(0, bill.totalAmount - bill.paidAmount);
      const payAmt = Math.min(due, amount && amount > 0 ? amount : due);
      if (payAmt <= 0) return prev;
      const newPaid = bill.paidAmount + payAmt;
      const newStatus = newPaid >= bill.totalAmount ? 'Paid' : 'Partially Paid';

      const txn: AccountTransaction = {
        id: nextSeqId('TXN-', prev.transactions.map((t) => t.id), 4),
        date: new Date().toISOString().slice(0, 10),
        type: 'Expense',
        category: 'Supplier Payment',
        description: `Supplier Bill ${bill.supplierBillNumber} (${bill.poNumber})`,
        amount: payAmt,
        mode,
        reference: bill.id,
        relatedParty: bill.supplierName,
        enteredBy: 'Lakshmi Narayanan',
      };
      return {
        ...prev,
        supplierBills: prev.supplierBills.map((b) =>
          b.id === id ? { ...b, paidAmount: newPaid, status: newStatus } : b
        ),
        transactions: [txn, ...prev.transactions],
        notifications: pushNotification(prev, {
          channel: 'Accounts Alert',
          recipient: bill.supplierName,
          title: `Supplier Payment ${bill.poNumber}`,
          message: `Paid ₹${payAmt.toLocaleString('en-IN')} via ${mode}. Status: ${newStatus}.`,
          module: 'Accounts',
        }),
      };
    });
    showToast(`Supplier bill ${id} payment posted to General Ledger.`);
  };

  const addAccountTransaction: SystemContextValue['addAccountTransaction'] = (input) => {
    setState((prev) => ({
      ...prev,
      transactions: [
        {
          ...input,
          id: nextSeqId('TXN-', prev.transactions.map((t) => t.id), 4),
        },
        ...prev.transactions,
      ],
    }));
    showToast(`${input.type} transaction recorded.`);
  };

  const shareInvoiceNotification: SystemContextValue['shareInvoiceNotification'] = (
    docId,
    channel,
    docType = 'invoice',
    recipientDetail
  ) => {
    setState((prev) => {
      const inv = docType === 'invoice' ? prev.invoices.find((i) => i.id === docId) : undefined;
      const est = docType === 'estimate' || !inv ? prev.estimates.find((e) => e.id === docId) : undefined;
      if (!inv && !est) return prev;

      const docLabel = inv ? `Invoice ${inv.id}` : `Estimate ${est!.id}`;
      const customerName = inv ? inv.customerName : est!.customerName;
      const total = inv ? inv.totalAmount : est!.totalAmount;
      const logChannel: NotificationLog['channel'] =
        channel === 'Text Copy' ? 'SMS' : channel;
      const targetDisplay = recipientDetail ? `${customerName} (${recipientDetail})` : customerName;

      return {
        ...prev,
        notifications: pushNotification(prev, {
          channel: logChannel,
          recipient: targetDisplay,
          title:
            channel === 'Text Copy'
              ? `${docLabel} Copied as Plain Text`
              : `${docLabel} Shared via ${channel}`,
          message: inv
            ? `Bill ₹${total.toLocaleString('en-IN')} (Balance ₹${inv.balanceAmount.toLocaleString('en-IN')}) sent via ${channel}.`
            : `Estimate ₹${total.toLocaleString('en-IN')} sent via ${channel}.`,
          module: 'Billing',
        }),
      };
    });
    showToast(
      channel === 'Text Copy'
        ? `Bill ${docId} copied as normal text.`
        : `Bill ${docId} prepared for ${channel}.`
    );
  };

  const submitComplaint: SystemContextValue['submitComplaint'] = (input) => {
    setState((prev) => {
      const cust = prev.customers.find((c) => c.id === input.customerId);
      const id = nextSeqId('CMP-2026-', prev.complaints.map((c) => c.id));
      const photos = input.photoUrls?.length
        ? input.photoUrls
        : input.photoUrl
          ? [input.photoUrl]
          : [];
      const newComp: Complaint = {
        id,
        customerId: input.customerId,
        customerName: cust?.name || 'Customer',
        mobile: cust?.mobile || '',
        serviceCategory: input.serviceCategory,
        relatedJobId: input.relatedJobId,
        projectOrSite: input.projectOrSite,
        description: input.description,
        photoUrl: photos[0],
        photoUrls: photos.length > 0 ? photos : undefined,
        complaintDate: new Date().toISOString().slice(0, 10),
        location: `${cust?.area || ''}, ${cust?.city || 'Chennai'}`,
        priority: input.priority,
        status: 'New Complaint',
      };
      return {
        ...prev,
        complaints: [newComp, ...prev.complaints],
        notifications: pushNotification(prev, {
          channel: 'Push FCM',
          recipient: 'Admin Desk',
          title: `New Customer Issue ${id}`,
          message: `${cust?.name || 'Customer'} raised ${input.priority} ${input.serviceCategory} issue${photos.length ? ` (${photos.length} photo attached)` : ''}.`,
          module: 'Complaints',
        }),
      };
    });
    showToast('Issue & photo attachment sent to Office Admin.');
  };

  const updateComplaint: SystemContextValue['updateComplaint'] = (
    id,
    status,
    assignedEmployeeId,
    resolutionRemarks
  ) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              assignedEmployeeId: assignedEmployeeId ?? c.assignedEmployeeId,
              resolutionRemarks: resolutionRemarks ?? c.resolutionRemarks,
            }
          : c
      ),
    }));
    showToast(`Complaint ${id} updated to ${status}.`);
  };

  return (
    <SystemContext.Provider
      value={{
        state,
        platformView,
        setPlatformView,
        webRole,
        setWebRole,
        webSession,
        registerSuperAdmin,
        loginWebUser,
        logoutWebUser,
        createWebDepartmentUser,
        updateWebDepartmentUser,
        loggedInPurchaseUserId,
        loginPurchaseOfficer,
        logoutPurchaseOfficer,
        activeEmployeeId,
        setActiveEmployeeId,
        loggedInEmployeeId,
        loginEmployee,
        logoutEmployee,
        addEmployee,
        updateEmployee,
        activeCustomerId,
        setActiveCustomerId,
        loggedInCustomerId,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        addCustomerAddress,
        updateCustomerProfile,
        toastMessage,
        showToast,
        demoResetCount,
        resetDemoData,
        appTheme,
        setAppTheme,
        addEnquiry,
        updateEnquiryStatus,
        convertEnquiryToBooking,
        createBooking,
        assignEmployeesToBooking,
        updateJobStatus,
        performGpsCheckIn,
        uploadWorkPhoto,
        submitCompletionReport,
        addCustomer,
        createProject,
        addProjectSite,
        updateSiteProgress,
        updateServiceCategory,
        addBranch,
        addProduct,
        adjustProductStock,
        addSupplier,
        toggleSupplierApproval,
        submitProductRequest,
        approveProductRequestToPurchase,
        rejectProductRequest,
        sendRfqToSuppliers,
        addOrUpdateSupplierQuote,
        createPurchaseOrder,
        markPurchaseDelivered,
        uploadLocalPurchaseBill,
        verifyLocalPurchaseBill,
        rejectLocalPurchaseBill,
        createEstimate,
        convertEstimateToInvoice,
        createGstInvoice,
        recordCustomerPayment,
        payReimbursement,
        verifySupplierBill,
        paySupplierBill,
        addAccountTransaction,
        shareInvoiceNotification,
        submitComplaint,
        updateComplaint,
      }}
    >
      {children}
    </SystemContext.Provider>
  );
};

export function useSystem() {
  const ctx = useContext(SystemContext);
  if (!ctx) throw new Error('useSystem must be used inside SystemProvider');
  return ctx;
}
