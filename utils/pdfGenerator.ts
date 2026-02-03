
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { EstimateData } from '../types';

export const generatePDF = async (data: EstimateData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Header & Branding
  doc.setFillColor(79, 70, 229); // Indigo-600
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setFontSize(24);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("ESTIMATE", 20, 28);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`# ${data.estimateNumber}`, pageWidth - 20, 22, { align: 'right' });
  doc.text(`Date: ${data.date}`, pageWidth - 20, 30, { align: 'right' });

  // Bill To
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("PREPARED FOR:", 20, 55);
  doc.setFont("helvetica", "normal");
  doc.text("Valued Client", 20, 62);
  doc.text("Smart Home Integration Project", 20, 68);

  // Table
  let finalY = 80;
  const tableBody: any[] = [];
  let itemCounter = 1;

  data.sections.forEach((section) => {
    tableBody.push([
      { content: section.title.toUpperCase(), colSpan: 5, styles: { fontStyle: 'bold', fillColor: [248, 250, 252], textColor: [79, 70, 229] } }
    ]);

    section.items.forEach((item) => {
      tableBody.push([
        itemCounter++,
        `${item.productName}\n${item.description}`,
        item.qty.toFixed(0),
        item.rate.toLocaleString(),
        (item.rate * item.qty).toLocaleString()
      ]);
    });
  });

  autoTable(doc, {
    startY: finalY,
    head: [['#', 'Component', 'Qty', 'Unit Rate', 'Amount']],
    body: tableBody,
    theme: 'plain',
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: {
      1: { cellWidth: 100 },
      2: { halign: 'center' },
      3: { halign: 'right' },
      4: { halign: 'right' }
    }
  });

  // Footer Totals
  // @ts-ignore
  finalY = doc.lastAutoTable.finalY + 15;
  const rightX = pageWidth - 20;

  doc.setFontSize(10);
  doc.text("Subtotal:", rightX - 40, finalY);
  doc.text(data.subTotal.toLocaleString(), rightX, finalY, { align: 'right' });
  
  finalY += 6;
  doc.text("VAT (5%):", rightX - 40, finalY);
  doc.text(data.taxTotal.toLocaleString(), rightX, finalY, { align: 'right' });

  finalY += 10;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(79, 70, 229);
  doc.text("GRAND TOTAL:", rightX - 40, finalY);
  doc.text(`${data.total.toLocaleString()} AED`, rightX, finalY, { align: 'right' });

  doc.save(`Estimate_${data.estimateNumber}.pdf`);
};
