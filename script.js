const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const buildDonationReceipt = (donor) => {
  const date = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const rows = [
    ['Receipt Date', date],
    ['Donor Name', donor.name || 'N/A'],
    ['Flat Number', donor.flatNumber || 'N/A'],
    ['Purpose', donor.purpose || 'General Donation'],
    ['Amount', formatCurrency(donor.amount || 0)]
  ];

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>SD Colony Ganesh Utsav - Donation Receipt</title>
      <style>
        body {
          margin: 0;
          background: #f5f1eb;
          font-family: Arial, Helvetica, sans-serif;
          color: #1f1a17;
          padding: 28px;
        }
        .receipt {
          width: 540px;
          margin: 0 auto;
          background: #fffdfb;
          border: 3px solid #c86a37;
          border-radius: 16px;
          box-shadow: 0 12px 30px rgba(93, 52, 25, 0.12);
          padding: 22px 24px 18px;
          box-sizing: border-box;
        }
        .title {
          text-align: center;
          font-size: 24px;
          font-weight: 700;
          letter-spacing: 0.5px;
          margin: 0 0 10px;
          color: #1a140f;
        }
        .divider {
          border-top: 2px dashed #d89d6a;
          margin: 8px 0 16px;
        }
        .row {
          display: flex;
          justify-content: space-between;
          gap: 18px;
          padding: 7px 0;
          border-bottom: 1px solid #f0e6df;
          font-size: 15px;
        }
        .label {
          font-weight: 700;
          width: 170px;
        }
        .value {
          flex: 1;
          text-align: right;
          word-break: break-word;
        }
        .footer {
          margin-top: 18px;
          text-align: center;
          font-size: 14px;
          line-height: 1.6;
          color: #40342f;
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="title">SD Colony Ganesh Utsav - Donation Receipt</div>
        <div class="divider"></div>
        ${rows
          .map(
            ([label, value]) => `
              <div class="row">
                <div class="label">${label}:</div>
                <div class="value">${value}</div>
              </div>
            `
          )
          .join('')}
        <div class="footer">
          Thank you for supporting the festival and community celebrations.
        </div>
      </div>
    </body>
    </html>
  `;
};

const downloadDonationReceipt = (donor) => {
  const receiptHtml = buildDonationReceipt(donor);
  const blob = new Blob([receiptHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const fileName = `ganesh-receipt-${String(donor.name || 'donor').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const fetchData = async () => {
  const response = await fetch('/api/data');
  if (!response.ok) {
    throw new Error('Unable to load festival data');
  }
  return response.json();
};

const year = document.getElementById('year');
if (year) {
  year.textContent = new Date().getFullYear();
}

const page = document.body.dataset.page;

if (page === 'home') {
  const translations = {
    en: {
      eyebrow: 'SURYODAYA COLONY • GANESH UTSAV',
      welcomeLine: 'Welcome to',
      colonyName: 'Suryodaya Colony Ganesh Utsav.',
      tagline: 'Building Bonds, Creating Futures',
      heroMarkText: 'Ganesh Utsav',
      portalName: 'GaneshUstav',
      portalCaption: 'COMMITTEE PORTAL',
      signIn: 'Sign in',
      tabPublic: 'Public access',
      tabAdmin: 'Admin access',
      publicLabel: 'YOUR NAME',
      publicPlaceholder: 'Enter your name',
      adminEmailLabel: 'ADMIN EMAIL',
      adminEmailPlaceholder: 'admin@example.com',
      adminPasswordLabel: 'PASSWORD',
      adminPasswordPlaceholder: 'Enter admin password',
      continue: 'Continue',
      publicNote: 'Public access is read-only. Admin access manages event content.'
    },
    te: {
      eyebrow: 'సూర్యోదయం కాలనీ • గణేశ ఉత్సవం',
      welcomeLine: 'స్వాగతం',
      colonyName: 'సూర్యోదయం కాలనీ గణేశ ఉత్సవం.',
      tagline: 'బంధాలను నిర్మించడం, భవిష్యత్తును సృష్టించడం',
      heroMarkText: 'గణేష్ ఉత్సవం',
      portalName: 'గణేశ ఉత్సవం',
      portalCaption: 'కమిటీ పోర్టల్',
      signIn: 'సైన్ ఇన్',
      tabPublic: 'పబ్లిక్ యాక్సెస్',
      tabAdmin: 'అడ్మిన్ యాక్సెస్',
      publicLabel: 'మీ పేరు',
      publicPlaceholder: 'మీ పేరును నమోదు చేయండి',
      adminEmailLabel: 'అడ్మిన్ ఇమెయిల్',
      adminEmailPlaceholder: 'admin@example.com',
      adminPasswordLabel: 'పాస్వర్డ్',
      adminPasswordPlaceholder: 'అడ్మిన్ పాస్వర్డ్ నమోదు చేయండి',
      continue: 'కొనసాగించు',
      publicNote: 'పబ్లిక్ యాక్సెస్ రీడ్-ఓన్లీ. అడ్మిన్ యాక్సెస్ ఈవెంట్ కంటెంట్‌ను నిర్వహిస్తుంది.'
    }
  };

  const publicNameInput = document.getElementById('publicNameInput');
  const publicErrorMessage = document.getElementById('publicErrorMessage');
  const publicLoginBtn = document.getElementById('publicLoginBtn');
  const adminEmailInput = document.getElementById('adminEmailInput');
  const adminPasswordInput = document.getElementById('adminPasswordInput');
  const adminErrorMessage = document.getElementById('adminErrorMessage');
  const adminLoginBtn = document.getElementById('adminLoginBtn');
  const publicAccessPanel = document.getElementById('publicAccessPanel');
  const adminAccessPanel = document.getElementById('adminAccessPanel');
  const accessTabs = document.querySelectorAll('.access-tab');
  const langButtons = document.querySelectorAll('.lang-btn');
  const i18nNodes = document.querySelectorAll('[data-i18n]');
  const i18nPlaceholders = document.querySelectorAll('[data-placeholder-key]');

  const updateLanguage = (lang) => {
    const selectedLang = translations[lang] ? lang : 'en';
    const dict = translations[selectedLang] || translations.en;
    i18nNodes.forEach((node) => {
      const key = node.dataset.i18n;
      if (dict[key]) {
        node.textContent = dict[key];
      }
    });

    i18nPlaceholders.forEach((field) => {
      const key = field.dataset.placeholderKey;
      if (dict[key]) {
        field.placeholder = dict[key];
      }
    });

    langButtons.forEach((button) => {
      const isActive = button.dataset.lang === selectedLang;
      button.classList.toggle('active', isActive);
    });

    document.documentElement.lang = selectedLang === 'te' ? 'te' : 'en';
    localStorage.setItem('sdColonyLang', selectedLang);
  };

  langButtons.forEach((button) => {
    button.addEventListener('click', () => updateLanguage(button.dataset.lang));
  });

  const showAccess = (type) => {
    const isPublic = type === 'public';
    publicAccessPanel?.classList.toggle('active', isPublic);
    adminAccessPanel?.classList.toggle('active', !isPublic);
    accessTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.access === type);
    });

    if (isPublic) {
      publicNameInput?.focus();
      publicErrorMessage.textContent = '';
    } else {
      adminEmailInput?.focus();
      adminErrorMessage.textContent = '';
    }
  };

  accessTabs.forEach((tab) => {
    tab.addEventListener('click', () => showAccess(tab.dataset.access));
  });

  const handlePublicLogin = () => {
    const enteredName = publicNameInput?.value.trim();

    if (!enteredName) {
      publicErrorMessage.textContent = 'Please enter your name to continue to the public page.';
      return;
    }

    if (enteredName.length < 2) {
      publicErrorMessage.textContent = 'Please enter your full name.';
      return;
    }

    localStorage.setItem('sdColonyPublicName', enteredName);
    window.location.href = 'public.html';
  };

  const handleAdminLogin = async () => {
    const enteredEmail = adminEmailInput?.value.trim().toLowerCase();
    const enteredPassword = adminPasswordInput?.value.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!enteredEmail) {
      adminErrorMessage.textContent = 'Please enter the admin email.';
      return;
    }

    if (!emailPattern.test(enteredEmail)) {
      adminErrorMessage.textContent = 'Please enter a valid admin email address.';
      return;
    }

    if (!enteredPassword) {
      adminErrorMessage.textContent = 'Please enter the admin password.';
      return;
    }

    if (enteredPassword.length < 6) {
      adminErrorMessage.textContent = 'Password must be at least 6 characters long.';
      return;
    }

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: enteredEmail, password: enteredPassword })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        adminErrorMessage.textContent = result.message || 'Invalid email or password. Please use the registered admin credentials.';
        return;
      }

      adminErrorMessage.textContent = 'Login successful. Redirecting...';
      window.location.href = 'admin.html';
    } catch (error) {
      adminErrorMessage.textContent = 'Unable to login right now. Please try again.';
    }
  };

  publicLoginBtn?.addEventListener('click', handlePublicLogin);
  publicNameInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      handlePublicLogin();
    }
  });

  adminLoginBtn?.addEventListener('click', handleAdminLogin);
  [adminEmailInput, adminPasswordInput].forEach((field) => {
    field?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        handleAdminLogin();
      }
    });
  });

  showAccess('public');
  updateLanguage(localStorage.getItem('sdColonyLang') || 'en');
}

