const textInput = document.getElementById('text-input');
const sizeSelect = document.getElementById('size-select');
const qrPreview = document.getElementById('qr-preview');
const exportPngBtn = document.getElementById('export-png');
const exportSvgBtn = document.getElementById('export-svg');
const exportPdfBtn = document.getElementById('export-pdf');

let qrCode = null;
let debounceTimer = null;

function getSize() {
    return parseInt(sizeSelect.value, 10);
}

function generateQR() {
    const text = textInput.value.trim();

    if (!text) {
        qrPreview.innerHTML = '<p class="placeholder-text">QR code will appear here</p>';
        setExportButtons(false);
        qrCode = null;
        return;
    }

    const size = getSize();
    qrPreview.innerHTML = '';

    qrCode = new QRCode(qrPreview, {
        text: text,
        width: size,
        height: size,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });

    setExportButtons(true);
}

function setExportButtons(enabled) {
    exportPngBtn.disabled = !enabled;
    exportSvgBtn.disabled = !enabled;
    exportPdfBtn.disabled = !enabled;
}

function debounceGenerate() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(generateQR, 300);
}

function downloadFile(filename, content, mimeType) {
    const link = document.createElement('a');
    link.download = filename;

    if (content instanceof Blob) {
        link.href = URL.createObjectURL(content);
    } else {
        link.href = 'data:' + mimeType + ';charset=utf-8,' + encodeURIComponent(content);
    }

    link.click();

    if (content instanceof Blob) {
        URL.revokeObjectURL(link.href);
    }
}

function exportPNG() {
    const canvas = qrPreview.querySelector('canvas');
    if (!canvas) return;

    canvas.toBlob(function(blob) {
        downloadFile('qrcode.png', blob, 'image/png');
    }, 'image/png');
}

function exportSVG() {
    const canvas = qrPreview.querySelector('canvas');
    if (!canvas) return;

    const size = canvas.width;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, size, size);
    const data = imageData.data;

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    svg += `<rect width="100%" height="100%" fill="#ffffff"/>`;

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            if (data[idx] === 0) {
                svg += `<rect x="${x}" y="${y}" width="1" height="1" fill="#000000"/>`;
            }
        }
    }

    svg += '</svg>';
    downloadFile('qrcode.svg', svg, 'image/svg+xml');
}

function exportPDF() {
    const canvas = qrPreview.querySelector('canvas');
    if (!canvas) return;

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    const imgData = canvas.toDataURL('image/png');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const qrSize = 80;
    const x = (pageWidth - qrSize) / 2;
    const y = (pageHeight - qrSize) / 2;

    pdf.addImage(imgData, 'PNG', x, y, qrSize, qrSize);
    pdf.save('qrcode.pdf');
}

textInput.addEventListener('input', debounceGenerate);
sizeSelect.addEventListener('change', generateQR);
exportPngBtn.addEventListener('click', exportPNG);
exportSvgBtn.addEventListener('click', exportSVG);
exportPdfBtn.addEventListener('click', exportPDF);
