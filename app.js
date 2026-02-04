/* Assignment Cover Page Generator - Main JavaScript */

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Cache DOM elements
    const elements = {
        form: document.getElementById('coverForm'),
        assignmentNumber: document.getElementById('assignmentNumber'),
        courseTitle: document.getElementById('courseTitle'),
        courseCode: document.getElementById('courseCode'),
        section: document.getElementById('section'),
        studentsContainer: document.getElementById('studentsContainer'),
        addStudentBtn: document.getElementById('addStudentBtn'),
        instructorName: document.getElementById('instructorName'),
        designation: document.getElementById('designation'),
        universityName: document.getElementById('universityName'),
        logoUpload: document.getElementById('logoUpload'),
        uploadArea: document.getElementById('uploadArea'),
        logoPreviewContainer: document.getElementById('logoPreviewContainer'),
        logoPreviewThumb: document.getElementById('logoPreviewThumb'),
        removeLogo: document.getElementById('removeLogo'),
        themeColor: document.getElementById('themeColor'),
        themeColorText: document.getElementById('themeColorText'),
        downloadBtn: document.getElementById('downloadBtn'),
        resetBtn: document.getElementById('resetBtn'),
        loadingOverlay: document.getElementById('loadingOverlay'),
        coverPage: document.getElementById('coverPage')
    };

    // State
    let logoDataUrl = null;
    let studentCount = 1;

    // Initialize listeners
    setupFormListeners();
    setupLogoUpload();
    setupColorPicker();
    setupStudentManagement();
    setupActionButtons();
    updatePreview();

    function setupFormListeners() {
        const inputs = [
            elements.assignmentNumber,
            elements.courseTitle,
            elements.courseCode,
            elements.section,
            elements.instructorName,
            elements.designation,
            elements.universityName
        ];

        inputs.forEach(input => {
            if (input) {
                input.addEventListener('input', updatePreview);
            }
        });
    }

    function setupLogoUpload() {
        elements.logoUpload.addEventListener('change', handleLogoUpload);
        elements.removeLogo.addEventListener('click', removeLogo);

        // Drag and drop
        elements.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            elements.uploadArea.style.borderColor = 'var(--primary-color)';
        });

        elements.uploadArea.addEventListener('dragleave', () => {
            elements.uploadArea.style.borderColor = '';
        });

        elements.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            elements.uploadArea.style.borderColor = '';
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                processLogoFile(file);
            }
        });
    }

    function handleLogoUpload(e) {
        const file = e.target.files[0];
        if (file) {
            processLogoFile(file);
        }
    }

    function processLogoFile(file) {
        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            logoDataUrl = e.target.result;
            elements.logoPreviewThumb.src = logoDataUrl;
            elements.uploadArea.style.display = 'none';
            elements.logoPreviewContainer.style.display = 'inline-block';
            updatePreview();
        };
        reader.readAsDataURL(file);
    }

    function removeLogo() {
        logoDataUrl = null;
        elements.logoUpload.value = '';
        elements.logoPreviewContainer.style.display = 'none';
        elements.uploadArea.style.display = 'block';
        updatePreview();
    }

    function setupColorPicker() {
        elements.themeColor.addEventListener('input', (e) => {
            elements.themeColorText.value = e.target.value;
            updateThemeColor(e.target.value);
        });

        elements.themeColorText.addEventListener('input', (e) => {
            const color = e.target.value;
            if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
                elements.themeColor.value = color;
                updateThemeColor(color);
            }
        });

        document.querySelectorAll('.color-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const color = btn.dataset.color;
                elements.themeColor.value = color;
                elements.themeColorText.value = color;
                updateThemeColor(color);
            });
        });

        updateThemeColor(elements.themeColor.value);
    }

    function updateThemeColor(color) {
        elements.coverPage.style.setProperty('--theme-color', color);
        const rgb = hexToRgb(color);
        if (rgb) {
            elements.coverPage.style.setProperty('--theme-color-light', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15)`);
        }
    }

    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    function setupStudentManagement() {
        // Single student mode: just listen for inputs
        const nameInput = document.querySelector('.student-name');
        const idInput = document.querySelector('.student-id');
        
        if (nameInput) nameInput.addEventListener('input', updatePreview);
        if (idInput) idInput.addEventListener('input', updatePreview);
    }

    function setupActionButtons() {
        elements.downloadBtn.addEventListener('click', generatePDF);
        elements.resetBtn.addEventListener('click', resetForm);
    }

    function updatePreview() {
        // Assignment number
        document.getElementById('assignmentNumberDisplay').textContent = 
            elements.assignmentNumber.value || '01';

        // Course details
        document.getElementById('courseTitleDisplay').textContent = 
            elements.courseTitle.value || 'Course Title';
        document.getElementById('courseCodeDisplay').textContent = 
            elements.courseCode.value || 'Course Code';
        document.getElementById('sectionDisplay').textContent = 
            elements.section.value || 'Section';

        // University name
        updateUniversityName();

        // Logo
        updateLogoPreview();

        // Students
        updateStudentsPreview();

        // Instructor
        document.getElementById('instructorNameDisplay').textContent = 
            elements.instructorName.value || 'Instructor Name';
        document.getElementById('designationDisplay').textContent = 
            elements.designation.value || 'Designation';
    }

    function updateUniversityName() {
        const nameDisplay = document.getElementById('universityNameDisplay');
        const name = elements.universityName.value.trim();
        
        if (!name) {
            nameDisplay.innerHTML = '<span class="line1">UNIVERSITY</span><span class="line2">NAME</span>';
            return;
        }

        const words = name.split(/\s+/);
        if (words.length <= 2) {
            nameDisplay.innerHTML = `<span class="line1">${words.join(' ')}</span>`;
        } else if (words.length === 3) {
            nameDisplay.innerHTML = `
                <span class="line1">${words[0]}</span>
                <span class="line2">${words[1]}</span>
                <span class="line3">${words[2]}</span>
            `;
        } else {
            const mid = Math.ceil(words.length / 2);
            nameDisplay.innerHTML = `
                <span class="line1">${words.slice(0, mid).join(' ')}</span>
                <span class="line2">${words.slice(mid).join(' ')}</span>
            `;
        }
    }

    function updateLogoPreview() {
        const logoContainer = document.getElementById('universityLogo');
        const watermark = document.getElementById('watermark');
        
        if (logoDataUrl) {
            logoContainer.innerHTML = `<img src="${logoDataUrl}" alt="Logo">`;
            watermark.innerHTML = `<div class="watermark-logo"><img src="${logoDataUrl}" alt=""></div>`;
        } else {
            logoContainer.innerHTML = `
                <div class="logo-placeholder">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
                    </svg>
                </div>
            `;
            watermark.innerHTML = `
                <div class="watermark-logo">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
                    </svg>
                </div>
            `;
        }
    }

    function updateStudentsPreview() {
        const container = document.getElementById('submittedByContent');
        const nameInput = document.querySelector('.student-name');
        const idInput = document.querySelector('.student-id');
        
        const name = nameInput ? nameInput.value : '';
        const id = idInput ? idInput.value : '';
        
        // Default text if empty
        const DisplayName = name || 'Student Name';
        const DisplayId = id || 'Student ID';

        const html = `
            <div class="student-info">
                <div class="info-row">
                    <span class="info-label">Name</span>
                    <span class="info-separator">:</span>
                    <span class="info-value">${escapeHtml(DisplayName)}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">ID no</span>
                    <span class="info-separator">:</span>
                    <span class="info-value">${escapeHtml(DisplayId)}</span>
                </div>
            </div>
        `;
        container.innerHTML = html;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    async function generatePDF() {
        elements.loadingOverlay.classList.add('active');

        try {
            // Get the cover page element
            const coverPage = document.getElementById('coverPage');
            if (!coverPage) {
                throw new Error('Cover page element not found');
            }

            // Get the actual rendered size of the preview
            const previewWidth = coverPage.offsetWidth;
            const previewHeight = coverPage.offsetHeight;
            
            // A4 size in pixels at 96 DPI (browser default)
            const a4WidthPx = 794; // 210mm at 96dpi
            const a4HeightPx = 1123; // 297mm at 96dpi
            
            // Calculate scale to fit preview content to A4
            const scaleX = a4WidthPx / previewWidth;
            const scaleY = a4HeightPx / previewHeight;
            const scale = Math.min(scaleX, scaleY) * 0.9; // 90% to leave margins

            // Create a new window for printing
            const printWindow = window.open('', '_blank', 'width=794,height=1123');
            
            // Get all stylesheets
            const styles = Array.from(document.styleSheets)
                .map(sheet => {
                    try {
                        return Array.from(sheet.cssRules).map(rule => rule.cssText).join('\n');
                    } catch (e) {
                        return `@import url("${sheet.href}");`;
                    }
                })
                .join('\n');

            // Build the print document with scaling
            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Assignment Cover - ${elements.assignmentNumber.value || '01'}</title>
                    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
                    <link rel="stylesheet" href="preview.css">
                    <style>
                        ${styles}
                        
                        * { box-sizing: border-box; }
                        
                        body {
                            margin: 0;
                            padding: 0;
                            width: 210mm;
                            height: 297mm;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            background: white;
                        }
                        
                        .cover-page {
                            width: ${previewWidth}px !important;
                            height: ${previewHeight}px !important;
                            aspect-ratio: unset !important;
                            transform: scale(${scale}) !important;
                            transform-origin: center center !important;
                            box-shadow: none !important;
                        }
                        
                        @media print {
                            @page { 
                                size: A4; 
                                margin: 0; 
                            }
                            body {
                                width: 210mm;
                                height: 297mm;
                            }
                            .cover-page {
                                print-color-adjust: exact;
                                -webkit-print-color-adjust: exact;
                            }
                        }
                    </style>
                </head>
                <body>
                    ${coverPage.outerHTML}
                </body>
                </html>
            `);
            
            printWindow.document.close();
            
            // Wait for fonts and images to load
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Trigger print dialog (user can save as PDF)
            printWindow.print();
            
            // Close after a delay
            setTimeout(() => {
                printWindow.close();
            }, 1000);
            
        } catch (error) {
            console.error('PDF generation failed:', error);
            alert('Failed to generate PDF. Please try again.');
        } finally {
            elements.loadingOverlay.classList.remove('active');
        }
    }

    function resetForm() {
        if (confirm('Are you sure you want to reset the form?')) {
            elements.form.reset();
            elements.assignmentNumber.value = '01';
            elements.themeColor.value = '#E86C31';
            elements.themeColorText.value = '#E86C31';
            updateThemeColor('#E86C31');
            removeLogo();
            
            // Reset students
            const nameInput = document.querySelector('.student-name');
            const idInput = document.querySelector('.student-id');
            if (nameInput) nameInput.value = '';
            if (idInput) idInput.value = '';

            updatePreview();
            updatePreview();
        }
    }
}
