import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AllocationItem, FinancialSummary, PricingConfig, SquadMember } from '../types';

export const generateFinancialReport = (
    squad: SquadMember[],
    allocationItems: AllocationItem[],
    config: PricingConfig,
    summary: FinancialSummary
) => {
    const doc = new jsPDF();

    const addHeader = (logoUrl?: string) => {
        if (logoUrl) {
            try {
                // We add the image if available. jsPDF handles some URLs but base64 is safer.
                // For simplicity and immediate effect, we'll try to add it.
                // If it fails (CORS or invalid), it won't crash the generation.
                doc.addImage(logoUrl, 'PNG', 14, 10, 40, 20, undefined, 'FAST');
                doc.setFontSize(22);
                doc.text('Relatório de Simulação de Custos', 60, 20);
                doc.setFontSize(10);
                doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 60, 28);
            } catch (e) {
                console.warn('Could not add logo to PDF:', e);
                doc.setFontSize(22);
                doc.text('Relatório de Simulação de Custos', 14, 20);
                doc.setFontSize(10);
                doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 14, 28);
            }
        } else {
            doc.setFontSize(22);
            doc.text('Relatório de Simulação de Custos', 14, 20);
            doc.setFontSize(10);
            doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 14, 28);
        }
    };

    addHeader(config.companyLogoUrl);

    let finalY = 40;

    // --- SEÇÃO 1: RESUMO FINANCEIRO ---
    doc.setFontSize(14);
    doc.text('Resumo Financeiro (Squad)', 14, finalY);
    finalY += 5;

    const summaryData = [
        ['Custo Bruto (Direto)', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.grossCost)],
        ['Overhead Adm. (' + config.adminOverhead + '%)', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.adminCost)],
        ['Custo Total', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.totalCost)],
        ['Impostos (' + config.taxRate + '%)', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.taxAmount)],
        ['Margem de Lucro', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.profitAmount)],
        ['PREÇO FINAL', new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.finalPrice)],
    ];

    autoTable(doc, {
        startY: finalY,
        head: [['Item', 'Valor']],
        body: summaryData,
        theme: 'striped',
        headStyles: { fillColor: [66, 66, 66] },
        columnStyles: {
            0: { fontStyle: 'bold' },
            1: { halign: 'right' }
        }
    });

    // @ts-ignore
    finalY = doc.lastAutoTable.finalY + 15;

    // --- SEÇÃO 2: DETALHAMENTO DA SQUAD ---
    doc.setFontSize(14);
    doc.text('Detalhamento da Squad', 14, finalY);
    finalY += 5;

    const squadData = squad.map(member => [
        member.role,
        member.seniority,
        member.allocation + '%',
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(member.baseRate * config.monthlyHours * (member.allocation / 100))
    ]);

    autoTable(doc, {
        startY: finalY,
        head: [['Cargo', 'Senioridade', 'Alocação', 'Custo Mensal']],
        body: squadData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
    });

    // @ts-ignore
    finalY = doc.lastAutoTable.finalY + 15;

    // --- SEÇÃO 3: ALOCAÇÃO AVULSA (se houver) ---
    if (allocationItems.length > 0) {
        doc.setFontSize(14);
        doc.text('Alocação de Recursos (Simulador)', 14, finalY);
        finalY += 5;

        const allocationData = allocationItems.map(item => [
            item.name,
            item.role,
            item.seniority,
            new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.monthlyCost),
            new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.monthlyPrice),
        ]);

        autoTable(doc, {
            startY: finalY,
            head: [['Nome', 'Cargo', 'Nível', 'Custo', 'Venda']],
            body: allocationData,
            theme: 'grid',
            headStyles: { fillColor: [142, 68, 173] },
        });
    }

    // Save the PDF
    doc.save('simulacao-custos.pdf');
};
