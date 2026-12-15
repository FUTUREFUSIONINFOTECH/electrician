export type PlatformView =
  | 'web_admin'
  | 'purchase_mobile'
  | 'employee_app'
  | 'customer_app';

export type WebRole = 'super_admin' | 'admin' | 'purchase' | 'accounts';

export type WebModuleId =
  | 'overview'
  | 'access_control'
  | 'admin_control'
  | 'enquiries_bookings'
  | 'customers_builders'
  | 'employees'
  | 'procurement_overview'
  | 'procurement_requests'
  | 'procurement_pos'
  | 'procurement_catalogue'
  | 'procurement_suppliers'
  | 'procurement_local_bills'
  | 'accounts';

export interface SuperAdminProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  companyName: string;
  registeredAt: string;
}

export interface WebDepartmentUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  username: string;
  password: string;
  role: Exclude<WebRole, 'super_admin'>;
  allowedModules: WebModuleId[];
  active: boolean;
  createdAt: string;
  createdBy: string;
}

export type WebSession =
  | {
      type: 'super_admin';
      id: string;
      name: string;
      email: string;
      phone: string;
    }
  | {
      type: 'staff';
      userId: string;
      role: Exclude<WebRole, 'super_admin'>;
      name: string;
      username: string;
      email: string;
    };

export type ServiceCategoryName = 'Electrical' | 'Lift' | 'Inverter' | 'Plumbing';

export type CustomerType =
  | 'Individual'
  | 'Builder'
  | 'Contractor'
  | 'Commercial'
  | 'Corporate'
  | 'Industrial'
  | 'Apartment Association';

export type EnquiryStatus =
  | 'New Enquiry'
  | 'Contacted'
  | 'Meeting Scheduled'
  | 'Quotation Sent'
  | 'Approved'
  | 'Service Booking Created'
  | 'Rejected'
  | 'Follow-up Required';

export type JobStatus =
  | 'New'
  | 'Assigned'
  | 'Accepted'
  | 'On the Way'
  | 'Checked In'
  | 'Work Started'
  | 'Work on Hold'
  | 'Work Completed'
  | 'Payment Pending'
  | 'Closed';

export type PurchaseRequestStatus =
  | 'Submitted'
  | 'Pending Admin Review'
  | 'Sent to Purchase Department'
  | 'Price Comparison'
  | 'Awaiting Approval'
  | 'Purchase Order Created'
  | 'Ordered'
  | 'Partially Delivered'
  | 'Delivered'
  | 'Rejected';

export type LocalPurchaseStatus =
  | 'Submitted'
  | 'Pending Accounts Review'
  | 'Verified'
  | 'Rejected'
  | 'Completed';

export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque' | 'Online Gateway';

export type ComplaintStatus =
  | 'New Complaint'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export interface Branch {
  id: string;
  name: string;
  city: string;
  district: string;
  manager: string;
  activeTechnicians: number;
}

export interface Employee {
  id: string;
  name: string;
  username: string;
  password: string;
  role: string;
  specialty: ServiceCategoryName;
  phone: string;
  branchCity: string;
  district: string;
  activeJobsCount: number;
  completedJobsCount: number;
  status: 'Available' | 'On Site' | 'In Transit';
}

export interface Customer {
  id: string;
  name: string;
  customerType: CustomerType;
  companyName?: string;
  gstin?: string;
  mobile: string;
  whatsapp: string;
  email: string;
  password?: string;
  doorStreet: string;
  area: string;
  city: string;
  district: string;
  pinCode: string;
  savedAddresses?: string[];
  paymentTerms?: string;
  creditPeriodDays?: number;
  accountManager?: string;
  registeredDate: string;
}

export interface ProjectSite {
  id: string;
  projectId: string;
  siteName: string;
  address: string;
  contactPerson: string;
  contactNumber: string;
  assignedEmployeeIds: string[];
  workProgress: number;
  serviceSummary: string;
  photoUrl?: string;
}

