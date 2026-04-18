/* global window */
// Mock data only. No API calls, no backend.

(function attachMockData() {
  const now = new Date();
  const iso = (d) => new Date(d).toISOString().slice(0, 10);
  const money = (n) => Number(n || 0);

  const buyers = [
    {
      id: "B-1001",
      name: "Al Noor Trading LLC",
      contact: { person: "Hassan Ibrahim", email: "hassan@alnoortrading.com", phone: "+971 50 112 0441", country: "UAE" },
      address: "Deira, Dubai, UAE",
      notes: "Prefers consolidated shipments. Requires invoice approval before dispatch.",
      transactions: [
        { id: "TX-9011", date: iso("2026-04-03"), type: "Invoice", ref: "INV-24018", amount: 18250, status: "Paid" },
        { id: "TX-9010", date: iso("2026-03-22"), type: "Invoice", ref: "INV-23997", amount: 9800, status: "Paid" },
        { id: "TX-9007", date: iso("2026-03-08"), type: "Invoice", ref: "INV-23961", amount: 14540, status: "Unpaid" },
      ],
    },
    {
      id: "B-1002",
      name: "Kano Export Partners",
      contact: { person: "Aisha Sadiq", email: "aisha@kanoexport.com", phone: "+234 803 445 2210", country: "Nigeria" },
      address: "Fagge, Kano, NG",
      notes: "Fast turnaround; frequent purchases. Needs packing list attached.",
      transactions: [
        { id: "TX-9013", date: iso("2026-04-10"), type: "Invoice", ref: "INV-24031", amount: 6120, status: "Unpaid" },
        { id: "TX-9009", date: iso("2026-03-18"), type: "Invoice", ref: "INV-23990", amount: 11720, status: "Paid" },
      ],
    },
    {
      id: "B-1003",
      name: "Harborline Supplies Co.",
      contact: { person: "M. Chen", email: "mchen@harborline.co", phone: "+1 415 555 0191", country: "USA" },
      address: "Oakland, CA, US",
      notes: "Typically bulk items; prefers sea freight. Quarterly billing review.",
      transactions: [
        { id: "TX-9014", date: iso("2026-04-14"), type: "Invoice", ref: "INV-24042", amount: 22110, status: "Unpaid" },
      ],
    },
    {
      id: "B-1004",
      name: "Nordic Commodity Group",
      contact: { person: "Elin Berg", email: "elin@nordiccommodities.se", phone: "+46 70 232 1180", country: "Sweden" },
      address: "Göteborg, SE",
      notes: "Strict documentation requirements. Always links invoice + buyer docs.",
      transactions: [
        { id: "TX-9008", date: iso("2026-03-12"), type: "Invoice", ref: "INV-23972", amount: 15430, status: "Paid" },
      ],
    },
  ];

  const workers = [
    {
      id: "W-3001",
      name: "Samuel Okoro",
      role: "Warehouse Supervisor",
      salaryMonthly: 650,
      status: "Active",
      paymentHistory: [
        { id: "PAY-7001", date: iso("2026-04-01"), period: "Apr 2026", amount: 650, method: "Bank Transfer" },
        { id: "PAY-6992", date: iso("2026-03-01"), period: "Mar 2026", amount: 650, method: "Bank Transfer" },
      ],
    },
    {
      id: "W-3002",
      name: "Fatima Abdi",
      role: "Documentation Clerk",
      salaryMonthly: 520,
      status: "Active",
      paymentHistory: [
        { id: "PAY-7002", date: iso("2026-04-01"), period: "Apr 2026", amount: 520, method: "Cash" },
        { id: "PAY-6993", date: iso("2026-03-01"), period: "Mar 2026", amount: 520, method: "Cash" },
      ],
    },
    {
      id: "W-3003",
      name: "Ibrahim Yusuf",
      role: "Driver",
      salaryMonthly: 480,
      status: "Active",
      paymentHistory: [
        { id: "PAY-7003", date: iso("2026-04-02"), period: "Apr 2026", amount: 480, method: "Cash" },
        { id: "PAY-6994", date: iso("2026-03-02"), period: "Mar 2026", amount: 480, method: "Cash" },
      ],
    },
  ];

  const inventory = [
    { id: "I-501", name: "HDPE Pellets (25kg)", quantity: 340, unit: "bags", price: 28.5 },
    { id: "I-502", name: "Copper Wire Rolls", quantity: 88, unit: "rolls", price: 115.0 },
    { id: "I-503", name: "Aluminum Sheets (2mm)", quantity: 210, unit: "sheets", price: 19.75 },
    { id: "I-504", name: "Packaging Cartons (Large)", quantity: 520, unit: "pcs", price: 1.45 },
  ];

  const invoices = [
    {
      id: "INV-24018",
      buyerId: "B-1001",
      date: iso("2026-04-03"),
      dueDate: iso("2026-04-15"),
      status: "Paid",
      items: [
        { sku: "I-501", name: "HDPE Pellets (25kg)", qty: 300, unitPrice: 28.5 },
        { sku: "I-504", name: "Packaging Cartons (Large)", qty: 300, unitPrice: 1.45 },
      ],
    },
    {
      id: "INV-24031",
      buyerId: "B-1002",
      date: iso("2026-04-10"),
      dueDate: iso("2026-04-24"),
      status: "Unpaid",
      items: [{ sku: "I-502", name: "Copper Wire Rolls", qty: 48, unitPrice: 115.0 }],
    },
    {
      id: "INV-24042",
      buyerId: "B-1003",
      date: iso("2026-04-14"),
      dueDate: iso("2026-04-28"),
      status: "Unpaid",
      items: [
        { sku: "I-503", name: "Aluminum Sheets (2mm)", qty: 180, unitPrice: 19.75 },
        { sku: "I-504", name: "Packaging Cartons (Large)", qty: 240, unitPrice: 1.45 },
      ],
    },
    {
      id: "INV-23961",
      buyerId: "B-1001",
      date: iso("2026-03-08"),
      dueDate: iso("2026-03-22"),
      status: "Unpaid",
      items: [{ sku: "I-501", name: "HDPE Pellets (25kg)", qty: 200, unitPrice: 28.5 }],
    },
  ];

  const documents = [
    { id: "DOC-1101", name: "Packing List — INV-24031.pdf", type: "Packing List", linkedTo: { kind: "invoice", id: "INV-24031" }, uploadedAt: iso("2026-04-11") },
    { id: "DOC-1102", name: "Commercial Invoice — INV-24018.pdf", type: "Invoice", linkedTo: { kind: "invoice", id: "INV-24018" }, uploadedAt: iso("2026-04-03") },
    { id: "DOC-1103", name: "Buyer KYC — Al Noor Trading.pdf", type: "Buyer", linkedTo: { kind: "buyer", id: "B-1001" }, uploadedAt: iso("2026-03-01") },
    { id: "DOC-1104", name: "Shipment Note — TX-9014.pdf", type: "Transaction", linkedTo: { kind: "transaction", id: "TX-9014" }, uploadedAt: iso("2026-04-15") },
  ];

  const activity = [
    { id: "ACT-1", at: iso(now), action: "Updated inventory counts after receiving supplier shipment", meta: "Inventory • Warehouse" },
    { id: "ACT-2", at: iso("2026-04-15"), action: "Uploaded packing list for INV-24031", meta: "Documents • Invoices" },
    { id: "ACT-3", at: iso("2026-04-14"), action: "Created invoice INV-24042 for Harborline Supplies Co.", meta: "Invoices • Sales" },
    { id: "ACT-4", at: iso("2026-04-10"), action: "Logged expense: Port handling & local transport", meta: "Payments • Expenses" },
    { id: "ACT-5", at: iso("2026-04-03"), action: "Marked invoice INV-24018 as paid", meta: "Payments • Invoices" },
  ];

  const expensesSeed = [
    { id: "EXP-5001", date: iso("2026-04-10"), category: "Port Handling", note: "Terminal handling charges", amount: 420 },
    { id: "EXP-5002", date: iso("2026-04-12"), category: "Fuel", note: "Local delivery & pickup", amount: 180 },
  ];

  const computeInvoiceTotal = (inv) =>
    inv.items.reduce((sum, it) => sum + money(it.qty) * money(it.unitPrice), 0);

  const mock = {
    buyers,
    workers,
    inventory,
    invoices,
    documents,
    activity,
    expensesSeed,
    computeInvoiceTotal,
  };

  window.MOCK = mock;
})();

