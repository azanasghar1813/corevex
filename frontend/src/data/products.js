export const productsData = {
  // ==========================================
  // BUSINESS SOFTWARE
  // ==========================================
  'pos-billing': {
    slug: 'pos-billing',
    category: 'Business Software',
    name: 'POS & Billing Software',
    status: 'Live',
    accent: 'magenta',
    description: 'Complete point-of-sale and billing system built for retail counters — barcode scanning, offline mode, and multi-branch support.',
    longDescription: 'CoreVex POS is designed for high-volume retail environments where speed and reliability are critical. It supports barcode scanners, receipt printers, and cash drawers out of the box. Best of all, it works perfectly offline, syncing your sales data to the cloud the moment your internet connection is restored.',
    features: ['Fast barcode & receipt printing', 'Works completely offline', 'Multi-branch cloud sync', 'End-of-day closing reports', 'User access controls (Cashier, Manager)', 'Hardware integration (Printers, Scanners)'],
    highlights: [
      { title: 'Offline First & Sync', desc: 'Works seamlessly without an active connection and syncs when online.' },
      { title: 'Role-Based Access', desc: 'Granular permissions for managers, cashiers, and system administrators.' },
      { title: 'Hardware Compatibility', desc: 'ESC/POS thermal printers, barcode scanners, and cash drawers.' }
    ],
    images: [
      '/assets/showcase/mobile-pos/POS.webp',
      '/assets/showcase/restaurant-pos/Dark theme/POS.webp',
      '/assets/showcase/mobile-pos/Dashboard.webp',
      '/assets/showcase/mobile-pos/Barcode SCAN.webp',
      '/assets/showcase/mobile-pos/Sales.webp'
    ],
    showcaseKey: 'mobile-pos',
    price: 'Pricing will be provided on demand'
  },
  'inventory-management': {
    slug: 'inventory-management',
    category: 'Business Software',
    name: 'Inventory Management',
    status: 'Live',
    accent: 'violet',
    description: 'Track stock levels, purchase orders, and sales across every warehouse or branch from a single dashboard.',
    longDescription: 'Eliminate stockouts and overstocking. Our Inventory Management platform gives you complete visibility across all your warehouses and branches in real-time. Automate purchase orders when stock runs low and track product movement effortlessly.',
    features: ['Real-time stock levels', 'Low-stock automated alerts', 'Multi-warehouse tracking', 'Supplier & PO management', 'Stock transfer logs', 'Barcode inventory scanning'],
    highlights: [
      { title: 'Multi-Warehouse Sync', desc: 'Real-time stock balance updates across central and regional hubs.' },
      { title: 'Automated Re-order Alerts', desc: 'Predictive notifications when inventory hits low stock threshold.' },
      { title: 'Batch & Barcode Audit', desc: 'High-speed SKU scanning with batch and expiration tracking.' }
    ],
    images: [
      '/assets/showcase/mobile-pos/Inventory.webp',
      '/assets/showcase/mobile-pos/Add Produts.webp',
      '/assets/showcase/mobile-pos/Supplier & Purchase.webp',
      '/assets/showcase/restaurant-pos/Dark theme/Products.webp'
    ],
    showcaseKey: 'mobile-pos',
    price: 'Pricing will be provided on demand'
  },
  'restaurant-pos': {
    slug: 'restaurant-pos',
    category: 'Business Software',
    name: 'Restaurant POS System',
    status: 'Live',
    accent: 'magenta',
    description: 'Built for speed. Manage tables, split bills, track ingredients, and send orders directly to the kitchen display.',
    longDescription: 'Running a restaurant requires speed and precision. Our Restaurant POS enables waiters to take orders digitally, sending them straight to the Kitchen Display System (KDS). Manage table layouts, split bills, and track raw ingredient consumption automatically.',
    features: ['Visual table management', 'Kitchen Display System (KDS)', 'Raw ingredient tracking', 'Bill splitting & tips', 'Waiter performance reports', 'Menu & combo management'],
    highlights: [
      { title: 'Kitchen Display (KDS) Direct', desc: 'Instant wireless order dispatch to chef monitors and kitchen printers.' },
      { title: 'Dynamic Table Layouts', desc: 'Interactive floor maps with live occupied/free status and bill splitting.' },
      { title: 'Ingredient-Level Recipe Costing', desc: 'Automated raw inventory deduction with every completed order.' }
    ],
    images: [
      '/assets/showcase/restaurant-pos/Dark theme/POS.webp',
      '/assets/showcase/restaurant-pos/Light Theme/POS.webp',
      '/assets/showcase/restaurant-pos/Dark theme/Dashboard.webp',
      '/assets/showcase/restaurant-pos/Light Theme/Dashboard.webp',
      '/assets/showcase/restaurant-pos/Dark theme/Order History.webp'
    ],
    showcaseKey: 'restaurant-pos',
    price: 'Pricing will be provided on demand'
  },
  'netcafe-pos': {
    slug: 'netcafe-pos',
    category: 'Business Software',
    name: 'Net Cafe & Gaming Lounge POS',
    status: 'Live',
    accent: 'cyan',
    description: 'Real-time 15-station gaming timer matrix, multi-service counter checkout, customer Udhaar khata, and cash registers for gaming & cyber cafes.',
    longDescription: 'Engineered specifically for gaming lounges, esports centers, and cyber cafes. Features an interactive 15-station live PC monitor with dynamic per-minute billing packages and guest tracking. Includes a dedicated multi-service POS for online applications, printing, and scanning, paired with a full customer Udhaar khata ledger and daily cash shift reconciliation.',
    features: ['15-station real-time gaming timer', 'Dynamic package & hourly billing', 'Unified services POS (Govt forms, apply, print)', 'Customer directory & Udhaar ledger', 'Daily shift cash register & expense logging', 'Daily & monthly revenue reporting'],
    highlights: [
      { title: '15-Station Live Gaming Grid', desc: 'Real-time countdown timers, package switching, and instant bill generation.' },
      { title: 'Unified Multi-Service POS', desc: 'Single-click checkout for print jobs, online job applications, Nadra, and utility bills.' },
      { title: 'Udhaar Khata & Cash Flow Ledger', desc: 'Track customer credit balances, daily cash drawer shifts, and categorized shop expenses.' }
    ],
    images: [
      '/assets/showcase/netcafe-pos/Dashboard.webp',
      '/assets/showcase/netcafe-pos/Gaming Management.webp',
      '/assets/showcase/netcafe-pos/Services POS.webp',
      '/assets/showcase/netcafe-pos/Customers.webp',
      '/assets/showcase/netcafe-pos/Accounts.webp',
      '/assets/showcase/netcafe-pos/Daily Reports.webp',
      '/assets/showcase/netcafe-pos/Monthly Reports.webp'
    ],
    showcaseKey: 'netcafe-pos',
    price: 'Pricing will be provided on demand'
  },
  'pharmacy-management': {
    slug: 'pharmacy-management',
    category: 'Business Software',
    name: 'Pharmacy Management',
    status: 'Beta',
    accent: 'violet',
    description: 'Track medicine expiry dates, manage batch numbers, and process quick checkouts during rush hours.',
    longDescription: 'Specifically engineered for pharmacies and medical stores, this system tracks every batch number and strictly monitors expiry dates. Prevent losses and ensure compliance while maintaining a lightning-fast checkout experience for patients.',
    features: ['Medicine expiry date alerts', 'Batch number tracking', 'Fast checkout mode', 'Alternative medicine search', 'Prescription attachments', 'Supplier ledger'],
    highlights: [
      { title: 'Batch & Expiry Guard', desc: 'Strict first-expiry-first-out (FEFO) dispensing controls.' },
      { title: 'Generic Salt Matching', desc: 'Instant alternative brand discovery during stock shortages.' },
      { title: 'Fast Counter Checkout', desc: 'Sub-second search and thermal receipt generation under rush.' }
    ],
    images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqh1ODeI1IN5BIdPsQ5xaNCWUkqtA5ZZkcM8moT_5jrA&s=10', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMdagxVJDl2wqc5EbgsDgZLKyyZi8aST3QTQstkRHZCA&s=10'],
    price: 'Pricing will be provided on demand'
  },
  'school-management': {
    slug: 'school-management',
    category: 'Business Software',
    name: 'School Management System',
    status: 'Live',
    accent: 'magenta',
    description: 'Manage fee collections, student attendance, timetables, and parent communications in one central portal.',
    longDescription: 'Bring your entire school online. Administrators can track fee defaults and balances, teachers can log daily attendance and marks, and parents can receive automated SMS alerts. Complete digital transformation for educational institutions.',
    features: ['Fee ledger & auto-receipts', 'Student attendance tracking', 'Parent portal & SMS alerts', 'Exam & result generation', 'Library management', 'Transport & route tracking'],
    highlights: [
      { title: 'Fee Ledger & SMS Dispatch', desc: 'Automated payment alerts and digital fee challan generation.' },
      { title: 'Biometric & Mobile Attendance', desc: 'Real-time daily reporting for teachers, staff, and students.' },
      { title: 'Examination & Gradebook Engine', desc: 'Customizable report cards and grading scales.' }
    ],
    images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlCaQgGWZbPIYz_dIiedHnn9tJi9ABRtiEMv7N6ZhZ8g&s=10', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQVXfvNAyJra_Xtq86D2o0o9Aq7KLZsn2-xWqXw4ljjw&s=10'],
    price: 'Pricing will be provided on demand'
  },
  'retail-store-management': {
    slug: 'retail-store-management',
    category: 'Business Software',
    name: 'Retail Store Management',
    status: 'Live',
    accent: 'violet',
    description: 'Complete retail management system for shops and stores — products, suppliers, customers, sales, purchases, expenses, inventory, and reports.',
    longDescription: 'A comprehensive suite designed for clothing stores, electronics shops, and supermarkets. Manage the entire lifecycle from supplier purchase to customer sale, while tracking daily expenses and generating profound profitability reports.',
    features: ['Supplier & vendor management', 'Granular inventory tracking', 'Comprehensive sales & purchase reports', 'Daily expense tracking', 'Customer loyalty programs', 'Profit margin analysis'],
    images: [
      '/assets/showcase/mobile-pos/POS.webp',
      '/assets/showcase/mobile-pos/Dashboard.webp',
      '/assets/showcase/mobile-pos/Phone IMEI.webp',
      '/assets/showcase/mobile-pos/IMEI Warranty check.webp',
      '/assets/showcase/mobile-pos/Barcode SCAN.webp',
      '/assets/showcase/mobile-pos/Inventory.webp'
    ],
    showcaseKey: 'mobile-pos',
    price: 'Pricing will be provided on demand'
  },
  'restaurant-management-suite': {
    slug: 'restaurant-management-suite',
    category: 'Business Software',
    name: 'Restaurant Management Suite',
    status: 'Live',
    accent: 'magenta',
    description: 'An expanded suite covering POS, tables, KDS, orders, ingredients, recipes, inventory, staff, expenses, and comprehensive reports.',
    longDescription: 'Take complete control of your restaurant empire. This expanded suite goes beyond basic POS to handle detailed recipe costing, staff attendance and payroll, daily operational expenses, and franchise-level reporting.',
    features: ['Detailed recipe costing', 'Staff attendance & payroll', 'Franchise & multi-location reporting', 'Advanced KDS routing', 'Vendor & ingredient purchasing', 'Waste & spoilage tracking'],
    images: ['https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },
  'salon-beauty-management': {
    slug: 'salon-beauty-management',
    category: 'Business Software',
    name: 'Salon & Beauty Management',
    status: 'Beta',
    accent: 'violet',
    description: 'Manage appointments, customers, staff, services, payments, and daily operations from one simple system.',
    longDescription: 'Modernize your salon or spa. Allow customers to book appointments, track staff commission per service, maintain detailed customer beauty profiles, and manage your inventory of beauty products for retail sale.',
    features: ['Visual appointment calendar', 'Staff commission calculation', 'Customer beauty profiles', 'Service & package management', 'SMS appointment reminders', 'Retail product sales'],
    images: ['https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1521590832167-7bfcfaa6362f?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },
  'gym-management': {
    slug: 'gym-management',
    category: 'Business Software',
    name: 'Gym Management System',
    status: 'Beta',
    accent: 'magenta',
    description: 'Manage memberships, payments, attendance, trainers, plans, and member records from one centralized platform.',
    longDescription: 'Keep your gym running smoothly. Automate membership renewals and expiry alerts. Track member attendance via biometric or card scans, assign personal trainers, and manage workout and diet plans in one place.',
    features: ['Automated expiry reminders', 'Biometric attendance integration', 'Personal trainer assignment', 'Diet & workout plan templates', 'Locker management', 'Supplement store POS'],
    images: ['https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },
  'clinic-management': {
    slug: 'clinic-management',
    category: 'Business Software',
    name: 'Clinic Management System',
    status: 'Coming Soon',
    accent: 'violet',
    description: 'Simplify clinic operations with patient records, appointments, billing, doctors, and daily management tools.',
    longDescription: 'A secure, HIPAA-compliant platform for modern clinics. Maintain detailed electronic medical records (EMR), schedule doctor appointments, generate digital prescriptions, and streamline insurance and patient billing.',
    features: ['Electronic Medical Records (EMR)', 'Doctor appointment scheduling', 'Digital prescriptions', 'Patient billing & invoicing', 'Lab test integrations', 'Role-based security'],
    images: ['https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },
  'auto-workshop-management': {
    slug: 'auto-workshop-management',
    category: 'Business Software',
    name: 'Auto Workshop Management',
    status: 'Beta',
    accent: 'magenta',
    description: 'Manage customers, vehicles, service jobs, parts, invoices, expenses, and workshop operations from one system.',
    longDescription: 'Turn your auto garage into a highly efficient workshop. Create detailed job cards, track vehicle service histories, manage spare parts inventory, and generate professional estimates and invoices for your clients.',
    features: ['Digital job cards & estimates', 'Vehicle service history logs', 'Spare parts inventory', 'Mechanic assignment & tracking', 'Automated service reminders', 'Insurance claim tracking'],
    images: ['https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },
  'hotel-management': {
    slug: 'hotel-management',
    category: 'Business Software',
    name: 'Hotel Management System',
    status: 'Coming Soon',
    accent: 'violet',
    description: 'Manage rooms, reservations, guests, payments, housekeeping, and hotel operations from one centralized platform.',
    longDescription: 'A comprehensive Property Management System (PMS) for modern hotels. Handle front-desk check-ins, coordinate housekeeping status in real-time, process room service billing, and manage online bookings effortlessly.',
    features: ['Interactive room matrix', 'Check-in & Check-out workflows', 'Housekeeping status tracking', 'Room service & POS integration', 'Guest history & preferences', 'Agent commission tracking'],
    images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1542314831-c6a420828733?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },
  'real-estate-management': {
    slug: 'real-estate-management',
    category: 'Business Software',
    name: 'Real Estate Management',
    status: 'Coming Soon',
    accent: 'magenta',
    description: 'Manage properties, listings, clients, agents, leads, visits, and transactions in one platform.',
    longDescription: 'Built for agencies and property developers. Track your entire portfolio of properties, manage lead pipelines from initial inquiry to final contract, and monitor agent performance and site visits from a central dashboard.',
    features: ['Property portfolio management', 'Agent & commission tracking', 'Lead pipeline management', 'Site visit scheduling', 'Contract & document storage', 'Installment & payment tracking'],
    images: ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },
  'hr-employee-management': {
    slug: 'hr-employee-management',
    category: 'Business Software',
    name: 'HR & Employee Management',
    status: 'Coming Soon',
    accent: 'violet',
    description: 'Centralize employee records, attendance, leave, payroll, and staff management workflows.',
    longDescription: 'Streamline your human resources department. Automatically generate payslips based on attendance, manage leave requests digitally, and maintain a secure repository of employee documents and contracts.',
    features: ['Automated payroll generation', 'Leave request workflows', 'Attendance & overtime tracking', 'Employee document vault', 'Performance & appraisal logs', 'Departmental hierarchies'],
    images: ['https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },
  'crm': {
    slug: 'crm',
    category: 'Business Software',
    name: 'CoreVex CRM & Enterprise Suite',
    status: 'Live',
    accent: 'blue',
    description: 'Privacy-first, 100% offline CRM system with local SQLite storage, 7-stage leads Kanban, deal forecasting, and GST/VAT tax invoicing.',
    longDescription: 'Supercharge your sales team with complete data independence. CoreVex CRM operates 100% offline with zero cloud tracking, storing your business data in an embedded high-speed SQLite database. Manage prospects across a 7-stage Kanban pipeline, forecast weighted revenue, track linked tasks with overdue alarms, catalogue products, and issue official GST/VAT invoices with one-click PDF generation.',
    features: ['100% Offline with embedded SQLite', '7-stage visual Kanban pipeline', 'Weighted probability deal forecasting', 'Client directory & deal history', 'Overdue task reminders & OS alerts', 'GST/VAT PDF tax invoices & quotations'],
    highlights: [
      { title: '100% Offline SQLite Privacy', desc: 'Zero cloud latency, zero external data leakage, and total client confidentiality.' },
      { title: 'Kanban Lead & Deal Pipeline', desc: 'Drag-and-drop opportunity cards with weighted probability revenue forecasting.' },
      { title: 'Integrated Invoicing & Quotations', desc: 'Turn won deals directly into GST/VAT compliant PDF tax invoices in seconds.' }
    ],
    images: [
      '/assets/showcase/corevex-crm/Dashboard.webp',
      '/assets/showcase/corevex-crm/Leads Pipeline.webp',
      '/assets/showcase/corevex-crm/Customer Directory.webp',
      '/assets/showcase/corevex-crm/Deals Pipeline.webp',
      '/assets/showcase/corevex-crm/Task Management.webp',
      '/assets/showcase/corevex-crm/Product Catalogue.webp',
      '/assets/showcase/corevex-crm/Tax Invoicing.webp',
      '/assets/showcase/corevex-crm/Analytics Reports.webp'
    ],
    showcaseKey: 'corevex-crm',
    price: 'Pricing will be provided on demand'
  },
  'invoice-expense-management': {
    slug: 'invoice-expense-management',
    category: 'Business Software',
    name: 'Invoice & Expense Management',
    status: 'Live / Beta',
    accent: 'violet',
    description: 'A streamlined tool for generating PDF invoices, sending quotations, and tracking daily business expenses.',
    longDescription: 'Ideal for freelancers and service-based businesses. Instantly generate professional PDF quotations and invoices, track pending payments, and keep a strict ledger of all your business expenses for easy tax reporting.',
    features: ['Professional PDF invoices', 'Quotation to Invoice conversion', 'Expense receipt attachments', 'Tax & discount calculations', 'Payment reminders', 'Profit & loss summaries'],
    images: ['https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=1200'],
    price: 'Pricing will be provided on demand'
  },

  // ==========================================
  // WEB SOLUTIONS
  // ==========================================
  'business-website': {
    slug: 'business-website',
    category: 'Web Solutions',
    name: 'Business & Corporate Website',
    status: 'Live',
    accent: 'magenta',
    description: 'A modern, professional website designed to establish your brand online, showcase your services, and turn visitors into customers.',
    longDescription: 'Your website is your digital storefront. We build lightning-fast, high-converting corporate websites tailored to your brand. Perfect for companies, agencies, startups, and software houses who want to leave a lasting impression.',
    features: ['Home, About, Services, Contact', 'Portfolio & Testimonials', 'Blog & Content Management', 'Admin Dashboard', 'SEO-Ready Architecture', 'Mobile-Responsive Design'],
    images: ['https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'restaurant-website': {
    slug: 'restaurant-website',
    category: 'Web Solutions',
    name: 'Restaurant & Food Ordering Website',
    status: 'Live',
    accent: 'violet',
    description: 'A complete restaurant website with digital menus, online ordering, deals, locations, and customer inquiries.',
    longDescription: 'Bring your restaurant online. Show off your delicious menu, allow customers to order directly for delivery or pickup, and manage deals and offers from a simple dashboard. Integrates perfectly with our POS system.',
    features: ['Interactive Digital Menu', 'Online Cart & Ordering', 'WhatsApp Ordering Integration', 'Deals & Offers Engine', 'Multiple Branch Support', 'Delivery Radius Checking'],
    images: [
      '/assets/showcase/food-website/Main.webp',
      '/assets/showcase/food-website/Menu.webp',
      '/assets/showcase/food-website/Admin Panel/Admin.webp',
      '/assets/showcase/food-website/Cart.webp',
      '/assets/showcase/food-website/Deals.webp',
      '/assets/showcase/food-website/Checkout.webp'
    ],
    showcaseKey: 'food-website',
    price: 'Custom Pricing'
  },
  'ecommerce-store': {
    slug: 'ecommerce-store',
    category: 'Web Solutions',
    name: 'E-Commerce Store',
    status: 'Live',
    accent: 'magenta',
    description: 'A complete online shopping platform built for businesses that want to sell products online.',
    longDescription: 'Start selling everywhere. A fully functional e-commerce platform equipped with a powerful product catalog, intelligent search filters, shopping cart, secure checkout, and a complete admin dashboard for order fulfillment.',
    features: ['Dynamic Product Catalog', 'Intelligent Search & Filters', 'Secure Shopping Cart & Checkout', 'Payment Gateway Integration', 'Customer Accounts & History', 'Coupons & Discount Codes'],
    images: ['https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'real-estate-website': {
    slug: 'real-estate-website',
    category: 'Web Solutions',
    name: 'Real Estate Website',
    status: 'Live',
    accent: 'violet',
    description: 'A property listing platform for real estate agencies, property dealers, and developers.',
    longDescription: 'Showcase your properties with stunning image galleries, advanced search filters, and location maps. Allow clients to submit inquiries for specific properties directly to your agents.',
    features: ['Advanced Property Search', 'Image Galleries & Floor Plans', 'Agent Profiles & Directories', 'Direct Inquiry Forms', 'Featured Listings', 'Map Integrations'],
    images: ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'school-website': {
    slug: 'school-website',
    category: 'Web Solutions',
    name: 'School / Academy Website',
    status: 'Live',
    accent: 'magenta',
    description: 'A modern education website for schools, academies, colleges, and educational institutes.',
    longDescription: 'Provide a digital hub for your educational institution. Showcase your programs, manage online admissions, publish announcements, and let students view their results. A perfect companion to our School Management System.',
    features: ['Online Admission Forms', 'Programs & Faculty Showcase', 'Announcements & Notice Board', 'Event Galleries', 'Student Result Checking', 'Contact & Inquiry Forms'],
    images: ['https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'portfolio-website': {
    slug: 'portfolio-website',
    category: 'Web Solutions',
    name: 'Portfolio & Personal Branding Website',
    status: 'Live',
    accent: 'violet',
    description: 'A premium personal portfolio designed for developers, designers, freelancers, professionals, and creators.',
    longDescription: 'Stand out from the crowd with a highly polished personal brand. Showcase your skills, past projects, work experience, and client testimonials. It serves as an interactive resume that works for you 24/7.',
    features: ['Interactive Resume / CV', 'Project Case Studies', 'Skills & Tech Stack Display', 'Client Testimonials', 'Integrated Blog', 'Social Media Links'],
    images: ['https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'digital-agency-website': {
    slug: 'digital-agency-website',
    category: 'Web Solutions',
    name: 'Digital Agency Website',
    status: 'Live',
    accent: 'magenta',
    description: 'A high-converting website for marketing agencies, development agencies, design studios, and creative businesses.',
    longDescription: 'Win more clients. An agency website optimized for conversions, featuring striking case studies, service breakdowns, team profiles, and lead generation forms to capture incoming business inquiries.',
    features: ['Conversion-optimized Lead Forms', 'In-depth Case Studies', 'Service Tier Breakdowns', 'Team Profiles', 'Client Logos & Testimonials', 'Pricing Tables'],
    images: ['https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'saas-landing-page': {
    slug: 'saas-landing-page',
    category: 'Web Solutions',
    name: 'SaaS Landing Page',
    status: 'Live',
    accent: 'violet',
    description: 'A conversion-focused landing page for SaaS products, startups, apps, and technology businesses.',
    longDescription: 'Launch your product with a bang. A meticulously designed, high-performance landing page that highlights your product features, showcases UI screenshots, clearly displays pricing tiers, and drives user signups.',
    features: ['High-impact Hero Section', 'Product UI Showcases', 'Pricing & Subscription Tiers', 'FAQ Accordions', 'Newsletter Capture', 'Analytics Ready'],
    images: ['https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'hotel-website': {
    slug: 'hotel-website',
    category: 'Web Solutions',
    name: 'Hotel Booking Website',
    status: 'Beta',
    accent: 'magenta',
    description: 'A complete hotel website for showcasing rooms, accepting reservations, and managing guests.',
    longDescription: 'Elevate your hospitality business. Display stunning galleries of your rooms and amenities, and allow guests to check availability and book directly through your website to avoid third-party platform fees.',
    features: ['Direct Room Booking', 'Availability Calendar', 'Room Amenities & Details', 'High-res Image Galleries', 'Location & Maps', 'Admin Reservation Dashboard'],
    images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1542314831-c6a420828733?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'clinic-website': {
    slug: 'clinic-website',
    category: 'Web Solutions',
    name: 'Clinic / Doctor Website',
    status: 'Beta',
    accent: 'violet',
    description: 'A professional healthcare website for doctors, clinics, and medical practices.',
    longDescription: 'Build trust with your patients before they even walk in. Showcase your medical services, introduce your doctors, and allow patients to request appointments online 24/7.',
    features: ['Online Appointment Requests', 'Doctor Profiles & Qualifications', 'Department & Services Details', 'Opening Hours & Location', 'Patient Testimonials', 'Health Blog'],
    images: ['https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'gym-website': {
    slug: 'gym-website',
    category: 'Web Solutions',
    name: 'Gym & Fitness Website',
    status: 'Beta',
    accent: 'magenta',
    description: 'A modern fitness website for gyms, trainers, fitness studios, and wellness businesses.',
    longDescription: 'Attract new members to your facility. Display your membership plans, introduce your expert trainers, and publish your weekly class schedules so members always know what is happening.',
    features: ['Membership Plan Display', 'Weekly Class Schedules', 'Trainer Profiles', 'Online Registration', 'Facility Galleries', 'Success Stories'],
    images: ['https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'salon-website': {
    slug: 'salon-website',
    category: 'Web Solutions',
    name: 'Salon & Beauty Website',
    status: 'Beta',
    accent: 'violet',
    description: 'A stylish booking website for salons, spas, barbers, and beauty businesses.',
    longDescription: 'Create a luxurious digital presence for your salon. Allow clients to browse your services and pricing, meet your stylists, and book their next appointment online.',
    features: ['Service Menu & Pricing', 'Online Appointment Booking', 'Stylist Profiles', 'Style Galleries', 'Special Offers & Deals', 'Location & Contact'],
    images: ['https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1521590832167-7bfcfaa6362f?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'law-firm-website': {
    slug: 'law-firm-website',
    category: 'Web Solutions',
    name: 'Law Firm Website',
    status: 'Coming Soon',
    accent: 'magenta',
    description: 'A professional corporate website for law firms and legal consultants.',
    longDescription: 'Establish authority and trust. A highly professional design tailored for law firms to highlight practice areas, showcase successful case studies, and capture consultation requests from potential clients.',
    features: ['Practice Area Breakdown', 'Attorney Profiles', 'Case Study Showcase', 'Consultation Request Forms', 'Legal Articles / Blog', 'Client Testimonials'],
    images: ['https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1589391886645-d51941baf7fb?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'construction-website': {
    slug: 'construction-website',
    category: 'Web Solutions',
    name: 'Construction Company Website',
    status: 'Coming Soon',
    accent: 'violet',
    description: 'A professional project showcase website for construction companies, contractors, and property developers.',
    longDescription: 'Showcase your capability. Display high-resolution galleries of your completed projects, list your specialized services, and provide a streamlined form for clients to request quotes for their next build.',
    features: ['Project Portfolios', 'Service Breakdowns', 'Quote Request Forms', 'Team Profiles', 'Safety & Certification Info', 'Client Testimonials'],
    images: ['https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1541888087425-ce81dfc46928?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'travel-website': {
    slug: 'travel-website',
    category: 'Web Solutions',
    name: 'Travel & Tourism Website',
    status: 'Coming Soon',
    accent: 'magenta',
    description: 'A travel platform for tour operators and travel agencies to showcase destinations, packages, and booking options.',
    longDescription: 'Inspire wanderlust. Publish stunning travel itineraries, package pricing, and destination guides. Allow customers to submit booking inquiries for their dream vacations.',
    features: ['Destination Guides', 'Tour Package Itineraries', 'Pricing & Inclusions', 'Booking Inquiry Forms', 'Customer Reviews', 'Travel Blog'],
    images: ['https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'event-website': {
    slug: 'event-website',
    category: 'Web Solutions',
    name: 'Event Management Website',
    status: 'Coming Soon',
    accent: 'violet',
    description: 'A modern event website for event planners, venues, conferences, and organizations.',
    longDescription: 'Manage your next big event digitally. Publish speaker line-ups, detailed day-by-day schedules, and allow attendees to register and purchase tickets online.',
    features: ['Event Schedules & Agendas', 'Speaker Profiles', 'Online Registration & Ticketing', 'Venue Maps', 'Sponsor Showcase', 'Post-Event Galleries'],
    images: ['https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },

  // ==========================================
  // CUSTOM PLATFORMS
  // ==========================================
  'job-portal': {
    slug: 'job-portal',
    category: 'Custom Platforms',
    name: 'Job Portal / Recruitment Website',
    status: 'Coming Soon',
    accent: 'magenta',
    description: 'A complete recruitment platform connecting employers with candidates.',
    longDescription: 'A dual-sided marketplace for recruitment. Employers can post jobs, manage applications, and review resumes. Candidates can create profiles, upload CVs, and apply for their dream jobs with powerful search filters.',
    features: ['Advanced Job Search & Filters', 'Candidate Profiles & Resumes', 'Employer Dashboards', 'Job Posting Workflows', 'Application Tracking', 'Admin Moderation'],
    images: ['https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'lms': {
    slug: 'lms',
    category: 'Custom Platforms',
    name: 'Learning Management System',
    status: 'Coming Soon',
    accent: 'violet',
    description: 'An online learning platform for academies, instructors, and educational businesses.',
    longDescription: 'Sell and deliver courses online. A comprehensive LMS where instructors can upload video lessons, create quizzes, track student progress, and issue digital certificates upon completion.',
    features: ['Course & Lesson Builder', 'Video Hosting Integration', 'Student Progress Tracking', 'Quizzes & Assessments', 'Digital Certificates', 'Secure Payments'],
    images: ['https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'booking-platform': {
    slug: 'booking-platform',
    category: 'Custom Platforms',
    name: 'Booking Platform',
    status: 'Coming Soon',
    accent: 'magenta',
    description: 'A powerful scheduling and booking engine for service businesses.',
    longDescription: 'Eliminate scheduling conflicts. A highly robust custom platform designed for complex booking scenarios—whether it\'s renting equipment, booking consultants, or reserving venues across multiple timezones.',
    features: ['Real-time Availability Engine', 'Multi-timezone Support', 'Payment Escrow / Deposits', 'Automated Reminders', 'Calendar Sync (Google/Outlook)', 'Vendor Dashboards'],
    images: ['https://images.unsplash.com/photo-1506784951206-33924f331908?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'marketplace': {
    slug: 'marketplace',
    category: 'Custom Platforms',
    name: 'Marketplace Platform',
    status: 'Coming Soon',
    accent: 'violet',
    description: 'A multi-vendor marketplace connecting buyers and sellers on a single platform.',
    longDescription: 'Launch your own Amazon or Fiverr. A complex multi-vendor ecosystem where independent sellers can create storefronts, list products or services, and get paid securely while you collect a commission on every transaction.',
    features: ['Multi-vendor Storefronts', 'Commission Management Engine', 'Secure Escrow Payments', 'Seller Analytics Dashboard', 'Unified Shopping Cart', 'Dispute Resolution Center'],
    images: ['https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },

  // ==========================================
  // MOBILE APPS
  // ==========================================
  'expense-tracker': {
    slug: 'expense-tracker',
    category: 'Mobile Apps',
    name: 'Expense Tracker',
    status: 'Live',
    accent: 'magenta',
    description: 'Track daily spending and manage monthly budgets effortlessly from your phone.',
    longDescription: 'Take control of your finances. This simple yet powerful mobile app allows you to log daily expenses on the go, set strict monthly budgets by category, and visualize your spending habits through beautiful charts.',
    features: ['Daily expense logging', 'Monthly budget limits', 'Category-wise breakdown', 'Spending charts & analytics', 'Data export to CSV/PDF', 'Cloud sync across devices'],
    images: ['https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'bill-reminder': {
    slug: 'bill-reminder',
    category: 'Mobile Apps',
    name: 'Bill Reminder',
    status: 'Live',
    accent: 'violet',
    description: 'Never miss a due date. Reminds you about electricity, internet, rent, and subscriptions.',
    longDescription: 'Avoid late fees forever. Simply enter your recurring bills (rent, electricity, internet, gym) and the app will send push notifications before they are due, keeping your financial obligations perfectly organized.',
    features: ['Recurring bill tracking', 'Push notification reminders', 'Payment history logs', 'Late fee calculator', 'Multiple currency support', 'Home screen widgets'],
    images: ['https://images.unsplash.com/photo-1579621970588-a35d0e7ab9b6?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'todo-list': {
    slug: 'todo-list',
    category: 'Mobile Apps',
    name: 'To-Do List',
    status: 'Live',
    accent: 'magenta',
    description: 'A beautiful, minimal app for daily tasks, lists, and reminders.',
    longDescription: 'Stay productive with a clutter-free interface. Create daily checklists, set priority flags, schedule reminders for specific times, and enjoy the satisfaction of swiping tasks away when completed.',
    features: ['Swipe-to-complete tasks', 'Priority flagging', 'Time-based reminders', 'Categorized lists', 'Daily progress tracking', 'Dark mode support'],
    images: ['https://images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'habit-tracker': {
    slug: 'habit-tracker',
    category: 'Mobile Apps',
    name: 'Habit Tracker',
    status: 'Live',
    accent: 'violet',
    description: 'Build good habits and track your streaks over time.',
    longDescription: 'Forming new habits is hard, but tracking them should be easy. Log your daily habits, visualize your streaks on a calendar grid, and get motivated to never break the chain.',
    features: ['Calendar streak visualization', 'Custom habit goals', 'Motivational quotes', 'Progress statistics', 'Daily reminders', 'Habit grouping'],
    images: ['https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1512314889357-e157c22f938d?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'water-reminder': {
    slug: 'water-reminder',
    category: 'Mobile Apps',
    name: 'Water Reminder',
    status: 'Live',
    accent: 'magenta',
    description: 'Stay hydrated with intelligent reminders to drink water throughout the day.',
    longDescription: 'Achieve your daily hydration goals. The app calculates your optimal water intake based on your weight and activity level, sending gentle reminders to drink water at perfectly timed intervals.',
    features: ['Smart interval reminders', 'Daily intake calculator', 'Visual hydration progress', 'Custom cup sizes', 'Drink history logs', 'Apple Health / Google Fit sync'],
    images: ['https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'pomodoro-timer': {
    slug: 'pomodoro-timer',
    category: 'Mobile Apps',
    name: 'Pomodoro Focus Timer',
    status: 'Live',
    accent: 'violet',
    description: 'A beautifully designed focus and break timer based on the Pomodoro technique.',
    longDescription: 'Boost your productivity and avoid burnout. Work in focused 25-minute sprints followed by short 5-minute breaks. The app keeps track of your sessions and helps you maintain deep concentration.',
    features: ['Customizable focus intervals', 'Short & long break modes', 'Background white noise', 'Session tracking statistics', 'Task association', 'Do-not-disturb mode'],
    images: ['https://images.unsplash.com/photo-1495364141860-b0d03eccd065?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1506784951206-33924f331908?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'notes-quick-notes': {
    slug: 'notes-quick-notes',
    category: 'Mobile Apps',
    name: 'Notes & Quick Notes',
    status: 'Live',
    accent: 'magenta',
    description: 'Lightning-fast app for taking notes, creating lists, and saving ideas.',
    longDescription: 'Capture inspiration the moment it strikes. A distraction-free notepad that opens instantly, allowing you to jot down quick notes, format them with markdown, and organize them into folders.',
    features: ['Instant open & write', 'Markdown formatting', 'Folder organization', 'Search across notes', 'Cloud backup', 'Pin to top'],
    images: ['https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1531346878377-a541e4ab0d4b?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'shopping-list': {
    slug: 'shopping-list',
    category: 'Mobile Apps',
    name: 'Shopping List',
    status: 'Live',
    accent: 'violet',
    description: 'Create, share, and manage grocery and shopping lists with family members.',
    longDescription: 'Never forget an item at the supermarket again. Create organized grocery lists, categorize items by aisle, and share the list with your family so anyone can check off items in real-time.',
    features: ['Real-time list sharing', 'Aisle categorization', 'Smart auto-complete', 'Price estimation', 'Pantry tracking', 'Voice input'],
    images: ['https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'medicine-reminder': {
    slug: 'medicine-reminder',
    category: 'Mobile Apps',
    name: 'Medicine Reminder',
    status: 'Live',
    accent: 'magenta',
    description: 'Track medication schedules and get reliable reminders to take your pills.',
    longDescription: 'Ensure you or your loved ones never miss a dose. Input your medication schedule, and the app will trigger persistent alarms at the exact right time. It also tracks your remaining pill inventory.',
    features: ['Persistent alarm reminders', 'Pill inventory tracking', 'Family member management', 'Missed dose logging', 'Refill alerts', 'Doctor appointment logs'],
    images: ['https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'subscription-tracker': {
    slug: 'subscription-tracker',
    category: 'Mobile Apps',
    name: 'Subscription Tracker',
    status: 'Live',
    accent: 'violet',
    description: 'Keep track of your Netflix, Spotify, software, and gym memberships.',
    longDescription: 'Stop paying for things you don\'t use. This app aggregates all your recurring digital and physical subscriptions, showing you exactly how much you spend per month and year, alerting you before auto-renewals.',
    features: ['Auto-renewal alerts', 'Monthly/Yearly cost breakdown', 'Over 500+ service templates', 'Cancellation reminders', 'Currency conversion', 'Spending insights'],
    images: ['https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'daily-journal': {
    slug: 'daily-journal',
    category: 'Mobile Apps',
    name: 'Daily Journal',
    status: 'Live',
    accent: 'magenta',
    description: 'A simple, private digital journal for your daily thoughts and memories.',
    longDescription: 'Document your life securely. A beautifully designed diary app where you can write daily entries, attach photos, and track your mood. Secured with biometric authentication to keep your thoughts completely private.',
    features: ['Biometric (Face/Fingerprint) lock', 'Mood tracking', 'Photo attachments', 'Daily writing prompts', 'Calendar view', 'PDF Exporting'],
    images: ['https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1531346878377-a541e4ab0d4b?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'event-countdown': {
    slug: 'event-countdown',
    category: 'Mobile Apps',
    name: 'Event Countdown',
    status: 'Live',
    accent: 'violet',
    description: 'Beautiful countdowns for birthdays, weddings, exams, and special events.',
    longDescription: 'Build anticipation for the moments that matter. Create stunning visual countdowns down to the exact second for upcoming vacations, anniversaries, or important deadlines.',
    features: ['Live second-by-second countdowns', 'Custom background photos', 'Home screen widgets', 'Recurring event support (Birthdays)', 'Notification alerts', 'Social sharing'],
    images: ['https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'fuel-mileage-tracker': {
    slug: 'fuel-mileage-tracker',
    category: 'Mobile Apps',
    name: 'Fuel & Mileage Tracker',
    status: 'Live',
    accent: 'magenta',
    description: 'Track fuel consumption, mileage, and overall vehicle expenses easily.',
    longDescription: 'Essential for drivers and fleet managers. Log your fuel fill-ups to automatically calculate your vehicle\'s true MPG/KPL. Keep a running tally of maintenance costs to see how much your car really costs to run.',
    features: ['Automatic MPG/KPL calculation', 'Multi-vehicle support', 'Fuel cost tracking', 'Trip mileage logging', 'Expense reports', 'Service history logs'],
    images: ['https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'maintenance-reminder': {
    slug: 'maintenance-reminder',
    category: 'Mobile Apps',
    name: 'Maintenance Reminder',
    status: 'Live',
    accent: 'violet',
    description: 'Keep track of oil changes, servicing, tire rotations, and inspections.',
    longDescription: 'Never neglect your vehicle again. Set up interval-based reminders based on mileage or time for oil changes, brake inspections, and registration renewals. The app keeps a complete health record of your car.',
    features: ['Mileage-based reminders', 'Time-based reminders', 'Service history vault', 'Part replacement logs', 'Cost tracking', 'Multi-vehicle garage'],
    images: ['https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1486262715619-6708146bc9a9?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'emi-calculator': {
    slug: 'emi-calculator',
    category: 'Mobile Apps',
    name: 'Loan / EMI Calculator',
    status: 'Live',
    accent: 'magenta',
    description: 'Quickly calculate monthly payments and generate full repayment schedules.',
    longDescription: 'Make informed financial decisions. Instantly calculate the EMI (Equated Monthly Installment) for home loans, car loans, or personal loans. View the complete amortization schedule to see exactly how much interest you will pay.',
    features: ['Instant EMI calculation', 'Full amortization schedules', 'Principal vs Interest breakdown', 'Loan comparison tool', 'Pre-payment calculators', 'PDF report export'],
    images: ['https://images.unsplash.com/photo-1554224154-22dec7ec8818?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'tip-calculator': {
    slug: 'tip-calculator',
    category: 'Mobile Apps',
    name: 'Tip Calculator',
    status: 'Live',
    accent: 'violet',
    description: 'A lightning-fast utility to split bills and calculate precise tips.',
    longDescription: 'Avoid awkward math at the dinner table. Enter the bill amount, select your desired tip percentage, and instantly split the total evenly among any number of people.',
    features: ['Fast tip percentage sliders', 'Even bill splitting', 'Round up/down totals', 'Tax exclusion options', 'Save favorite percentages', 'Dark mode'],
    images: ['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1580828369019-2238b6099b35?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'unit-converter': {
    slug: 'unit-converter',
    category: 'Mobile Apps',
    name: 'Unit Converter',
    status: 'Live',
    accent: 'magenta',
    description: 'Quickly convert weight, length, temperature, area, currency, and more.',
    longDescription: 'The ultimate daily utility app. Convert over 50 different metrics instantly. Whether you are baking, traveling, or studying, this clean interface gets you the exact conversion you need without the clutter.',
    features: ['50+ unit categories', 'Live currency exchange rates', 'Offline functionality', 'Quick swap button', 'Copy results to clipboard', 'Scientific notation support'],
    images: ['https://images.unsplash.com/photo-1583508915901-b5f84c1dcde1?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1620912189868-30799839ae66?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  },
  'qr-scanner': {
    slug: 'qr-scanner',
    category: 'Mobile Apps',
    name: 'QR Code Scanner & Generator',
    status: 'Live',
    accent: 'violet',
    description: 'Instantly scan any QR code or generate your own custom codes.',
    longDescription: 'A lightning-fast, ad-free QR utility. Scan Wi-Fi passwords, website links, or vCards instantly. You can also generate your own custom-colored QR codes for your business cards, menus, or websites and export them in high resolution.',
    features: ['Instant autofocus scanning', 'Custom QR code generation', 'Color & logo customization', 'Scan history log', 'Wi-Fi auto-connect', 'Flashlight support'],
    images: ['https://images.unsplash.com/photo-1595079676339-1534801ad6cb?auto=format&fit=crop&q=80&w=1200', 'https://images.unsplash.com/photo-1622667362947-f3089d8dbbf4?auto=format&fit=crop&q=80&w=1200'],
    price: 'Custom Pricing'
  }
};

// Helper array for easy mapping
export const productsList = Object.values(productsData);