export interface Project {
  id: string;
  builderCustomerId: string;
  builderName: string;
  projectName: string;
  category:
    | 'Residential Apartment'
    | 'Commercial Building'
    | 'Office Building'
    | 'Individual House'
    | 'Industrial Building';
  description: string;
  address: string;
  city: string;
  district: string;
  startDate: string;
  expectedCompletion: string;
  projectManager: string;
  status: 'Active' | 'Near Completion' | 'On Hold' | 'Completed';
  photoUrl?: string;
  sites: ProjectSite[];
}

export interface ServiceCategoryConfig {
  id: string;
  name: ServiceCategoryName;
  subServices: string[];
  defaultCharge: number;
  unit: string;
  enabled: boolean;
}

export interface Enquiry {
  id: string;
  customerName: string;
  mobile: string;
  whatsapp: string;
  customerType: CustomerType;
  serviceCategory: ServiceCategoryName;
  projectOrSite?: string;
  description: string;
  address: string;
  city: string;
  source: 'Phone Call' | 'Mobile App' | 'WhatsApp' | 'Website' | 'Direct Visit' | 'Referral';
  enquiryDate: string;
  followUpDate: string;
  expectedServiceDate: string;
  assignedAdmin: string;
  status: EnquiryStatus;
  remarks: string;
}

export interface GpsCheckIn {
  date: string;
  time: string;
  coordinates: string;
  employeeId: string;
  employeeName: string;
}

export interface WorkPhoto {
  id: string;
  stage: 'Before' | 'During' | 'After' | 'Equipment';
  url: string;
  caption: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface ServiceBooking {
  id: string;
  customerId: string;
  customerName: string;
  customerType: CustomerType;
  builderName?: string;
  projectId?: string;
  siteId?: string;
  siteName?: string;
  contactNumber: string;
  serviceAddress: string;
  city: string;
  serviceCategory: ServiceCategoryName;
  workDescription: string;
  bookingDate: string;
  preferredDate: string;
  assignedEmployeeIds: string[];
  estimatedAmount: number;
  agreedAmount: number;
  advanceAmount: number;
  priority: 'Standard' | 'High' | 'Emergency';
  status: JobStatus;
  checkIn?: GpsCheckIn;
  workPhotos: WorkPhoto[];
  issuePhotoUrls?: string[];
  materialsUsed: { name: string; quantity: number; unit: string }[];
  completionRemarks?: string;
  completedAt?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category:
    | 'Electrical Materials'
    | 'Wires and Cables'
    | 'Switches and Sockets'
    | 'Lighting Products'
    | 'Lift Components'
    | 'Inverter Equipment'
    | 'Batteries'
    | 'Plumbing Materials';
  brand: string;
  modelNumber: string;
  specifications: string;
  unit: string;
  hsnCode: string;
  stockQty: number;
  reorderLevel: number;
  standardPrice: number;
  preferredSupplierId: string;
  imageUrl?: string;
  active: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  contactNumber: string;
  whatsapp: string;
  email: string;
  city: string;
  gstin: string;
  category: string;
  suppliedCategories: string[];
  paymentTerms: string;
  leadTimeDays: number;
  rating: number;
  approved: boolean;
}

export interface SupplierQuote {
  supplierId: string;
  supplierName: string;
  unitPrice: number;
  taxPercent: number;
  availability: 'In Stock' | '2 Days' | '5 Days';
  deliveryTime: string;
  warranty: string;
}

export interface ProductRequest {
  id: string;
  productId?: string;
  productImageUrl?: string;
  employeeId: string;
  employeeName: string;
  serviceJobId?: string;
  customerName: string;
  projectName?: string;
  siteName?: string;
  productName: string;
  category: string;
  brandModel: string;
  quantity: number;
  unit: string;
  urgency: 'Normal' | 'Urgent' | 'Critical';
  requiredDate: string;
  reason: string;
  status: PurchaseRequestStatus;
  rfqSentSupplierIds?: string[];
  quotes: SupplierQuote[];
  selectedSupplierId?: string;
  poNumber?: string;
  poDate?: string;
  deliveryLocation?: string;
  orderedQuantity?: number;
  receivedQuantity?: number;
  createdAt: string;
}

export interface PurchaseOrder {
  poNumber: string;
  requestId: string;
  supplierId: string;
  supplierName: string;
  supplierGstin: string;
  poDate: string;
  expectedDelivery: string;
  deliveryAddress: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  taxPercent: number;
  totalAmount: number;
  status: 'Issued' | 'Dispatched' | 'Delivered';
}

export interface LocalPurchaseEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  purchaseDate: string;
  billPhotoUrl: string;
  shopName?: string;
  billNumber?: string;
  amount?: number;
  taxAmount?: number;
  productDetails?: string;
  quantity?: string;
  serviceJobId?: string;
  projectName?: string;
  remarks?: string;
  paidPersonally: boolean;
  status: LocalPurchaseStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  accountsRemarks?: string;
  duplicateWarning?: boolean;
}