const logoutPublic = () => {
  localStorage.removeItem('sdColonyPublicName');
  window.location.href = 'index.html';
};

const logoutAdmin = async () => {
  try {
    await fetch('/api/logout', { method: 'POST' });
  } catch (error) {
    // Ignore server-side logout failure and continue back to home.
  }
  window.location.href = 'index.html';
};

if (page === 'public') {
  const donorGrid = document.getElementById('donorGrid');
  const committeeList = document.getElementById('committeeList');
  const committeeTableBody = document.getElementById('committeeTableBody');
  const footerCommitteeList = document.getElementById('footerCommitteeList');
  const registrationForm = document.getElementById('registrationForm');
  const registrationMessage = document.getElementById('registrationMessage');
  const publicWelcomeName = document.getElementById('publicWelcomeName');
  const publicLangButtons = document.querySelectorAll('.lang-pill[data-lang]');
  const publicLogoutBtn = document.getElementById('publicLogoutBtn');
  const totalCollectedCard = document.getElementById('totalCollectedCard');
  const totalCollectedValue = document.getElementById('totalCollectedValue');
  const totalExpensesCard = document.getElementById('totalExpensesCard');
  const totalExpensesValue = document.getElementById('totalExpensesValue');
  const totalBalanceValue = document.getElementById('totalBalanceValue');
  const donorModal = document.getElementById('donorModal');
  const donorModalList = document.getElementById('donorModalList');
  const closeDonorModalBtn = document.getElementById('closeDonorModalBtn');
  const expenseModal = document.getElementById('expenseModal');
  const expenseModalList = document.getElementById('expenseModalList');
  const closeExpenseModalBtn = document.getElementById('closeExpenseModalBtn');

  const publicTranslations = {
    en: {
      home: 'Home',
      funds: 'Funds',
      events: 'Events',
      gallery: 'Gallery',
      overview: 'Community Overview',
      heroLabel: 'Transparency • Community • Faith',
      accountability: 'Open, honest, and joyful celebration for everyone',
      financials: 'Funds Overview',
      schedule: 'Event Schedule',
      committee: 'Committee Members',
      donation: 'Donation Info'
    },
    te: {
      home: 'హోమ్',
      funds: 'విరాళాలు',
      events: 'ఈవెంట్లు',
      gallery: 'గ్యాలరీ',
      overview: 'సమాజ అవలోకనం',
      heroLabel: 'పారదర్శకత • సమాజం • భక్తి',
      accountability: 'అందరికీ తెరిచి, సత్యమైన మరియు గణేష్ ఉత్సవం',
      financials: 'విరాళాల అవలోకనం',
      schedule: 'ఈవెంట్ షెడ్యూల్',
      committee: 'కమిటీ సభ్యులు',
      donation: 'విరాళ సమాచారం'
    }
  };

  const applyPublicLanguage = (lang) => {
    const selectedLang = publicTranslations[lang] ? lang : 'en';
    const dict = publicTranslations[selectedLang] || publicTranslations.en;
    document.documentElement.lang = selectedLang === 'te' ? 'te' : 'en';
    document.querySelectorAll('[data-i18n-public]').forEach((node) => {
      if (dict[node.dataset.i18nPublic]) {
        node.textContent = dict[node.dataset.i18nPublic];
      }
    });
    publicLangButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.lang === selectedLang);
    });
    localStorage.setItem('sdColonyLang', selectedLang);
  };

  publicLangButtons.forEach((button) => {
    button.addEventListener('click', () => applyPublicLanguage(button.dataset.lang));
  });

  publicLogoutBtn?.addEventListener('click', logoutPublic);

  const savedName = localStorage.getItem('sdColonyPublicName');
  if (publicWelcomeName) {
    publicWelcomeName.textContent = savedName || 'Guest';
  }

  const toggleDonorModal = (show) => {
    if (!donorModal) return;
    donorModal.classList.toggle('hidden', !show);
    donorModal.setAttribute('aria-hidden', String(!show));
  };

  const toggleExpenseModal = (show) => {
    if (!expenseModal) return;
    expenseModal.classList.toggle('hidden', !show);
    expenseModal.setAttribute('aria-hidden', String(!show));
  };

  const populateDonorModal = (donors) => {
    if (!donorModalList) return;

    donorModalList.innerHTML = donors.length
      ? donors
          .map(
            (donor) => `
              <div class="donor-row">
                <div>
                  <strong>${donor.name}</strong>
                  <span>${donor.purpose || 'Donation'}</span>
                </div>
                <em>${formatCurrency(donor.amount)}</em>
              </div>
            `
          )
          .join('')
      : '<div class="empty-state">No donor details available yet.</div>';
  };

  const populateExpenseModal = (expenses) => {
    if (!expenseModalList) return;

    expenseModalList.innerHTML = expenses.length
      ? expenses
          .map(
            (expense) => `
              <div class="donor-row">
                <div>
                  <strong>${expense.item}</strong>
                  <span>Expense entry</span>
                </div>
                <em>${formatCurrency(expense.amount)}</em>
              </div>
            `
          )
          .join('')
      : '<div class="empty-state">No expense details available yet.</div>';
  };

  const renderPublicData = async () => {
    const data = await fetchData();

    const totalDonations = data.donors.reduce((sum, donor) => sum + Number(donor.amount || 0), 0);
    const totalExpenses = data.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    if (totalCollectedValue) {
      totalCollectedValue.textContent = formatCurrency(totalDonations);
    }
    if (totalExpensesValue) {
      totalExpensesValue.textContent = formatCurrency(totalExpenses);
    }
    if (totalBalanceValue) {
      totalBalanceValue.textContent = formatCurrency(Math.max(totalDonations - totalExpenses, 0));
    }

    if (donorGrid) {
      donorGrid.innerHTML = data.donors.length
        ? data.donors
            .map(
              (donor) => `
                <article class="donor-card">
                  <h3>${donor.name}</h3>
                  <p>Donation: ${formatCurrency(donor.amount)}</p>
                  <p>Purpose: ${donor.purpose || 'General Donation'}</p>
                </article>
              `
            )
            .join('')
        : '<div class="empty-state">No donor details available yet.</div>';
    }

    if (committeeList) {
      committeeList.innerHTML = data.committee.length
        ? data.committee
            .map(
              (member) => `
                <div class="committee-card">
                  <div class="committee-row">
                    <span class="committee-label">Name</span>
                    <span class="committee-value">${member.name}</span>
                  </div>
                  <div class="committee-row">
                    <span class="committee-label">Role</span>
                    <span class="committee-value">${member.role}</span>
                  </div>
                  <div class="committee-row">
                    <span class="committee-label">Phone</span>
                    <span class="committee-value">${member.phone || 'N/A'}</span>
                  </div>
                </div>
              `
            )
            .join('')
        : '<div class="empty-state">No committee details available.</div>';
    }

    if (committeeTableBody) {
      committeeTableBody.innerHTML = data.committee.length
        ? data.committee
            .map((member) => `
              <tr>
                <td>${member.name}</td>
                <td>${member.role}</td>
                <td>${member.phone || 'N/A'}</td>
              </tr>
            `)
            .join('')
        : '<tr><td colspan="3">No committee details available.</td></tr>';
    }

    if (footerCommitteeList) {
      footerCommitteeList.innerHTML = data.committee.length
        ? data.committee
            .map((member) => `<li>${member.name} — ${member.role}</li>`)
            .join('')
        : '<li>No committee members available.</li>';
    }

    populateDonorModal(data.donors);
    populateExpenseModal(data.expenses);
  };

  totalCollectedCard?.addEventListener('click', async () => {
    const data = await fetchData();
    populateDonorModal(data.donors);
    toggleDonorModal(true);
  });

  totalExpensesCard?.addEventListener('click', async () => {
    const data = await fetchData();
    populateExpenseModal(data.expenses);
    toggleExpenseModal(true);
  });

  totalCollectedCard?.addEventListener('keydown', async (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const data = await fetchData();
      populateDonorModal(data.donors);
      toggleDonorModal(true);
    }
  });

  totalExpensesCard?.addEventListener('keydown', async (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const data = await fetchData();
      populateExpenseModal(data.expenses);
      toggleExpenseModal(true);
    }
  });

  closeDonorModalBtn?.addEventListener('click', () => toggleDonorModal(false));
  donorModal?.addEventListener('click', (event) => {
    if (event.target.matches('[data-close-donor-modal]') || event.target === donorModal) {
      toggleDonorModal(false);
    }
  });

  closeExpenseModalBtn?.addEventListener('click', () => toggleExpenseModal(false));
  expenseModal?.addEventListener('click', (event) => {
    if (event.target.matches('[data-close-expense-modal]') || event.target === expenseModal) {
      toggleExpenseModal(false);
    }
  });

  applyPublicLanguage(localStorage.getItem('sdColonyLang') || 'en');

  window.setInterval(async () => {
    try {
      await renderPublicData();
    } catch (error) {
      // Ignore polling errors so the page keeps running.
    }
  }, 5000);

  registrationForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(registrationForm);
    const payload = {
      name: String(formData.get('fullName') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      address: String(formData.get('address') || '').trim(),
      familyMembers: String(formData.get('familyMembers') || '').trim(),
      event: String(formData.get('event') || '').trim()
    };

    if (!payload.name || !payload.phone || !payload.email || !payload.address || !payload.familyMembers || !payload.event) {
      return;
    }

    const response = await fetch('/api/registrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      registrationMessage.textContent = 'Unable to submit registration. Please try again.';
      return;
    }

    registrationMessage.textContent = 'Registration submitted successfully. Thank you for joining SD Colony Ganesh Utsav.';
    registrationMessage.classList.add('show');
    registrationForm.reset();
    await renderPublicData();
  });

  renderPublicData().catch(() => {
    if (donorGrid) {
      donorGrid.innerHTML = '<div class="empty-state">Unable to load donor details.</div>';
    }
    if (committeeList) {
      committeeList.innerHTML = '<li>Unable to load committee details.</li>';
    }
  });

}

