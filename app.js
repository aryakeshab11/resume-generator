const STORAGE_KEY = "resume_generator_state_v1";

function escapeHTML(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Default Sample Data (Keshab Acharya's optimized resume)
const sampleData = {
    name: "KESHAB ACHARYA",
    title: "IT Specialist & Data Scientist | Infrastructure, Security & Analytics",
    phone: "111-111-1111",
    email: "email@example.com",
    location: "City State Zip Code",
    linkedin: "linkedin.com/in/username",
    photo: "", // placeholder or uploaded file
    summary: "Dynamic, certified Information Technology and Data Science professional with extensive expertise spanning systems administration, network infrastructure, cybersecurity, and data analytics. Proven track record in project management, leadership, and asset protection across complex IT and financial services environments. Multi-lingual leader skilled in translating complex technical data into actionable business solutions.",
    certs: [
        "CompTIA A+ (IT Support & Hardware/OS Administration)",
        "CompTIA Network+ (Network Infrastructure & Configuration)",
        "CompTIA Security+ (Cybersecurity & Risk Management)",
        "Data Science Professional Certification",
        "Information Technology Certifications",
        "Financial Services Licensing & Mortgages",
        "Insurance Licensing"
    ],
    skills: [
        { category: "Data Science & Analytics", items: ["Python", "R", "SQL", "Machine Learning", "Data Visualization", "Statistical Analysis", "Predictive Modeling", "Pandas", "NumPy"] },
        { category: "Programming & Dev", items: ["Python", "SQL", "Bash/Shell Scripting", "JavaScript", "Git/Version Control", "Project Development"] },
        { category: "Networking & Infra", items: ["CompTIA Network+ Foundations", "TCP/IP", "Routing & Switching", "LAN/WAN", "Network Security", "Troubleshooting"] },
        { category: "Cybersecurity & IT", items: ["CompTIA Security+", "CompTIA A+ Hardware & OS", "Identity & Access Management", "Risk Assessment", "Asset Protection", "System Administration"] },
        { category: "Tools & Software", items: ["Microsoft Office 365 (Word, Excel, PowerPoint, Access)", "Advanced Excel (VBA, Pivot Tables, Formulas)", "MS Project"] },
        { category: "Leadership & Strategy", items: ["Project Management", "Cross-Functional Team Leadership", "Multi-Lingual Communication", "Stakeholder Relations", "Risk Mitigation"] }
    ],
    experience: [
        {
            role: "IT & Technical Operations Specialist / Project Manager",
            company: "Financial & IT Services",
            location: "Harrisburg, PA",
            dates: "Present",
            bullets: [
                "Lead project development and systems management for IT infrastructure, aligning technology solutions with organizational security policies.",
                "Maintain and troubleshoot network connectivity, endpoint systems, and workstation hardware in alignment with CompTIA A+ and Network+ standards.",
                "Execute data analysis and predictive modeling using Python, SQL, and Advanced Excel to optimize business intelligence and operational efficiency.",
                "Oversee asset protection, cybersecurity risk assessments, and compliance monitoring across IT and financial mortgage operations.",
                "Drive cross-functional project management and multi-lingual communication, translating technical requirements into strategic executive reporting."
            ]
        },
        {
            role: "Technical Analyst & Project Coordinator",
            company: "Financial Services & Operations",
            location: "Harrisburg, PA",
            dates: "Prior Role",
            bullets: [
                "Designed and managed project workflows using MS Project, Excel, and Word to track deliverables and risk metrics.",
                "Conducted data validation, asset security auditing, and financial risk assessment across mortgage and insurance portfolios."
            ]
        }
    ],
    eduTitle: "Information Technology & Data Science Programs / Professional Certifications",
    eduDetails: "Specialized Coursework: Data Science, Programming, Network Security, Project Management"
};

function loadInitialState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return { ...structuredClone(sampleData), ...JSON.parse(saved) };
        }
    } catch (e) {
        console.warn("Could not read saved resume from localStorage:", e);
    }
    return structuredClone(sampleData)
}
// UI State & Elements
const state = loadInitialState();

//const form = document.getElementById('resume-form');
const canvasWrapper = document.getElementById('canvas-wrapper');
const resumeDocument = document.getElementById('resume-document');
const zoomValue = document.getElementById('zoom-value');