export interface QuotationEstimate {
  id: string;
  customerId: string;
  customerName: string;
  projectOrSite?: string;
  description: string;
  labourCharges: number;
  materialCharges: number;
  additionalCharges: number;
  discount: number;
  totalAmount: number;
  issueDate: string;
  validityDate: string;
  status: 'Draft' | 'Sent' | 'Viewed' | 'Approved' | 'Rejected';
}

export interface GstInvoice {
  id: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  customerGstin?: string;
  projectId?: string;
  siteName?: string;
  serviceJobId?: string;
  invoiceDate: string;
  serviceDescription: string;
  hsnSac: string;
  taxableAmount: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
  amountReceived: number;
  balanceAmount: number;
  paymentTerms: string;
  status: 'Unpaid' | 'Partially Paid' | 'Paid' | 'Overdue';
}

export interface CustomerPayment {
  id: string;
  customerId: string;
  customerName: string;
  invoiceId: string;
  serviceJobId?: string;
  projectId?: string;
  paymentDate: string;
  mode: PaymentMode;
  reference: string;
  amountReceived: number;
  receivedBy: string;
  remarks?: string;
}

export interface SupplierBill {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  supplierBillNumber: string;
  billDate: string;
  productSummary: string;
  totalAmount: number;
  paidAmount: number;
  status: 'Pending Verification' | 'Verified' | 'Partially Paid' | 'Paid';
}

export interface EmployeeReimbursement {
  id: string;
  employeeId: string;
  employeeName: string;
  localPurchaseId: string;
  billReference: string;
  amountPaid: number;
  approvedAmount: number;
  requestDate: string;
  paidDate?: string;
  mode?: PaymentMode;
  status: 'Pending' | 'Verified' | 'Approved' | 'Paid' | 'Rejected';
}

export interface AccountTransaction {
  id: string;
  date: string;
  type: 'Income' | 'Expense';
  category: string;
  description: string;
  amount: number;
  mode: PaymentMode;
  reference: string;
  relatedParty?: string;
  enteredBy: string;
}

export interface Complaint {
  id: string;
  customerId: string;
  customerName: string;
  mobile: string;
  serviceCategory: ServiceCategoryName;
  relatedJobId?: string;
  projectOrSite?: string;
  description: string;
  photoUrl?: string;
  photoUrls?: string[];
  complaintDate: string;
  location: string;
  priority: 'Normal' | 'High' | 'Critical';
  assignedEmployeeId?: string;
  status: ComplaintStatus;
  resolutionRemarks?: string;
}

export interface NotificationLog {
  id: string;
  channel: 'WhatsApp' | 'SMS' | 'Email' | 'Push FCM' | 'Accounts Alert';
  recipient: string;
  title: string;
  message: string;
  timestamp: string;
  module: string;
}

export interface SystemState {
  superAdmin?: SuperAdminProfile;
  webUsers: WebDepartmentUser[];
  branches: Branch[];
  employees: Employee[];
  customers: Customer[];
  projects: Project[];
  serviceCategories: ServiceCategoryConfig[];
  enquiries: Enquiry[];
  bookings: ServiceBooking[];
  products: ProductItem[];
  suppliers: Supplier[];
  productRequests: ProductRequest[];
  purchaseOrders: PurchaseOrder[];
  localPurchases: LocalPurchaseEntry[];
  estimates: QuotationEstimate[];
  invoices: GstInvoice[];
  payments: CustomerPayment[];
  supplierBills: SupplierBill[];
  reimbursements: EmployeeReimbursement[];
  transactions: AccountTransaction[];
  complaints: Complaint[];
  notifications: NotificationLog[];
}
