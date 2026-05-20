/* -------------------------------------------------------------
 * VILLALBA IMPLANTES - SYSTEM CONTROLLER
 * Formulario Técnico de Endoprótesis de Rodilla
 * ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // 1. SELECTORS & STATE MANAGEMENT
    // ---------------------------------------------------------
    const form = document.getElementById('endoprosthesis-form');
    const steps = document.querySelectorAll('.form-step');
    const sidebarSteps = document.querySelectorAll('.step-item');
    const nextButtons = document.querySelectorAll('.next-step');
    const prevButtons = document.querySelectorAll('.prev-step');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const quickPrintBtn = document.getElementById('quick-print');
    
    let currentStepIndex = 0;
    
    // Default request date to today
    const requestDateInput = document.getElementById('request-date');
    if (requestDateInput && !requestDateInput.value) {
        const today = new Date().toISOString().split('T')[0];
        requestDateInput.value = today;
    }

    // Lucide Icons initialization
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // ---------------------------------------------------------
    // 2. THEME SWITCHER (LIGHT / DARK)
    // ---------------------------------------------------------
    const savedTheme = localStorage.getItem('theme') || 'light-theme';
    document.body.className = savedTheme;
    updateThemeToggleIcons();

    themeToggleBtn.addEventListener('click', () => {
        if (document.body.classList.contains('light-theme')) {
            document.body.className = 'dark-theme';
            localStorage.setItem('theme', 'dark-theme');
        } else {
            document.body.className = 'light-theme';
            localStorage.setItem('theme', 'light-theme');
        }
        updateThemeToggleIcons();
        // Update signature pads line color based on theme
        updateSignatureCanvasColors();
    });

    function updateThemeToggleIcons() {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    // ---------------------------------------------------------
    // 3. STEP WIZARD NAVIGATION & VALIDATION
    // ---------------------------------------------------------
    function showStep(index) {
        steps.forEach((step, idx) => {
            if (idx === index) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        sidebarSteps.forEach((sidebarStep, idx) => {
            sidebarStep.classList.remove('active');
            if (idx === index) {
                sidebarStep.classList.add('active');
            }
            if (idx < index) {
                sidebarStep.classList.add('completed');
            } else {
                sidebarStep.classList.remove('completed');
            }
        });

        currentStepIndex = index;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Validate a specific step's fields
    function validateStep(stepIndex) {
        const stepContainer = steps[stepIndex];
        const requiredElements = stepContainer.querySelectorAll('[required]');
        let isValid = true;

        requiredElements.forEach(element => {
            let elementValid = true;

            // Check if radio group
            if (element.type === 'radio') {
                const groupName = element.name;
                const checkedRadio = stepContainer.querySelector(`input[name="${groupName}"]:checked`);
                if (!checkedRadio) {
                    elementValid = false;
                }
            } else if (element.type === 'hidden') {
                // E.g. signature canvas base64 field (only validate if explicitly required)
                if (element.hasAttribute('required') && (!element.value || element.value.length < 50)) {
                    elementValid = false;
                }
            } else {
                // Text/number/date fields
                if (!element.value.trim() || !element.checkValidity()) {
                    elementValid = false;
                }
            }

            const formGroup = element.closest('.form-group') || element.closest('.card')?.querySelector('.form-group');
            if (!elementValid) {
                isValid = false;
                if (formGroup) {
                    formGroup.classList.add('has-error');
                    
                    // Clear error immediately on change
                    const clearError = () => {
                        formGroup.classList.remove('has-error');
                        element.removeEventListener('input', clearError);
                        element.removeEventListener('change', clearError);
                    };
                    element.addEventListener('input', clearError);
                    element.addEventListener('change', clearError);
                }
            } else {
                if (formGroup) {
                    formGroup.classList.remove('has-error');
                }
            }
        });

        return isValid;
    }

    // Navigation triggers
    nextButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (validateStep(currentStepIndex)) {
                showStep(currentStepIndex + 1);
            } else {
                // Focus on the first error in the step
                const firstError = steps[currentStepIndex].querySelector('.has-error');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    });

    prevButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            showStep(currentStepIndex - 1);
        });
    });

    // Sidebar clicking to jump steps if validated
    sidebarSteps.forEach((sidebarStep, idx) => {
        sidebarStep.addEventListener('click', () => {
            // Can jump backward freely
            if (idx < currentStepIndex) {
                showStep(idx);
            } 
            // Can jump forward only if previous step was valid
            else if (idx === currentStepIndex + 1) {
                if (validateStep(currentStepIndex)) {
                    showStep(idx);
                }
            }
        });
    });

    // Handle inline input toggling on selector cards
    const femoralD1Radios = document.querySelectorAll('input[name="femoral_d1"]');
    const femoralD1OtroInput = document.getElementById('femoral_d1_otro');
    
    femoralD1Radios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'Otro') {
                femoralD1OtroInput.disabled = false;
                femoralD1OtroInput.required = true;
                femoralD1OtroInput.focus();
            } else {
                femoralD1OtroInput.disabled = true;
                femoralD1OtroInput.required = false;
                femoralD1OtroInput.value = '';
                femoralD1OtroInput.closest('.form-group')?.classList.remove('has-error');
            }
            syncFemoralCoronalSVG();
        });
    });

    const tibialD2Radios = document.querySelectorAll('input[name="tibial_d2"]');
    const tibialD2OtroInput = document.getElementById('tibial_d2_otro');
    
    tibialD2Radios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'Otro') {
                tibialD2OtroInput.disabled = false;
                tibialD2OtroInput.required = true;
                tibialD2OtroInput.focus();
            } else {
                tibialD2OtroInput.disabled = true;
                tibialD2OtroInput.required = false;
                tibialD2OtroInput.value = '';
                tibialD2OtroInput.closest('.form-group')?.classList.remove('has-error');
            }
            syncTibialCoronalSVG();
        });
    });

    // ---------------------------------------------------------
    // 4. INTERACTIVE SVG SYNCHRONIZATION
    // ---------------------------------------------------------
    // Set up listeners for form inputs to sync with diagram vector geometries

    // --- FEMORAL AXIAL DIAGRAM ---
    const femoralDRadios = document.querySelectorAll('input[name="femoral_d"]');
    const svgDimD = document.querySelector('.dim-D');
    const svgTextD = svgDimD?.querySelector('.dim-text');
    const svgPartDOutline = document.querySelector('.part-d-outline');

    function syncFemoralAxialSVG() {
        const selectedD = document.querySelector('input[name="femoral_d"]:checked');
        if (selectedD) {
            const val = selectedD.value;
            // Activate highlight class
            svgDimD?.classList.add('highlighted');
            svgPartDOutline?.classList.add('glowing');
            if (svgTextD) svgTextD.textContent = `D = ${val} mm`;
        } else {
            svgDimD?.classList.remove('highlighted');
            svgPartDOutline?.classList.remove('glowing');
            if (svgTextD) svgTextD.textContent = 'D';
        }
        if (typeof updateFemoralViewsVisibility === 'function') {
            updateFemoralViewsVisibility();
        }
    }
    femoralDRadios.forEach(radio => radio.addEventListener('change', syncFemoralAxialSVG));

    // --- FEMORAL CORONAL DIAGRAM ---
    const svgDimD1 = document.querySelector('.dim-D1');
    const svgTextD1 = svgDimD1?.querySelector('.dim-text');
    const svgPartD1Mesh = document.querySelector('.part-d1-mesh');

    const femoralV1Input = document.getElementById('femoral_v1');
    const svgDimV1 = document.querySelector('.dim-V1');
    const svgTextV1 = svgDimV1?.querySelector('.dim-text');
    const svgPartV1Mesh = document.querySelector('.part-v1-mesh');

    const femoralARadios = document.querySelectorAll('input[name="femoral_a"]');
    const svgDimA = document.querySelector('.dim-A');
    const svgTextA = svgDimA?.querySelector('.dim-text');
    const svgPartAMesh = document.querySelector('.part-a-mesh');

    function syncFemoralCoronalSVG() {
        // 1. D1 Height
        const selectedD1 = document.querySelector('input[name="femoral_d1"]:checked');
        if (selectedD1) {
            let val = selectedD1.value;
            if (val === 'Otro') {
                val = femoralD1OtroInput.value ? `${femoralD1OtroInput.value} mm` : 'Otro';
            } else {
                val = `${val} mm`;
            }
            svgDimD1?.classList.add('highlighted');
            svgPartD1Mesh?.classList.add('glowing');
            if (svgTextD1) svgTextD1.textContent = `D1: ${val}`;
        } else {
            svgDimD1?.classList.remove('highlighted');
            svgPartD1Mesh?.classList.remove('glowing');
            if (svgTextD1) svgTextD1.textContent = 'D1: --';
        }

        // 2. V1 Stem Length
        const valV1 = femoralV1Input.value.trim();
        if (valV1) {
            svgDimV1?.classList.add('highlighted');
            svgPartV1Mesh?.classList.add('glowing');
            if (svgTextV1) svgTextV1.textContent = `V1: ${valV1} mm`;
        } else {
            svgDimV1?.classList.remove('highlighted');
            svgPartV1Mesh?.classList.remove('glowing');
            if (svgTextV1) svgTextV1.textContent = 'V1: --';
        }

        // 3. ØA Stem Diameter
        const selectedA = document.querySelector('input[name="femoral_a"]:checked');
        if (selectedA) {
            const val = selectedA.value.split(' ')[0]; // E.g. "12" from "12 mm"
            svgDimA?.classList.add('highlighted');
            svgPartAMesh?.classList.add('glowing');
            if (svgTextA) svgTextA.textContent = `ØA: ${val} mm`;
        } else {
            svgDimA?.classList.remove('highlighted');
            svgPartAMesh?.classList.remove('glowing');
            if (svgTextA) svgTextA.textContent = 'ØA: --';
        }
        if (typeof updateFemoralViewsVisibility === 'function') {
            updateFemoralViewsVisibility();
        }
    }

    femoralD1Radios.forEach(radio => radio.addEventListener('change', syncFemoralCoronalSVG));
    femoralD1OtroInput?.addEventListener('input', syncFemoralCoronalSVG);
    femoralV1Input?.addEventListener('input', syncFemoralCoronalSVG);
    femoralV1Input?.addEventListener('focus', () => {
        svgDimV1?.classList.add('highlighted');
        svgPartV1Mesh?.classList.add('glowing');
    });
    femoralARadios.forEach(radio => radio.addEventListener('change', syncFemoralCoronalSVG));

    // --- FEMORAL ACTIVE VIEW VISIBILITY CONTROL ---
    const femoralAxialContainer = document.querySelector('.femoral-axial-svg')?.closest('.svg-container');
    const femoralCoronalContainer = document.querySelector('.femoral-coronal-svg')?.closest('.svg-container');

    function updateFemoralViewsVisibility() {
        // Obsolete: We now keep both the Axial (Dimension D) and Coronal views visible simultaneously as requested.
    }

    // Attach listeners to update femoral view visibility dynamically on interaction
    const step2Container = steps[1];
    if (step2Container) {
        step2Container.addEventListener('focusin', updateFemoralViewsVisibility);
        step2Container.addEventListener('change', updateFemoralViewsVisibility);
        step2Container.addEventListener('input', updateFemoralViewsVisibility);
    }

    // --- TIBIAL CORONAL DIAGRAM ---
    const svgDimD2 = document.querySelector('.dim-D2');
    const svgTextD2 = svgDimD2?.querySelector('.dim-text');
    const svgPartD2Mesh = document.querySelector('.part-d2-mesh');

    const tibialV2Input = document.getElementById('tibial_v2');
    const svgDimV2 = document.querySelector('.dim-V2');
    const svgTextV2 = svgDimV2?.querySelector('.dim-text');
    const svgPartV2Mesh = document.querySelector('.part-v2-mesh');

    const tibialBRadios = document.querySelectorAll('input[name="tibial_b"]');
    const svgDimB = document.querySelector('.dim-B');
    const svgTextB = svgDimB?.querySelector('.dim-text');
    const svgPartBMesh = document.querySelector('.part-b-mesh');

    function syncTibialCoronalSVG() {
        // 1. D2 Height
        const selectedD2 = document.querySelector('input[name="tibial_d2"]:checked');
        if (selectedD2) {
            let val = selectedD2.value;
            if (val === 'Otro') {
                val = tibialD2OtroInput.value ? `${tibialD2OtroInput.value} mm` : 'Otro';
            } else {
                val = `${val} mm`;
            }
            svgDimD2?.classList.add('highlighted');
            svgPartD2Mesh?.classList.add('glowing');
            if (svgTextD2) svgTextD2.textContent = `D2: ${val}`;
        } else {
            svgDimD2?.classList.remove('highlighted');
            svgPartD2Mesh?.classList.remove('glowing');
            if (svgTextD2) svgTextD2.textContent = 'D2: --';
        }

        // 2. V2 Stem Length
        const valV2 = tibialV2Input.value.trim();
        if (valV2) {
            svgDimV2?.classList.add('highlighted');
            svgPartV2Mesh?.classList.add('glowing');
            if (svgTextV2) svgTextV2.textContent = `V2: ${valV2} mm`;
        } else {
            svgDimV2?.classList.remove('highlighted');
            svgPartV2Mesh?.classList.remove('glowing');
            if (svgTextV2) svgTextV2.textContent = 'V2: --';
        }

        // 3. ØB Stem Diameter
        const selectedB = document.querySelector('input[name="tibial_b"]:checked');
        if (selectedB) {
            const val = selectedB.value.split(' ')[0]; // E.g. "12"
            svgDimB?.classList.add('highlighted');
            svgPartBMesh?.classList.add('glowing');
            if (svgTextB) svgTextB.textContent = `ØB: ${val} mm`;
        } else {
            svgDimB?.classList.remove('highlighted');
            svgPartBMesh?.classList.remove('glowing');
            if (svgTextB) svgTextB.textContent = 'ØB: --';
        }
    }

    tibialD2Radios.forEach(radio => radio.addEventListener('change', syncTibialCoronalSVG));
    tibialD2OtroInput?.addEventListener('input', syncTibialCoronalSVG);
    tibialV2Input?.addEventListener('input', syncTibialCoronalSVG);
    tibialV2Input?.addEventListener('focus', () => {
        svgDimV2?.classList.add('highlighted');
        svgPartV2Mesh?.classList.add('glowing');
    });
    tibialBRadios.forEach(radio => radio.addEventListener('change', syncTibialCoronalSVG));

    // Card trigger utility to easily focus items on card container clicking
    document.querySelectorAll('.selector-card').forEach(card => {
        card.addEventListener('click', () => {
            const radioInput = card.querySelector('input[type="radio"]');
            if (radioInput) {
                radioInput.checked = true;
                // Dispatch change event manually
                const event = new Event('change', { bubbles: true });
                radioInput.dispatchEvent(event);
            }
        });
    });

    // ---------------------------------------------------------
    // 5. PREMIUM CANVAS SIGNATURE PADS
    // ---------------------------------------------------------
    class SignaturePad {
        constructor(canvasId, hiddenInputId, placeholderClass) {
            this.canvas = document.getElementById(canvasId);
            this.hiddenInput = document.getElementById(hiddenInputId);
            this.placeholder = this.canvas.parentElement.querySelector('.placeholderClass') || this.canvas.parentElement.querySelector('.sig-placeholder');
            this.ctx = this.canvas.getContext('2d');
            this.isDrawing = false;
            this.lastX = 0;
            this.lastY = 0;
            
            this.setupCanvas();
            this.addEventListeners();
        }

        setupCanvas() {
            // Resolve blurry issue on High-DPI screen displays
            const dpr = window.devicePixelRatio || 1;
            const rect = this.canvas.getBoundingClientRect();
            
            // Set drawing buffer sizes
            this.canvas.width = rect.width * dpr;
            this.canvas.height = rect.height * dpr;
            
            // Set view scales
            this.ctx.scale(dpr, dpr);
            
            // Styling strokes
            this.updateStrokeColor();
            this.ctx.lineWidth = 2.5;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            
            // Save state if already drawn before resize
            if (this.hiddenInput.value) {
                this.loadSignature(this.hiddenInput.value);
            }
        }

        updateStrokeColor() {
            // Drawing is always solid black or dark charcoal for PDF printing readability
            // On screen in dark-theme, we can draw in a bright blue or teal for tech visual feedback,
            // but Solid black is mandatory for the printed PDF. Let's make it standard deep navy/slate!
            const style = getComputedStyle(document.body);
            this.ctx.strokeStyle = '#1e293b'; // Standard clean dark slate
        }

        addEventListeners() {
            // Mouse
            this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e.clientX, e.clientY));
            this.canvas.addEventListener('mousemove', (e) => this.draw(e.clientX, e.clientY));
            this.canvas.addEventListener('mouseup', () => this.stopDrawing());
            this.canvas.addEventListener('mouseout', () => this.stopDrawing());

            // Touch support for tablets & mobiles
            this.canvas.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) {
                    const touch = e.touches[0];
                    this.startDrawing(touch.clientX, touch.clientY);
                    e.preventDefault(); // Prevents screen dragging/scrolling
                }
            }, { passive: false });

            this.canvas.addEventListener('touchmove', (e) => {
                if (e.touches.length === 1) {
                    const touch = e.touches[0];
                    this.draw(touch.clientX, touch.clientY);
                    e.preventDefault();
                }
            }, { passive: false });

            this.canvas.addEventListener('touchend', () => this.stopDrawing());
        }

        getCoordinates(clientX, clientY) {
            const rect = this.canvas.getBoundingClientRect();
            return {
                x: clientX - rect.left,
                y: clientY - rect.top
            };
        }

        startDrawing(clientX, clientY) {
            this.isDrawing = true;
            const coords = this.getCoordinates(clientX, clientY);
            this.lastX = coords.x;
            this.lastY = coords.y;
            
            // Mark as active signature space
            this.canvas.parentElement.classList.add('has-signature');
        }

        draw(clientX, clientY) {
            if (!this.isDrawing) return;
            const coords = this.getCoordinates(clientX, clientY);
            
            this.ctx.beginPath();
            this.ctx.moveTo(this.lastX, this.lastY);
            this.ctx.lineTo(coords.x, coords.y);
            this.ctx.stroke();
            
            this.lastX = coords.x;
            this.lastY = coords.y;
        }

        stopDrawing() {
            if (!this.isDrawing) return;
            this.isDrawing = false;
            this.saveSignature();
        }

        clear() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.hiddenInput.value = '';
            this.canvas.parentElement.classList.remove('has-signature');
            
            // Dispatch input and change events for validation triggers
            this.hiddenInput.dispatchEvent(new Event('input'));
            this.hiddenInput.dispatchEvent(new Event('change'));
        }

        saveSignature() {
            // Save as Base64 DataURL image
            const dataUrl = this.canvas.toDataURL('image/png');
            this.hiddenInput.value = dataUrl;
            
            // Dispatch validation triggers
            this.hiddenInput.dispatchEvent(new Event('input'));
            this.hiddenInput.dispatchEvent(new Event('change'));
            
            // Clear signature field error
            const formGroup = this.hiddenInput.closest('.card');
            if (formGroup) {
                formGroup.classList.remove('has-error');
            }
        }

        loadSignature(dataUrl) {
            const img = new Image();
            img.onload = () => {
                const rect = this.canvas.getBoundingClientRect();
                this.ctx.drawImage(img, 0, 0, rect.width, rect.height);
                this.canvas.parentElement.classList.add('has-signature');
            };
            img.src = dataUrl;
        }
    }

    // Instantiation of Signatures
    const sigConfecciona = new SignaturePad('sig-canvas-confecciona', 'signature-confecciona');
    const sigAprueba = new SignaturePad('sig-canvas-aprueba', 'signature-aprueba');

    // Signature resets
    document.getElementById('clear-sig-confecciona').addEventListener('click', () => sigConfecciona.clear());
    document.getElementById('clear-sig-aprueba').addEventListener('click', () => sigAprueba.clear());

    function updateSignatureCanvasColors() {
        sigConfecciona.updateStrokeColor();
        sigAprueba.updateStrokeColor();
    }

    // Handle browser responsive resizing for signature pads
    window.addEventListener('resize', () => {
        sigConfecciona.setupCanvas();
        sigAprueba.setupCanvas();
    });

    // ---------------------------------------------------------
    // 6. AUTO-SAVE & STATE PERSISTENCE (LOCAL STORAGE)
    // ---------------------------------------------------------
    const STORAGE_KEY = 'villalba_endoprosthesis_form_data';

    // Generates sequential automatic numbers: YYYYMMDD-XXXX (resets daily)
    function generateFormNumber() {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}${mm}${dd}`; // "20260520"
        
        let counter = parseInt(localStorage.getItem('villalba_form_counter')) || 1;
        let lastDate = localStorage.getItem('villalba_last_form_date');
        
        if (lastDate !== dateStr) {
            // New day resets the counter to 1
            counter = 1;
            localStorage.setItem('villalba_form_counter', counter);
            localStorage.setItem('villalba_last_form_date', dateStr);
        }
        
        const padded = String(counter).padStart(4, '0');
        return `${dateStr}-${padded}`;
    }

    function saveFormStateToStorage() {
        const formData = {};
        
        // Gather standard inputs
        const inputs = form.querySelectorAll('input[type="text"], input[type="number"], input[type="date"], textarea, select');
        inputs.forEach(input => {
            if (input.name && !input.name.includes('otro_val')) {
                formData[input.name] = input.value;
            }
        });

        // D1 / D2 Otro special cases
        if (!femoralD1OtroInput.disabled) {
            formData['femoral_d1_otro_val'] = femoralD1OtroInput.value;
        }
        if (!tibialD2OtroInput.disabled) {
            formData['tibial_d2_otro_val'] = tibialD2OtroInput.value;
        }

        // Gather checked radios
        const checkedRadios = form.querySelectorAll('input[type="radio"]:checked');
        checkedRadios.forEach(radio => {
            formData[radio.name] = radio.value;
        });

        // Signatures
        formData['signature_confecciona'] = document.getElementById('signature-confecciona').value;
        formData['signature_aprueba'] = document.getElementById('signature-aprueba').value;

        localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    }

    function loadFormStateFromStorage() {
        const formNumberInput = document.getElementById('form-number');
        if (formNumberInput) {
            formNumberInput.readOnly = true;
            // Add custom style indicator
            formNumberInput.style.backgroundColor = 'var(--bg-app)';
            formNumberInput.style.cursor = 'not-allowed';
            formNumberInput.title = 'Número generado automáticamente';
        }

        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            // No stored data, initialize with a fresh automatic form number
            if (formNumberInput) {
                formNumberInput.value = generateFormNumber();
                saveFormStateToStorage();
            }
            return;
        }

        try {
            const data = JSON.parse(stored);
            
            // Restore text, number, select and textarea inputs
            for (const [name, val] of Object.entries(data)) {
                if (name === 'signature_confecciona' || name === 'signature_aprueba') continue;

                const element = form.querySelector(`[name="${name}"]`);
                if (element) {
                    if (element.type === 'radio') {
                        // Find matching value radio
                        const radio = form.querySelector(`input[name="${name}"][value="${val}"]`);
                        if (radio) {
                            radio.checked = true;
                            // Trigger inline selectors for other/input disables
                            radio.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                    } else {
                        element.value = val;
                        element.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                }
            }

            // Restore special "Otro" inputs if saved
            if (data['femoral_d1_otro_val']) {
                femoralD1OtroInput.disabled = false;
                femoralD1OtroInput.value = data['femoral_d1_otro_val'];
                femoralD1OtroInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
            if (data['tibial_d2_otro_val']) {
                tibialD2OtroInput.disabled = false;
                tibialD2OtroInput.value = data['tibial_d2_otro_val'];
                tibialD2OtroInput.dispatchEvent(new Event('input', { bubbles: true }));
            }

            // Restore signatures
            if (data['signature_confecciona']) {
                document.getElementById('signature-confecciona').value = data['signature_confecciona'];
                sigConfecciona.loadSignature(data['signature_confecciona']);
            }
            if (data['signature_aprueba']) {
                document.getElementById('signature-aprueba').value = data['signature_aprueba'];
                sigAprueba.loadSignature(data['signature_aprueba']);
            }

            // If form number was not loaded from draft, generate a new one
            if (formNumberInput && !formNumberInput.value) {
                formNumberInput.value = generateFormNumber();
            }

            // Synchronize SVG diagrams
            syncFemoralAxialSVG();
            syncFemoralCoronalSVG();
            syncTibialCoronalSVG();

        } catch (e) {
            console.error('Error loading stored form data:', e);
        }
    }

    // Auto-save listeners on change
    form.addEventListener('input', saveFormStateToStorage);
    form.addEventListener('change', saveFormStateToStorage);

    // Initial load
    loadFormStateFromStorage();
    if (typeof updateFemoralViewsVisibility === 'function') {
        updateFemoralViewsVisibility();
    }

    // ---------------------------------------------------------
    // 7. A4 PRINT & PDF GENERATOR LOGIC
    // ---------------------------------------------------------
    function preparePrintDocument() {
        // Map all dynamic text values
        document.getElementById('print-form-number').textContent = document.getElementById('form-number').value || '__________';
        
        const rawDate = document.getElementById('request-date').value;
        let formattedDate = '____ / ____ / ______';
        if (rawDate) {
            const parts = rawDate.split('-');
            formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
        }
        document.getElementById('print-request-date').textContent = formattedDate;
        
        document.getElementById('p-service-name').textContent = document.getElementById('service-name').value || '-';
        document.getElementById('p-surgeon-name').textContent = document.getElementById('surgeon-name').value || '-';
        
        const rawSurgDate = document.getElementById('surgery-date').value;
        let formattedSurgDate = '-';
        if (rawSurgDate) {
            const parts = rawSurgDate.split('-');
            formattedSurgDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
        }
        document.getElementById('p-surgery-date').textContent = formattedSurgDate;
        
        document.getElementById('p-patient-name').textContent = document.getElementById('patient-name').value || '-';
        document.getElementById('p-patient-age').textContent = document.getElementById('patient-age').value ? `${document.getElementById('patient-age').value} años` : '-';
        document.getElementById('p-patient-sex').textContent = document.getElementById('patient-sex').value || '-';
        document.getElementById('p-patient-weight').textContent = document.getElementById('patient-weight').value ? `${document.getElementById('patient-weight').value} kg` : '-';
        
        document.getElementById('p-ref-form').textContent = `FORMULARIO N°: ${document.getElementById('form-number').value || '-'}`;
        
        // Specifications values Mapping
        const selectedFemOrientation = document.querySelector('input[name="femoral_orientation"]:checked');
        document.getElementById('p-fem-orientation').textContent = selectedFemOrientation ? selectedFemOrientation.value : '-';
        
        const selectedFemD = document.querySelector('input[name="femoral_d"]:checked');
        document.getElementById('p-fem-d').textContent = selectedFemD ? `${selectedFemD.value} mm` : '-';
        
        const selectedFemD1 = document.querySelector('input[name="femoral_d1"]:checked');
        let txtFemD1 = '-';
        if (selectedFemD1) {
            txtFemD1 = selectedFemD1.value === 'Otro' ? `${femoralD1OtroInput.value} mm` : `${selectedFemD1.value} mm`;
        }
        document.getElementById('p-fem-d1').textContent = txtFemD1;
        
        document.getElementById('p-fem-v1').textContent = femoralV1Input.value ? `${femoralV1Input.value} mm` : '-';
        
        const selectedFemA = document.querySelector('input[name="femoral_a"]:checked');
        document.getElementById('p-fem-a').textContent = selectedFemA ? selectedFemA.value : '-';
        
        // Tibial specifications mapping
        const selectedTibD2 = document.querySelector('input[name="tibial_d2"]:checked');
        let txtTibD2 = '-';
        if (selectedTibD2) {
            txtTibD2 = selectedTibD2.value === 'Otro' ? `${tibialD2OtroInput.value} mm` : `${selectedTibD2.value} mm`;
        }
        document.getElementById('p-tib-d2').textContent = txtTibD2;
        
        document.getElementById('p-tib-v2').textContent = tibialV2Input.value ? `${tibialV2Input.value} mm` : '-';
        
        const selectedTibB = document.querySelector('input[name="tibial_b"]:checked');
        document.getElementById('p-tib-b').textContent = selectedTibB ? selectedTibB.value : '-';
        
        // Observations & signature names
        const obsValue = document.getElementById('observations').value.trim();
        document.getElementById('p-observations').textContent = obsValue || 'Sin observaciones particulares.';
        
        document.getElementById('p-confecciona-name').textContent = document.getElementById('confecciona-name').value || '-';
        document.getElementById('p-aprueba-name').textContent = document.getElementById('aprueba-name').value || '-';
        
        // Clone and inject vectors
        const printSvgFemDest = document.getElementById('print-svg-fem-dest');
        const printSvgTibDest = document.getElementById('print-svg-tib-dest');
        
        printSvgFemDest.innerHTML = '';
        printSvgTibDest.innerHTML = '';
        
        const sourceFemAxialSvg = document.querySelector('.femoral-axial-svg');
        const sourceFemCoronalSvg = document.querySelector('.femoral-coronal-svg');
        const sourceTibCoronalSvg = document.querySelector('.tibial-coronal-svg');
        
        // Style print destination for femoral to lay them out side-by-side
        printSvgFemDest.style.display = 'flex';
        printSvgFemDest.style.justifyContent = 'center';
        printSvgFemDest.style.alignItems = 'center';
        printSvgFemDest.style.gap = '15px';
        printSvgFemDest.style.marginTop = '10px';
        
        const hasV1 = document.getElementById('femoral_v1')?.value.trim().length > 0;

        const showCoronalInPrint = !!(selectedFemD1 || hasV1 || selectedFemA);
        const showAxialInPrint = !!selectedFemD && !showCoronalInPrint;

        if (sourceFemCoronalSvg && showCoronalInPrint) {
            const clonedFemCoronal = sourceFemCoronalSvg.cloneNode(true);
            clonedFemCoronal.style.width = '110px';
            clonedFemCoronal.style.height = '120px';
            printSvgFemDest.appendChild(clonedFemCoronal);
        } else if (sourceFemAxialSvg && (showAxialInPrint || (!showCoronalInPrint && !selectedFemD))) {
            const clonedFemAxial = sourceFemAxialSvg.cloneNode(true);
            clonedFemAxial.style.width = '85px';
            clonedFemAxial.style.height = '85px';
            printSvgFemDest.appendChild(clonedFemAxial);
        }
        if (sourceTibCoronalSvg) {
            const clonedTib = sourceTibCoronalSvg.cloneNode(true);
            printSvgTibDest.appendChild(clonedTib);
        }
        
        // Inject signature base64 images
        const confeccionaSigImgDest = document.getElementById('p-sig-confecciona-img');
        const apruebaSigImgDest = document.getElementById('p-sig-aprueba-img');
        
        confeccionaSigImgDest.innerHTML = '';
        apruebaSigImgDest.innerHTML = '';
        
        const sigConfeccionaVal = document.getElementById('signature-confecciona').value;
        const sigApruebaVal = document.getElementById('signature-aprueba').value;
        
        if (sigConfeccionaVal) {
            const img = document.createElement('img');
            img.src = sigConfeccionaVal;
            img.className = 'print-sig-img';
            confeccionaSigImgDest.appendChild(img);
        } else {
            confeccionaSigImgDest.innerHTML = '<span style="font-size: 8px; color: #94a3b8; font-style: italic;">No firmó</span>';
        }
        
        if (sigApruebaVal) {
            const img = document.createElement('img');
            img.src = sigApruebaVal;
            img.className = 'print-sig-img';
            apruebaSigImgDest.appendChild(img);
        } else {
            apruebaSigImgDest.innerHTML = '<span style="font-size: 8px; color: #94a3b8; font-style: italic;">No firmó</span>';
        }
        
        // Set dynamic printing datetime stamp
        const now = new Date();
        const dateStr = now.toLocaleDateString();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        document.getElementById('p-print-timestamp').textContent = `Documento impreso el ${dateStr} a las ${timeStr} hs`;
    }

    function showToastNotification(nextNumber) {
        // Destroy existing toast if any
        const existingToast = document.querySelector('.toast-alert');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.className = 'toast-alert';
        toast.innerHTML = `
            <div class="toast-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
            </div>
            <div class="toast-content">
                <span class="toast-title">¡Formulario Impreso!</span>
                <span class="toast-msg">Número secuencial incrementado a <strong>${nextNumber}</strong> para el próximo paciente.</span>
            </div>
        `;
        document.body.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Auto-remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 6000);
    }

    function triggerDocumentPrint() {
        // Validate all pages
        let allValid = true;
        let firstFailedStep = -1;

        for (let i = 0; i < steps.length; i++) {
            if (!validateStep(i)) {
                allValid = false;
                if (firstFailedStep === -1) {
                    firstFailedStep = i;
                }
            }
        }

        if (!allValid) {
            showStep(firstFailedStep);
            const firstError = steps[firstFailedStep].querySelector('.has-error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            alert('Por favor complete todos los campos requeridos y firme el formulario antes de imprimir.');
            return;
        }

        // Prepare print values
        preparePrintDocument();
        
        // Launch browser native printing engine
        setTimeout(() => {
            window.print();

            // Increment form counter for the NEXT patient
            let counter = parseInt(localStorage.getItem('villalba_form_counter')) || 1;
            const today = new Date();
            const yyyy = today.getFullYear();
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const dd = String(today.getDate()).padStart(2, '0');
            const dateStr = `${yyyy}${mm}${dd}`;
            
            localStorage.setItem('villalba_form_counter', counter + 1);
            localStorage.setItem('villalba_last_form_date', dateStr);
            
            // Clean patient-specific and selections data
            document.getElementById('patient-name').value = '';
            document.getElementById('patient-age').value = '';
            document.getElementById('patient-sex').value = '';
            document.getElementById('patient-weight').value = '';
            document.getElementById('observations').value = '';
            
            // Deselect all technical radios
            const radiosToClear = form.querySelectorAll('input[type="radio"]');
            radiosToClear.forEach(radio => {
                radio.checked = false;
            });
            
            // Reset custom details
            if (femoralD1OtroInput) {
                femoralD1OtroInput.value = '';
                femoralD1OtroInput.disabled = true;
            }
            if (tibialD2OtroInput) {
                tibialD2OtroInput.value = '';
                tibialD2OtroInput.disabled = true;
            }
            if (femoralV1Input) {
                femoralV1Input.value = '';
            }
            if (tibialV2Input) {
                tibialV2Input.value = '';
            }
            
            // Clear drawn signatures
            sigConfecciona.clear();
            sigAprueba.clear();
            
            // Synchronize SVG visual representations (will clean them because options are cleared)
            syncFemoralAxialSVG();
            syncFemoralCoronalSVG();
            syncTibialCoronalSVG();
            
            // Generate NEW sequential number and set it
            const newFormNumber = generateFormNumber();
            const formNumberInput = document.getElementById('form-number');
            if (formNumberInput) {
                formNumberInput.value = newFormNumber;
            }
            
            // Save clean state (retaining surgeon & service details)
            saveFormStateToStorage();
            
            // Navigate back to Step 1 (Solicitante)
            showStep(0);
            
            // Show toast notification
            showToastNotification(newFormNumber);
            
        }, 100);
    }

    // Bind print buttons
    quickPrintBtn.addEventListener('click', triggerDocumentPrint);
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        triggerDocumentPrint();
    });
});