// Real-Time Preview Renderer
function renderResume() {

    // Persist state on every update

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
        // Ignore quota errors (e.g., very large base 64 photo)
    }
    // 1. Header
    document.getElementById('resume-name').textContent = state.name || "YOUR NAME";
    document.getElementById('resume-title').textContent = state.title || "Your Professional Title";

    const linkedinClean = (state.linkedin || "").trim();
    const linkedinHref = linkedinClean.startsWith("http") ? linkedinClean : `https://${linkedinClean}`;

    const contactHTML = `
    ${state.phone ? `<span><i class="fa-solid fa-phone"></i> ${escapeHTML(state.phone)}</span>` : ''}
    ${state.email ? `<span><i class="fa-solid fa-envelope"></i> ${escapeHTML(state.email)}</span>` : ''}
    ${state.location ? `<span><i class="fa-solid fa-location-dot"></i> ${escapeHTML(state.location)}</span>` : ''}
    ${linkedinClean ? `<span><i class="fa-brands fa-linkedin"></i> <a href="${escapeHTML(linkedinHref)}" target="_blank" rel="noopener">${escapeHTML(linkedinClean)}</a></span>` : ''}
  `;
    document.getElementById('resume-contact').innerHTML = contactHTML;

    // Photo
    const avatarImg = document.getElementById('resume-avatar');
    const avatarPlaceholder = document.getElementById('avatar-placeholder');
    if (state.photo && state.photo.trim() !== "" && state.photo !== "#") {
        avatarImg.src = state.photo;
        avatarImg.style.display = 'block';
        avatarPlaceholder.style.display = 'none';
    } else {
        avatarImg.style.display = 'none';
        avatarPlaceholder.style.display = 'flex';
    }

    // 2. Summary
    document.getElementById('resume-summary').textContent = state.summary || "";

    // 3. Certifications
    document.getElementById('resume-certs').innerHTML = state.certs
        .map(c => `<div class="cert-item"><i class="fa-solid fa-circle-check"></i> ${escapeHTML(c)}</div>`)
        .join('');

    // 4. Skills
    document.getElementById('resume-skills').innerHTML = state.skills
        .map(cat => `
      <div class="skill-category-row">
        <div class="skill-cat-title">${escapeHTML(cat.category)}:</div>
        <div class="skill-tags">
          ${cat.items.map(item => `<span class="skill-badge">${escapeHTML(item)}</span>`).join('')}
        </div>
      </div>
    `).join('');

    // 5. Experience
    document.getElementById('resume-experience').innerHTML = state.experience
        .map(exp => `
      <div class="exp-item">
        <div class="exp-header">
          <span>${escapeHTML(exp.role)}</span>
          <span>${escapeHTML(exp.dates)}</span>
        </div>
        <div class="exp-meta">${escapeHTML(exp.company)} — ${escapeHTML(exp.location)}</div>
        <ul class="exp-bullets">
          ${exp.bullets.map(b => `<li class="exp-bullet">${escapeHTML(b)}</li>`).join('')}
        </ul>
      </div>
    `).join('');

    // 6. Education
    document.getElementById('resume-edu-title').textContent = state.eduTitle || "";
    document.getElementById('resume-edu-details').textContent = state.eduDetails || "";

    adjustScale();
}

function adjustScale() {
    const containerWidth = document.querySelector('.preview-panel').clientWidth - 40;
    const originalWidth = 794;
    let scale = Math.min(1, Math.max(0.3, containerWidth / originalWidth));

    canvasWrapper.style.transform = `scale(${scale})`;
    canvasWrapper.style.marginBottom = `${(scale - 1) * 1123}px`;
    zoomValue.textContent = `${Math.round(scale * 100)}%`;
}

// Separate populating inputs from binding listeners so "Load Sample" doesn't duplicate events
function populateFormFields() {
    document.getElementById('input-name').value = state.name;
    document.getElementById('input-title').value = state.title;
    document.getElementById('input-phone').value = state.phone;
    document.getElementById('input-email').value = state.email;
    document.getElementById('input-location').value = state.location;
    document.getElementById('input-linkedin').value = state.linkedin;
    document.getElementById('input-summary').value = state.summary;
    document.getElementById('input-certs').value = state.certs.join('\n');
    document.getElementById('input-edu-title').value = state.eduTitle;
    document.getElementById('input-edu-details').value = state.eduDetails;
}

function initFormBindings() {
    const bindInput = (id, prop) => {
        document.getElementById(id).addEventListener('input', (e) => {
            state[prop] = e.target.value;
            renderResume();
        });
    };

    bindInput('input-name', 'name');
    bindInput('input-title', 'title');
    bindInput('input-phone', 'phone');
    bindInput('input-email', 'email');
    bindInput('input-location', 'location');
    bindInput('input-linkedin', 'linkedin');
    bindInput('input-summary', 'summary');
    bindInput('input-edu-title', 'eduTitle');
    bindInput('input-edu-details', 'eduDetails');

    document.getElementById('input-certs').addEventListener('input', (e) => {
        state.certs = e.target.value.split('\n').filter(line => line.trim() !== '');
        renderResume();
    });

    document.getElementById('input-photo-upload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                state.photo = evt.target.result;
                renderResume();
            };
            reader.readAsDataURL(file);
        }
    });
    document.getElementById('input-photo-url').addEventListener('input', (e) => {
        state.photo = e.target.value;
        renderResume();
    });
}
// PDF Download
document.getElementById('btn-download-pdf').addEventListener('click', () => {
    const safeName = (state.name || "Resume").trim().replace(/\s+/g, '_');
    const opt = {
        margin: 0,
        filename: `${safeName}_Resume.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'pt', format: 'a4', orientation: 'portrait' }
    };

    canvasWrapper.style.transform = 'scale(1)';
    canvasWrapper.style.marginBottom = '0px';

    html2pdf().set(opt).from(resumeDocument).save().finally(() => {
        adjustScale();
    });
});

// Load sample button
document.getElementById('btn-load-sample').addEventListener('click', () => {
    Object.assign(state, structuredClone(sampleData));
    localStorage.removeItem(STORAGE_KEY);
    populateFormFields();
    renderResume();
});

window.addEventListener('resize', adjustScale);

// Initial Load
populateFormFields();
initFormBindings();
renderResume();