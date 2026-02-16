'use client';

import { Registration } from './api';

// Export to CSV
export function exportToCSV(registrations: Registration[], filename: string) {
  if (!registrations.length) return;

  const headers = ['PRN', 'Name', 'Email', 'Department', 'Year', 'Status', 'Registered At'];
  const rows = registrations.map((r) => [
    r.prn,
    r.name,
    r.email,
    r.department,
    r.year,
    r.status,
    new Date(r.registered_at).toLocaleString(),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Export to Excel (XLSX format using HTML table)
export function exportToExcel(registrations: Registration[], filename: string) {
  if (!registrations.length) return;

  const headers = ['PRN', 'Name', 'Email', 'Department', 'Year', 'Status', 'Registered At'];
  const rows = registrations.map((r) => [
    r.prn,
    r.name,
    r.email,
    r.department,
    r.year,
    r.status,
    new Date(r.registered_at).toLocaleString(),
  ]);

  // Create HTML table for Excel
  let html = '<table border="1">';
  html += '<thead><tr>';
  headers.forEach((h) => {
    html += `<th style="background-color:#f0f0f0;font-weight:bold;">${h}</th>`;
  });
  html += '</tr></thead>';
  html += '<tbody>';
  rows.forEach((row) => {
    html += '<tr>';
    row.forEach((cell) => {
      html += `<td>${cell}</td>`;
    });
    html += '</tr>';
  });
  html += '</tbody></table>';

  const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `${filename}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Export to PDF (using print to PDF approach)
export function exportToPDF(registrations: Registration[], eventTitle: string, filename: string) {
  if (!registrations.length) return;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to export PDF');
    return;
  }

  const headers = ['PRN', 'Name', 'Email', 'Department', 'Year', 'Status', 'Registered At'];
  const rows = registrations.map((r) => [
    r.prn,
    r.name,
    r.email,
    r.department,
    r.year,
    r.status,
    new Date(r.registered_at).toLocaleString(),
  ]);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${eventTitle} - Registrations</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #333; margin-bottom: 10px; }
        .subtitle { color: #666; margin-bottom: 20px; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th { background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; text-align: left; font-weight: 600; color: #475569; }
        td { border: 1px solid #e2e8f0; padding: 10px; color: #334155; }
        tr:nth-child(even) { background-color: #f8fafc; }
        .status-badge { 
          display: inline-block; 
          padding: 4px 8px; 
          border-radius: 12px; 
          font-size: 12px; 
          font-weight: 500;
        }
        .status-approved { background-color: #dcfce7; color: #166534; }
        .status-registered { background-color: #dbeafe; color: #1e40af; }
        .status-waitlisted { background-color: #fef3c7; color: #92400e; }
        .status-rejected { background-color: #fee2e2; color: #991b1b; }
        .footer { margin-top: 30px; font-size: 12px; color: #94a3b8; text-align: center; }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <h1>${eventTitle} - Student Registrations</h1>
      <div class="subtitle">Generated on ${new Date().toLocaleString()} | Total: ${registrations.length} students</div>
      <table>
        <thead>
          <tr>
            ${headers.map((h) => `<th>${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
            <tr>
              ${row
                .map((cell, index) => {
                  if (index === 5) {
                    // Status column
                    const statusClass =
                      cell === 'APPROVED'
                        ? 'status-approved'
                        : cell === 'REGISTERED'
                        ? 'status-registered'
                        : cell === 'WAITLISTED'
                        ? 'status-waitlisted'
                        : 'status-rejected';
                    return `<td><span class="status-badge ${statusClass}">${cell}</span></td>`;
                  }
                  return `<td>${cell}</td>`;
                })
                .join('')}
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
      <div class="footer">
        Event Registration Management System - Campus Events
      </div>
      <div class="no-print" style="margin-top: 20px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
          Print / Save as PDF
        </button>
      </div>
      <script>
        // Auto-trigger print dialog after a short delay
        setTimeout(() => {
          window.print();
        }, 500);
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}

// Get unique departments from registrations
export function getUniqueDepartments(registrations: Registration[]): string[] {
  const departments = new Set(registrations.map((r) => r.department).filter(Boolean));
  return Array.from(departments).sort();
}

// Get unique years from registrations
export function getUniqueYears(registrations: Registration[]): string[] {
  const years = new Set(registrations.map((r) => r.year).filter(Boolean));
  return Array.from(years).sort();
}

// Filter registrations
export function filterRegistrations(
  registrations: Registration[],
  searchTerm: string,
  statusFilter: string,
  departmentFilter: string,
  yearFilter: string
): Registration[] {
  return registrations.filter((r) => {
    const matchesSearch =
      !searchTerm ||
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.prn.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const matchesDepartment = departmentFilter === 'ALL' || r.department === departmentFilter;
    const matchesYear = yearFilter === 'ALL' || r.year === yearFilter;

    return matchesSearch && matchesStatus && matchesDepartment && matchesYear;
  });
}

// Calculate statistics
export function calculateStats(registrations: Registration[]) {
  return {
    total: registrations.length,
    approved: registrations.filter((r) => r.status === 'APPROVED').length,
    registered: registrations.filter((r) => r.status === 'REGISTERED').length,
    waitlisted: registrations.filter((r) => r.status === 'WAITLISTED').length,
    rejected: registrations.filter((r) => r.status === 'REJECTED').length,
  };
}
