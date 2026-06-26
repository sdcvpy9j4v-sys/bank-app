import { Injectable } from '@angular/core';
import { Transaction } from '../models/bank.models';

@Injectable({ providedIn: 'root' })
export class PdfService {

  async exportTransaction(transaction: Transaction): Promise<void> {
    // Dynamic import to keep bundle size down
    const jsPDF = (await import('jspdf')).default;
    const autoTable = (await import('jspdf-autotable')).default;

    const doc = new jsPDF();

    // Header
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text('Transaction Summary', 20, 20);

    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 30);

    // Divider
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 35, 190, 35);

    // Transaction details
    const typeColor: Record<string, [number, number, number]> = {
      DEPOSIT: [34, 139, 34],
      DEBIT: [178, 34, 34],
      EXCHANGE_IN: [30, 100, 200],
      EXCHANGE_OUT: [150, 80, 20],
    };
    const [r, g, b] = typeColor[transaction.type] ?? [0, 0, 0];

    doc.setFontSize(14);
    doc.setTextColor(r, g, b);
    doc.text(transaction.type.replace('_', ' '), 20, 48);

    const rows = [
      ['Transaction ID', `#${transaction.id}`],
      ['Account', transaction.accountNumber],
      ['Date', new Date(transaction.createdAt).toLocaleString()],
      ['Amount', `${transaction.amount > 0 ? '+' : ''}${transaction.amount} ${transaction.currency}`],
      ['Balance After', `${transaction.balanceAfter} ${transaction.currency}`],
      ['Description', transaction.description || '—'],
    ];

    if (transaction.relatedTransactionId) {
      rows.push(['Related Transaction', `#${transaction.relatedTransactionId}`]);
    }

    autoTable(doc, {
      startY: 55,
      head: [['Field', 'Value']],
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [60, 80, 160], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 252] },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
      margin: { left: 20, right: 20 },
    });

    doc.save(`transaction-${transaction.id}.pdf`);
  }
}