if (page === 'admin') {
  const adminLangButtons = document.querySelectorAll('.lang-pill[data-lang]');
  const adminTranslations = {
    en: {
      funds: 'Funds',
      expenses: 'Expenses',
      events: 'Events',
      gallery: 'Gallery',
      settings: 'Settings',
      status: 'Logged in as Admin',
      fundsTitle: 'Funds Management',
      expenseTitle: 'Expenditure Management',
      eventTitle: 'Event Management',
      galleryTitle: 'Gallery Upload',
      settingsTitle: 'Admin Settings'
    },
    te: {
      funds: 'విరాళాలు',
      expenses: 'వ్యయాలు',
      events: 'ఈవెంట్లు',
      gallery: 'గ్యాలరీ',
      settings: 'సెట్టింగ్స్',
      status: 'అడ్మిన్గా లాగిన్ అయ్యారు',
      fundsTitle: 'విరాళ నిర్వహణ',
      expenseTitle: 'వ్యయ నిర్వహణ',
      eventTitle: 'ఈవెంట్ నిర్వహణ',
      galleryTitle: 'గ్యాలరీ అప్‌లోడ్',
      settingsTitle: 'అడ్మిన్ సెట్టింగ్స్'
    }
  };

  const applyAdminLanguage = (lang) => {
    const selectedLang = adminTranslations[lang] ? lang : 'en';
    const dict = adminTranslations[selectedLang] || adminTranslations.en;
    document.documentElement.lang = selectedLang === 'te' ? 'te' : 'en';
    document.querySelectorAll('[data-i18n-admin]').forEach((node) => {
      if (dict[node.dataset.i18nAdmin]) {
        node.textContent = dict[node.dataset.i18nAdmin];
      }
    });
    adminLangButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.lang === selectedLang);
    });
    localStorage.setItem('sdColonyLang', selectedLang);
  };

  adminLangButtons.forEach((button) => {
    button.addEventListener('click', () => applyAdminLanguage(button.dataset.lang));
  });

  const initializeAdminPage = async () => {
    const ensureAdminAccess = async () => {
      try {
        const response = await fetch('/api/session');
        const session = await response.json();

        if (!response.ok || !session.admin) {
          window.location.href = 'index.html';
          return false;
        }

        return true;
      } catch (error) {
        window.location.href = 'index.html';
        return false;
      }
    };

    const accessReady = await ensureAdminAccess();
    if (!accessReady) {
      return;
    }

    applyAdminLanguage(localStorage.getItem('sdColonyLang') || 'en');

    const donorForm = document.getElementById('donorForm');
    const memberForm = document.getElementById('memberForm');
    const donorList = document.getElementById('donorList');
    const memberList = document.getElementById('memberList');
    const registrationList = document.getElementById('registrationList');
    const expenseForm = document.getElementById('expenseForm');
    const expenseList = document.getElementById('expenseList');
    const eventForm = document.getElementById('eventForm');
    const eventList = document.getElementById('eventList');
    const galleryForm = document.getElementById('galleryForm');
    const galleryPreview = document.getElementById('galleryPreview');
    const passwordForm = document.getElementById('passwordForm');
    const clearDataBtn = document.getElementById('clearDataBtn');

    const renderAdminData = async () => {
      const data = await fetchData();
      const totalDonations = data.donors.reduce((sum, donor) => sum + Number(donor.amount || 0), 0);
      const totalExpenses = data.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

      document.getElementById('summaryRegistrations').textContent = data.registrations.length;
      document.getElementById('summaryDonors').textContent = data.donors.length;
      document.getElementById('summaryCollections').textContent = formatCurrency(totalDonations);
      document.getElementById('summaryExpenses').textContent = formatCurrency(totalExpenses);

      registrationList.innerHTML = data.registrations.length
        ? data.registrations
            .slice()
            .reverse()
            .map(
              (entry) => `
                <tr>
                  <td>${entry.name}</td>
                  <td>${entry.phone || 'N/A'}</td>
                  <td>${entry.event || 'Festival Event'}</td>
                </tr>
              `
            )
            .join('')
        : '<tr><td colspan="3">No registrations yet.</td></tr>';

      donorList.innerHTML = data.donors.length
        ? data.donors
            .map(
              (donor) => `
                <li class="list-row">
                  <div>
                    <strong>${donor.name}</strong>
                    <span>${donor.flatNumber || 'N/A'} • ${formatCurrency(donor.amount)} • ${donor.purpose || 'Donation'}</span>
                  </div>
                  <div class="inline-actions">
                    <button
                      type="button"
                      class="btn btn-secondary receipt-btn"
                      data-type="receipt"
                      data-id="${donor.id}"
                      data-name="${donor.name}"
                      data-flat="${donor.flatNumber || 'N/A'}"
                      data-purpose="${donor.purpose || 'General Donation'}"
                      data-amount="${donor.amount || 0}"
                    >Download Receipt</button>
                    <button type="button" class="danger-btn" data-type="donor" data-id="${donor.id}">Delete</button>
                  </div>
                </li>
              `
            )
            .join('')
        : '<li class="empty-state">No donor details available.</li>';

      memberList.innerHTML = data.committee.length
        ? data.committee
            .map(
              (member) => `
                <tr>
                  <td>${member.name}</td>
                  <td>${member.role}</td>
                  <td>${member.phone || 'N/A'}</td>
                  <td><button type="button" class="action-btn delete" data-type="member" data-id="${member.id}">Delete</button></td>
                </tr>
              `
            )
            .join('')
        : '<tr><td colspan="4">No committee details available.</td></tr>';

      expenseList.innerHTML = data.expenses.length
        ? data.expenses.map((expense) => `
            <li class="list-row">
              <div>
                <strong>${expense.item}</strong>
                <span>${formatCurrency(expense.amount)}</span>
              </div>
              <button type="button" class="danger-btn" data-type="expense" data-id="${expense.id}">Delete</button>
            </li>
          `).join('')
        : '<li class="empty-state">No expense items added.</li>';

      eventList.innerHTML = data.events.length
        ? data.events.map((event) => `
            <tr>
              <td>${event.name}</td>
              <td>${event.date}</td>
              <td>${event.time}</td>
              <td>${event.location}</td>
              <td><button type="button" class="action-btn delete" data-type="event" data-id="${event.id}">Delete</button></td>
            </tr>
          `).join('')
        : '<tr><td colspan="5">No events scheduled.</td></tr>';

      galleryPreview.innerHTML = data.gallery.length
        ? data.gallery.map((item) => {
            const fileName = item.fileName || item.name || 'festival-image';
            return `
              <div class="gallery-thumb" style="display:flex; flex-direction:column; gap:0.6rem; align-items:flex-start;">
                <a href="${item.url}" download="${fileName}" style="display:block; color: var(--text); text-decoration:none; font-weight:700; word-break:break-word;">${fileName}</a>
                <button type="button" class="danger-btn" data-type="gallery" data-id="${item.id}">×</button>
              </div>
            `;
          }).join('')
        : '<div class="empty-state">No gallery images uploaded.</div>';
    };

    const registrationModal = document.getElementById('registrationDetailModal');
    const registrationModalList = document.getElementById('registrationModalList');
    const donorDetailModal = document.getElementById('donorDetailModal');
    const donorDetailModalList = document.getElementById('adminDonorModalList');
    const expenseDetailModal = document.getElementById('expenseDetailModal');
    const expenseDetailModalList = document.getElementById('adminExpenseModalList');

    const toggleAdminModal = (modal, show) => {
      if (!modal) return;
      modal.classList.toggle('hidden', !show);
      modal.setAttribute('aria-hidden', String(!show));
    };

    const populateRegistrationModal = (registrations) => {
      if (!registrationModalList) return;
      registrationModalList.innerHTML = registrations.length
        ? registrations
            .map(
              (entry) => `
                <div class="donor-row">
                  <div>
                    <strong>${entry.name}</strong>
                    <span>${entry.event || 'Festival Event'} • ${entry.phone || 'N/A'}</span>
                  </div>
                  <em>${entry.familyMembers || 'N/A'} members</em>
                </div>
              `
            )
            .join('')
        : '<div class="empty-state">No registrations available yet.</div>';
    };

    const populateAdminDonorModal = (donors) => {
      if (!donorDetailModalList) return;
      donorDetailModalList.innerHTML = donors.length
        ? donors
            .map(
              (donor) => `
                <div class="donor-row">
                  <div>
                    <strong>${donor.name}</strong>
                    <span>${donor.purpose || 'Donation'}</span>
                  </div>
                  <em>${formatCurrency(donor.amount)}</em>
                </div>
              `
            )
            .join('')
        : '<div class="empty-state">No donor details available yet.</div>';
    };

    const populateAdminExpenseModal = (expenses) => {
      if (!expenseDetailModalList) return;
      expenseDetailModalList.innerHTML = expenses.length
        ? expenses
            .map(
              (expense) => `
                <div class="donor-row">
                  <div>
                    <strong>${expense.item}</strong>
                    <span>Expense entry</span>
                  </div>
                  <em>${formatCurrency(expense.amount)}</em>
                </div>
              `
            )
            .join('')
        : '<div class="empty-state">No expense details available yet.</div>';
    };

    document.getElementById('summaryRegistrationsCard')?.addEventListener('click', async () => {
      const data = await fetchData();
      populateRegistrationModal(data.registrations);
      toggleAdminModal(registrationModal, true);
    });

    document.getElementById('summaryDonorsCard')?.addEventListener('click', async () => {
      const data = await fetchData();
      populateAdminDonorModal(data.donors);
      toggleAdminModal(donorDetailModal, true);
    });

    document.getElementById('summaryExpensesCard')?.addEventListener('click', async () => {
      const data = await fetchData();
      populateAdminExpenseModal(data.expenses);
      toggleAdminModal(expenseDetailModal, true);
    });

    document.getElementById('summaryCollectionsCard')?.addEventListener('click', async () => {
      const data = await fetchData();
      populateAdminDonorModal(data.donors);
      toggleAdminModal(donorDetailModal, true);
    });

    document.getElementById('summaryRegistrationsCard')?.addEventListener('keydown', async (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const data = await fetchData();
        populateRegistrationModal(data.registrations);
        toggleAdminModal(registrationModal, true);
      }
    });

    document.getElementById('summaryDonorsCard')?.addEventListener('keydown', async (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const data = await fetchData();
        populateAdminDonorModal(data.donors);
        toggleAdminModal(donorDetailModal, true);
      }
    });

    document.getElementById('summaryExpensesCard')?.addEventListener('keydown', async (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const data = await fetchData();
        populateAdminExpenseModal(data.expenses);
        toggleAdminModal(expenseDetailModal, true);
      }
    });

    document.getElementById('summaryCollectionsCard')?.addEventListener('keydown', async (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const data = await fetchData();
        populateAdminDonorModal(data.donors);
        toggleAdminModal(donorDetailModal, true);
      }
    });

    document.getElementById('closeRegistrationModalBtn')?.addEventListener('click', () => toggleAdminModal(registrationModal, false));
    document.querySelector('[data-close-registration-modal]')?.addEventListener('click', () => toggleAdminModal(registrationModal, false));
    document.getElementById('closeAdminDonorModalBtn')?.addEventListener('click', () => toggleAdminModal(donorDetailModal, false));
    document.querySelector('[data-close-donor-modal]')?.addEventListener('click', () => toggleAdminModal(donorDetailModal, false));
    document.getElementById('closeAdminExpenseModalBtn')?.addEventListener('click', () => toggleAdminModal(expenseDetailModal, false));
    document.querySelector('[data-close-expense-modal]')?.addEventListener('click', () => toggleAdminModal(expenseDetailModal, false));

    donorForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(donorForm);
      const amount = Number(formData.get('amount') || 0);
      const payload = {
        name: String(formData.get('name') || '').trim(),
        flatNumber: String(formData.get('flatNumber') || '').trim(),
        amount,
        purpose: String(formData.get('purpose') || '').trim()
      };

      if (!payload.name || !payload.flatNumber || !payload.purpose || payload.amount <= 0) {
        return;
      }

      const response = await fetch('/api/donors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        donorForm.reset();
        await renderAdminData();
      }
    });

    memberForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(memberForm);
      const payload = {
        name: String(formData.get('name') || '').trim(),
        role: String(formData.get('role') || '').trim(),
        phone: String(formData.get('phone') || '').trim()
      };

      if (!payload.name || !payload.role) {
        return;
      }

      const response = await fetch('/api/committee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        memberForm.reset();
        await renderAdminData();
      }
    });

    expenseForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(expenseForm);
      const payload = {
        item: String(formData.get('item') || '').trim(),
        amount: Number(formData.get('amount') || 0)
      };

      if (!payload.item || payload.amount <= 0) {
        return;
      }

      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        expenseForm.reset();
        await renderAdminData();
      }
    });

    eventForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(eventForm);
      const payload = {
        name: String(formData.get('name') || '').trim(),
        date: String(formData.get('date') || '').trim(),
        time: String(formData.get('time') || '').trim(),
        location: String(formData.get('location') || '').trim()
      };

      if (!payload.name || !payload.date || !payload.time || !payload.location) {
        return;
      }

      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        eventForm.reset();
        await renderAdminData();
      }
    });

    const galleryFileInput = document.getElementById('galleryFileInput');
    const galleryBrowseBtn = document.getElementById('galleryBrowseBtn');
    const galleryFileName = document.getElementById('galleryFileName');
    const gallerySubmitBtn = document.getElementById('gallerySubmitBtn');

    galleryBrowseBtn?.addEventListener('click', () => {
      galleryFileInput?.click();
    });

    galleryFileInput?.addEventListener('change', () => {
      const file = galleryFileInput.files?.[0];
      if (!file) {
        galleryFileName.textContent = 'No file selected';
        gallerySubmitBtn.disabled = true;
        return;
      }

      galleryFileName.textContent = file.name;
      gallerySubmitBtn.disabled = false;
    });

    galleryForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const file = galleryFileInput?.files?.[0];

      if (!file) {
        return;
      }

      const formData = new FormData();
      formData.append('galleryImage', file);

      const response = await fetch('/api/gallery', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        galleryForm.reset();
        galleryFileInput.value = '';
        galleryFileName.textContent = 'No file selected';
        gallerySubmitBtn.disabled = true;
        await renderAdminData();
      }
    });

    passwordForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(passwordForm);
      const oldPassword = String(formData.get('oldPassword') || '').trim();
      const newPassword = String(formData.get('newPassword') || '').trim();
      const confirmPassword = String(formData.get('confirmPassword') || '').trim();

      if (!oldPassword || !newPassword || !confirmPassword) {
        return;
      }

      if (newPassword !== confirmPassword) {
        return;
      }

      if (newPassword.length < 6) {
        return;
      }

      passwordForm.reset();
    });

    clearDataBtn?.addEventListener('click', async () => {
      if (!window.confirm('This will clear the festival financial and event data. Continue?')) {
        return;
      }

      const response = await fetch('/api/reset-data', { method: 'POST' });
      if (response.ok) {
        await renderAdminData();
      }
    });

    document.body.addEventListener('click', async (event) => {
      const target = event.target.closest('.danger-btn, .action-btn.delete, .receipt-btn');
      if (!target) return;

      const type = target.dataset.type;
      const id = Number(target.dataset.id);
      if (!id && type !== 'receipt') return;

      if (type === 'receipt') {
        downloadDonationReceipt({
          id,
          name: target.dataset.name || 'Donor',
          flatNumber: target.dataset.flat || 'N/A',
          purpose: target.dataset.purpose || 'General Donation',
          amount: Number(target.dataset.amount || 0)
        });
        return;
      }

      const endpointMap = {
        donor: `/api/donors/${id}`,
        member: `/api/committee/${id}`,
        expense: `/api/expenses/${id}`,
        gallery: `/api/gallery/${id}`,
        event: `/api/events/${id}`
      };

      const endpoint = endpointMap[type];
      if (!endpoint) return;

      const response = await fetch(endpoint, { method: 'DELETE' });

      if (response.ok) {
        await renderAdminData();
      }
    });

    document.getElementById('adminLogoutBtn')?.addEventListener('click', logoutAdmin);
    document.querySelector('.back-btn')?.addEventListener('click', logoutAdmin);

    renderAdminData().catch(() => {
      document.getElementById('summaryRegistrations').textContent = '0';
      document.getElementById('summaryDonors').textContent = '0';
      document.getElementById('summaryVolunteers').textContent = '0';
      document.getElementById('summaryCollections').textContent = '₹0';
      document.getElementById('summaryExpenses').textContent = '0';
    });
  };

  initializeAdminPage();
}

const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}
