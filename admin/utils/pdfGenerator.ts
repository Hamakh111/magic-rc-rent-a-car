import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { AdminBooking } from '../types';
import { supabase } from '../../lib/supabase';

// Helper to format currency
const formatMoney = (amount: number) => `${amount.toLocaleString('fr-TN', { minimumFractionDigits: 2 })} TND`;

// Helper to format date
const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('fr-FR');
};

interface GeneratorOptions {
    booking: AdminBooking;
    action: 'save' | 'download' | 'preview'; // 'save' uploads to DB, 'download' saves to disk, 'preview' returns blob URL
}

export const generateBookingContract = async ({ booking, action }: GeneratorOptions): Promise<string | null> => {
    const doc = new jsPDF();

    // Ensure we have car details
    const carBrand = booking.car?.brand || '';
    const carModel = booking.car?.model || booking.car?.name || 'Unknown Car';
    const carName = `${carBrand} ${carModel}`.trim();
    const carCategory = booking.car?.category || 'Standard';

    const currentDate = new Date().toLocaleDateString('fr-FR');
    const contractRef = `CTR-${new Date().getFullYear()}-${booking.id.slice(0, 8).toUpperCase()}`;

    // Load logo
    try {
        const logoImg = await new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.src = '/logo1.png';
            img.onload = () => resolve(img);
            img.onerror = reject;
        });

        // Add logo (adjust dimensions as needed, e.g., aspect ratio)
        // Assuming logo is rectangular, approx 50x20 or similar ratio
        doc.addImage(logoImg, 'PNG', 15, 10, 60, 20, undefined, 'FAST');
    } catch (e) {
        // Fallback if logo fails
        doc.setTextColor(128, 0, 32);
        doc.setFontSize(24);
        doc.setFont("helvetica", "bold");
        doc.text("MAGIC RC RENT A CAR", 20, 25);
    }

    // -- HEADER INFO --
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60); // Dark Grey
    doc.text("Mon Plaisir, Tunis, Tunisia", 20, 35);
    doc.text("+216 25 555 394 | contact@magicrc.tn", 20, 40);

    doc.setFontSize(30);
    doc.setTextColor(128, 0, 32); // Burgundy
    doc.setCharSpace(2);
    doc.text("CONTRAT", 190, 28, { align: 'right' });
    doc.setCharSpace(0);

    // -- META INFO --
    let y = 55;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`Réf Contrat: ${contractRef}`, 190, y, { align: 'right' });
    y += 5;
    doc.text(`Date: ${currentDate}`, 190, y, { align: 'right' });

    // -- SECTION: LOCATAIRE & VÉHICULE (Side by Side) --
    y = 70;

    // Locataire Box
    doc.setFillColor(245, 245, 245);
    doc.rect(15, y, 85, 45, 'F');
    doc.setFontSize(11);
    doc.setTextColor(128, 0, 32);
    doc.setFont("helvetica", "bold");
    doc.text("LOCATAIRE", 20, y + 8);

    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text(booking.customer_name || 'N/A', 20, y + 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(booking.customer_phone || '-', 20, y + 26);
    doc.text(booking.customer_email || '-', 20, y + 32);
    doc.text("Permis: ______________", 20, y + 38); // Manual fill

    // Véhicule Box
    doc.setFillColor(245, 245, 245);
    doc.rect(110, y, 85, 45, 'F');
    doc.setFontSize(11);
    doc.setTextColor(128, 0, 32);
    doc.setFont("helvetica", "bold");
    doc.text("VÉHICULE", 115, y + 8);

    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text(carName, 115, y + 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Catégorie: ${carCategory}`, 115, y + 26);
    doc.text("Immatriculation: ___ TU ___", 115, y + 32);
    doc.text("Carburant: ____ / 8", 115, y + 38);

    y += 55;

    // -- SECTION: DÉTAILS LOCATION (Table) --
    // Using autoTable for clean layout
    const tableData = [
        ['Départ', formatDate(booking.start_date), '10:00', 'Agence Tunis'],
        ['Retour', formatDate(booking.end_date), '10:00', 'Agence Tunis']
    ];

    (doc as any).autoTable({
        startY: y,
        head: [['Type', 'Date', 'Heure', 'Lieu']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [128, 0, 32], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 3 },
        margin: { left: 15, right: 15 }
    });

    y = (doc as any).lastAutoTable.finalY + 15;

    // -- SECTION: TARIFICATION --
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text("DÉTAILS FINANCIERS", 15, y);
    y += 5;

    const priceData = [
        ['Location Véhicule', `${booking.car?.price_per_day || 0} TND / jour`, formatMoney(booking.total_price)],
        ['Caution (Empreinte CB)', 'Non encaissée', formatMoney(booking.car?.deposit_amount || 1000)],
        ['Options / Assurance', 'Incluse', '0.00 TND'],
    ];

    (doc as any).autoTable({
        startY: y,
        head: [['Désignation', 'Tarif Unitaire', 'Total']],
        body: priceData,
        theme: 'striped',
        headStyles: { fillColor: [60, 60, 60] },
        foot: [['', 'TOTAL À PAYER', formatMoney(booking.total_price)]],
        footStyles: { fillColor: [128, 0, 32], fontStyle: 'bold', fontSize: 11 },
        margin: { left: 15, right: 15 }
    });

    y = (doc as any).lastAutoTable.finalY + 15;

    // -- CONDITIONS (Compact) --
    doc.setFontSize(9);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text("CONDITIONS GÉNÉRALES (Extrait)", 15, y);
    y += 5;

    doc.setFontSize(7);
    doc.setTextColor(80);
    doc.setFont("helvetica", "normal");
    const terms = [
        "1. Le locataire certifie être titulaire d'un permis de conduire valide depuis plus de 2 ans.",
        "2. Le véhicule est assuré tous risques avec une franchise en cas d'accident responsable.",
        "3. Le locataire est seul responsable des infractions au code de la route commises pendant la location.",
        "4. Le carburant est à la charge du locataire. Le niveau au retour doit être identique au départ.",
        "5. En cas de panne ou d'accident, prévenir immédiatement l'agence au numéro indiqué ci-dessus.",
        "6. Tout retard de plus de 2 heures sera facturé une journée supplémentaire."
    ];

    terms.forEach(term => {
        const splitTerm = doc.splitTextToSize(term, 180);
        doc.text(splitTerm, 15, y);
        y += 4 * splitTerm.length; // Adjust spacing based on lines
    });

    y += 10;

    // -- SIGNATURES --
    // Ensure we don't go off page
    if (y > 240) {
        doc.addPage();
        y = 30;
    }

    // Boxes for signatures
    doc.setDrawColor(200);
    doc.setFillColor(250, 250, 250);

    // Client Signature
    doc.rect(15, y, 85, 40, 'FD');
    doc.setFontSize(9);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text("Signature du Client", 20, y + 8);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text("Lu et approuvé, bon pour accord", 20, y + 14);

    // Agency Signature
    doc.rect(110, y, 85, 40, 'FD');
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Pour MAGIC RC", 115, y + 8);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text("Cachet et signature", 115, y + 14);

    // -- FOOTER --
    const pageCount = (doc.internal as any).getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Page ${i}/${pageCount} • Généré le ${new Date().toLocaleString('fr-FR')} • ID: ${booking.id}`, 105, 290, { align: 'center' });
    }

    // -- ACTION HANDLING --
    if (action === 'download') {
        doc.save(`Contrat_${contractRef}.pdf`);
        return null; // Download triggered
    } else if (action === 'preview') {
        return doc.output('bloburl').toString();
    } else if (action === 'save') {
        // Upload to Supabase Storage
        try {
            const pdfBlob = doc.output('blob');
            const fileName = `contracts/${booking.id}.pdf`;

            const { error: uploadError } = await supabase.storage
                .from('contracts')
                .upload(fileName, pdfBlob, { upsert: true, contentType: 'application/pdf' });

            if (uploadError) throw uploadError;

            // Get public URL
            const { data } = supabase.storage.from('contracts').getPublicUrl(fileName);

            // Update booking record
            await supabase.from('bookings')
                .update({ contract_url: data.publicUrl })
                .eq('id', booking.id);

            return data.publicUrl;
        } catch (error) {
            console.error('Error saving contract:', error);
            throw error;
        }
    }

    return null;
};
