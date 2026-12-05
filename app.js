/* ==========================================================================
   Raah Capitals — CRED 3D Cards, Stat Counters, Trading Chart & Calculators
   ========================================================================== */

(function () {
  const THEME_KEY = 'raah-theme';
  const root = document.documentElement;

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'dark';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute(
        'title',
        theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'
      );
    });
  }

  function toggleTheme() {
    const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  }

  // 3D Tactile Metal Card Tilt + Specular Sheen
  function setupMetalCards() {
    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 14;
        const rotateX = (0.5 - y) * 12;
        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
        card.style.setProperty('--mx', '75%');
        card.style.setProperty('--my', '20%');
      });
    });
  }

  // Hero Stat Pill Increasing Count-Up Animation
  function setupStatCounters() {
    const counters = document.querySelectorAll('[data-count-to]');
    if (!counters.length) return;

    function animateCounter(el) {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';

      const target = parseFloat(el.dataset.countTo);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        const formatted = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
        el.textContent = `${formatted}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          const finalStr = decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString();
          el.textContent = `${finalStr}${suffix}`;
        }
      }

      requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      counters.forEach((c) => obs.observe(c));
    } else {
      counters.forEach(animateCounter);
    }
  }

  // Interactive Trading Chart Card (1D / 1W / 1M / 1Y)
  function setupTradingChart() {
    const card = document.querySelector('[data-trading-card]');
    if (!card) return;

    const linePath = card.querySelector('[data-chart-line]');
    const areaPath = card.querySelector('[data-chart-area]');
    const valueEl = card.querySelector('[data-chart-value]');
    const deltaEl = card.querySelector('[data-chart-delta]');
    const buttons = card.querySelectorAll('[data-tf]');

    const DATA = {
      '1D': {
        val: '24,865.40',
        delta: '+1.42%',
        line: 'M 0 88 L 36 82 L 72 86 L 108 66 L 144 70 L 180 54 L 216 58 L 252 38 L 288 42 L 320 22',
        area: 'M 0 88 L 36 82 L 72 86 L 108 66 L 144 70 L 180 54 L 216 58 L 252 38 L 288 42 L 320 22 L 320 118 L 0 118 Z',
      },
      '1W': {
        val: '25,140.80',
        delta: '+4.85%',
        line: 'M 0 96 L 36 90 L 72 74 L 108 78 L 144 60 L 180 65 L 216 44 L 252 48 L 288 30 L 320 18',
        area: 'M 0 96 L 36 90 L 72 74 L 108 78 L 144 60 L 180 65 L 216 44 L 252 48 L 288 30 L 320 18 L 320 118 L 0 118 Z',
      },
      '1M': {
        val: '25,920.15',
        delta: '+9.60%',
        line: 'M 0 102 L 36 94 L 72 96 L 108 82 L 144 72 L 180 58 L 216 64 L 252 40 L 288 26 L 320 14',
        area: 'M 0 102 L 36 94 L 72 96 L 108 82 L 144 72 L 180 58 L 216 64 L 252 40 L 288 26 L 320 14 L 320 118 L 0 118 Z',
      },
      '1Y': {
        val: '27,480.00',
        delta: '+21.40%',
        line: 'M 0 108 L 36 100 L 72 86 L 108 90 L 144 74 L 180 52 L 216 46 L 252 34 L 288 20 L 320 10',
        area: 'M 0 108 L 36 100 L 72 86 L 108 90 L 144 74 L 180 52 L 216 46 L 252 34 L 288 20 L 320 10 L 320 118 L 0 118 Z',
      },
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tf = btn.getAttribute('data-tf');
        const series = DATA[tf];
        if (!series) return;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        linePath.setAttribute('d', series.line);
        areaPath.setAttribute('d', series.area);
        valueEl.textContent = series.val;
        deltaEl.textContent = series.delta;
      });
    });
  }

  function formatINR(value, decimals = 2) {
    if (!Number.isFinite(value)) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  }

  function initEquipmentCalculator(rootEl) {
    if (!rootEl) return;

    const amountRange = rootEl.querySelector('[data-calc="amount-range"]');
    const amountInput = rootEl.querySelector('[data-calc="amount-input"]');
    const paymentsRange = rootEl.querySelector('[data-calc="payments-range"]');
    const paymentsInput = rootEl.querySelector('[data-calc="payments-input"]');
    const freqSelect = rootEl.querySelector('[data-calc="frequency"]');
    const modeSelect = rootEl.querySelector('[data-calc="mode"]');
    const rateRange = rootEl.querySelector('[data-calc="rate-range"]');
    const rateInput = rootEl.querySelector('[data-calc="rate-input"]');

    const outPaymentLabel = rootEl.querySelector('[data-out="payment-label"]');
    const outPaymentAmount = rootEl.querySelector('[data-out="payment-amount"]');
    const outPaymentSub = rootEl.querySelector('[data-out="payment-sub"]');
    const outInterest = rootEl.querySelector('[data-out="interest"]');
    const outInterestSub = rootEl.querySelector('[data-out="interest-sub"]');
    const outTotal = rootEl.querySelector('[data-out="total"]');
    const outPrincipalPct = rootEl.querySelector('[data-out="principal-pct"]');
    const outInterestPct = rootEl.querySelector('[data-out="interest-pct"]');
    const barPrincipal = rootEl.querySelector('[data-out="bar-principal"]');
    const barInterest = rootEl.querySelector('[data-out="bar-interest"]');

    const FREQ_MAP = {
      Monthly: { perYear: 12, label: 'Monthly Payment' },
      Quarterly: { perYear: 4, label: 'Quarterly Payment' },
      Yearly: { perYear: 1, label: 'Yearly Payment' },
      Weekly: { perYear: 52, label: 'Weekly Payment' },
      Fortnightly: { perYear: 26, label: 'Fortnightly Payment' },
    };

    function syncPair(rangeEl, inputEl, min, max) {
      rangeEl.addEventListener('input', () => {
        inputEl.value = rangeEl.value;
        compute();
      });
      inputEl.addEventListener('input', () => {
        let val = parseFloat(inputEl.value);
        if (Number.isNaN(val)) return;
        val = Math.min(max, Math.max(min, val));
        rangeEl.value = val;
        compute();
      });
      inputEl.addEventListener('blur', () => {
        let val = parseFloat(inputEl.value);
        if (Number.isNaN(val)) val = parseFloat(rangeEl.value);
        val = Math.min(max, Math.max(min, val));
        inputEl.value = val;
        rangeEl.value = val;
        compute();
      });
    }

    function compute() {
      const principal = parseFloat(amountRange.value) || 10000;
      const n = parseInt(paymentsRange.value, 10) || 12;
      const freqKey = freqSelect.value || 'Monthly';
      const mode = modeSelect.value || 'In Arrears';
      const annualRate = parseFloat(rateRange.value) || 7.5;

      const freq = FREQ_MAP[freqKey] || FREQ_MAP.Monthly;
      const r = annualRate / 100 / freq.perYear;

      let payment = 0;
      if (r === 0) {
        payment = principal / n;
      } else {
        const rawPmt = (principal * r) / (1 - Math.pow(1 + r, -n));
        payment = mode === 'In Advance' ? rawPmt / (1 + r) : rawPmt;
      }

      const roundedPmt = Math.round(payment * 100) / 100;
      const totalPayable = roundedPmt * n;
      const totalInterest = Math.max(0, totalPayable - principal);

      const yearsExact = n / freq.perYear;
      const yearsLabel = Number.isInteger(yearsExact)
        ? `${yearsExact} Year(s)`
        : `${yearsExact.toFixed(1)} Year(s)`;

      outPaymentLabel.textContent = freq.label;
      outPaymentAmount.textContent = formatINR(roundedPmt, 2);
      outPaymentSub.textContent = `${freqKey} for ${yearsLabel}`;
      outInterest.textContent = formatINR(totalInterest, 2);
      outInterestSub.textContent = `over ${yearsLabel}`;
      if (outTotal) outTotal.textContent = formatINR(totalPayable, 2);

      const principalRatio = totalPayable > 0 ? (principal / totalPayable) * 100 : 100;
      const interestRatio = Math.max(0, 100 - principalRatio);
      if (barPrincipal) barPrincipal.style.width = `${principalRatio.toFixed(1)}%`;
      if (barInterest) barInterest.style.width = `${interestRatio.toFixed(1)}%`;
      if (outPrincipalPct) outPrincipalPct.textContent = `${principalRatio.toFixed(1)}%`;
      if (outInterestPct) outInterestPct.textContent = `${interestRatio.toFixed(1)}%`;
    }

    syncPair(amountRange, amountInput, 1000, 1000000);
    syncPair(paymentsRange, paymentsInput, 12, 84);
    syncPair(rateRange, rateInput, 1.25, 15);
    freqSelect.addEventListener('change', compute);
    modeSelect.addEventListener('change', compute);

    rootEl.querySelectorAll('[data-calc-print]').forEach((btn) => {
      btn.addEventListener('click', () => window.print());
    });

    compute();
  }

  function initEmiSuiteCalculator() {
    const el = document.getElementById('emi-suite-calc');
    if (!el) return;

    const loanRange = el.querySelector('#emi-amount-range');
    const loanInput = el.querySelector('#emi-amount-input');
    const rateRange = el.querySelector('#emi-rate-range');
    const rateInput = el.querySelector('#emi-rate-input');
    const tenureRange = el.querySelector('#emi-tenure-range');
    const tenureInput = el.querySelector('#emi-tenure-input');

    function update() {
      const p = parseFloat(loanRange.value) || 2500000;
      const r = (parseFloat(rateRange.value) || 7.1) / 100 / 12;
      const n = (parseInt(tenureRange.value, 10) || 20) * 12;

      const emi = r === 0 ? p / n : (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const total = emi * n;
      const interest = total - p;

      el.querySelector('#emi-out-monthly').textContent = formatINR(emi, 0);
      el.querySelector('#emi-out-interest').textContent = formatINR(interest, 0);
      el.querySelector('#emi-out-total').textContent = formatINR(total, 0);

      const pPct = (p / total) * 100;
      el.querySelector('#emi-bar-p').style.width = `${pPct.toFixed(1)}%`;
      el.querySelector('#emi-bar-i').style.width = `${(100 - pPct).toFixed(1)}%`;
    }

    [
      [loanRange, loanInput, 100000, 50000000],
      [rateRange, rateInput, 5, 18],
      [tenureRange, tenureInput, 1, 30],
    ].forEach(([rg, ip, min, max]) => {
      rg.addEventListener('input', () => { ip.value = rg.value; update(); });
      ip.addEventListener('input', () => {
        const v = Math.min(max, Math.max(min, parseFloat(ip.value) || min));
        rg.value = v;
        update();
      });
    });

    update();
  }

  function initSipCalculator() {
    const el = document.getElementById('sip-suite-calc');
    if (!el) return;

    const sipRange = el.querySelector('#sip-amount-range');
    const sipInput = el.querySelector('#sip-amount-input');
    const rateRange = el.querySelector('#sip-rate-range');
    const rateInput = el.querySelector('#sip-rate-input');
    const yearsRange = el.querySelector('#sip-years-range');
    const yearsInput = el.querySelector('#sip-years-input');

    function update() {
      const m = parseFloat(sipRange.value) || 15000;
      const annual = parseFloat(rateRange.value) || 12;
      const years = parseInt(yearsRange.value, 10) || 15;
      const n = years * 12;
      const i = annual / 100 / 12;

      const fv = i === 0 ? m * n : m * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
      const invested = m * n;
      const gain = Math.max(0, fv - invested);

      el.querySelector('#sip-out-fv').textContent = formatINR(fv, 0);
      el.querySelector('#sip-out-invested').textContent = formatINR(invested, 0);
      el.querySelector('#sip-out-gains').textContent = formatINR(gain, 0);

      const invPct = fv > 0 ? (invested / fv) * 100 : 100;
      el.querySelector('#sip-bar-p').style.width = `${invPct.toFixed(1)}%`;
      el.querySelector('#sip-bar-i').style.width = `${(100 - invPct).toFixed(1)}%`;
    }

    [
      [sipRange, sipInput, 500, 500000],
      [rateRange, rateInput, 4, 24],
      [yearsRange, yearsInput, 1, 40],
    ].forEach(([rg, ip, min, max]) => {
      rg.addEventListener('input', () => { ip.value = rg.value; update(); });
      ip.addEventListener('input', () => {
        const v = Math.min(max, Math.max(min, parseFloat(ip.value) || min));
        rg.value = v;
        update();
      });
    });

    update();
  }

  function initRetirementCalculator() {
    const el = document.getElementById('retire-suite-calc');
    if (!el) return;

    const ageRange = el.querySelector('#ret-age-range');
    const ageInput = el.querySelector('#ret-age-input');
    const retAgeRange = el.querySelector('#ret-target-range');
    const retAgeInput = el.querySelector('#ret-target-input');
    const expRange = el.querySelector('#ret-expense-range');
    const expInput = el.querySelector('#ret-expense-input');

    function update() {
      const currentAge = parseInt(ageRange.value, 10) || 32;
      const retireAge = Math.max(currentAge + 1, parseInt(retAgeRange.value, 10) || 60);
      const monthlyExpense = parseFloat(expRange.value) || 60000;

      const yearsToRetire = retireAge - currentAge;
      const inflation = 0.06;
      const futureMonthly = monthlyExpense * Math.pow(1 + inflation, yearsToRetire);
      const targetCorpus = futureMonthly * 12 * 25;

      const n = yearsToRetire * 12;
      const r = 0.11 / 12;
      const reqSip = targetCorpus / (((Math.pow(1 + r, n) - 1) / r) * (1 + r));

      el.querySelector('#ret-out-corpus').textContent = formatINR(targetCorpus, 0);
      el.querySelector('#ret-out-monthly').textContent = formatINR(futureMonthly, 0);
      el.querySelector('#ret-out-sip').textContent = formatINR(reqSip, 0);
    }

    [
      [ageRange, ageInput, 18, 65],
      [retAgeRange, retAgeInput, 40, 75],
      [expRange, expInput, 15000, 1000000],
    ].forEach(([rg, ip, min, max]) => {
      rg.addEventListener('input', () => { ip.value = rg.value; update(); });
      ip.addEventListener('input', () => {
        const v = Math.min(max, Math.max(min, parseFloat(ip.value) || min));
        rg.value = v;
        update();
      });
    });

    update();
  }

  const LEGAL_CONTENT = {
    privacy: {
      title: 'Privacy Policy',
      body: `<p>Raah Capitals respects your financial confidentiality and personal privacy. Information submitted via our consultation or eligibility forms is used solely to evaluate your financial goals and respond to your inquiry.</p>
      <p style="margin-top:0.85rem;">We do not sell, rent, or trade client contact data with third-party marketers. For privacy requests, contact <a href="mailto:info@raahcapitals.com" style="color:var(--accent-gold);font-weight:600;">info@raahcapitals.com</a>.</p>`,
    },
    terms: {
      title: 'Terms of Service',
      body: `<p>By accessing this website, you acknowledge that all calculators, rates (including starting home loan ROI indicators), and portfolio summaries are provided for informational and illustrative purposes.</p>
      <p style="margin-top:0.85rem;">Final loan sanctions, interest rates, and mutual fund or insurance allocations are subject to scheme documents, underwriting criteria, and KYC verification with partner institutions.</p>`,
    },
    disclaimer: {
      title: 'Regulatory Disclaimer',
      body: `<p><strong>AMFI Registered: ARN-251250</strong></p>
      <p style="margin-top:0.75rem;">Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully before investing. Past performance does not guarantee future results. Investments are subject to market risks, including possible loss of principal.</p>`,
    },
    sitemap: {
      title: 'Website Sitemap',
      body: `<ul style="padding-left:1.25rem;display:flex;flex-direction:column;gap:0.55rem;">
        <li><a href="index.html" style="color:var(--accent-gold);font-weight:600;">Home</a> — Private Wealth Card Deck, Trading &amp; Bullion Cards, Wealth Solutions, Equipment Finance Calculator, Lending Credit Deck, Why Choose Us, Who We Serve, Success Stories</li>
        <li><a href="services.html" style="color:var(--accent-gold);font-weight:600;">Services</a> — Wealth Management, Financial Planning, Mutual Fund Advisory, Retirement Planning, Insurance Advisory &amp; Lending</li>
        <li><a href="calculators.html" style="color:var(--accent-gold);font-weight:600;">Calculators</a> — Equipment Finance, Loan EMI, SIP Wealth &amp; Retirement Planners</li>
        <li><a href="contacts.html" style="color:var(--accent-gold);font-weight:600;">Contacts</a> — Direct Advisory Lines (+91 80580 54625 / 809 409 7051) &amp; Consultation Desk</li>
      </ul>`,
    },
  };

  function setupModals() {
    const backdrops = document.querySelectorAll('.modal-backdrop');
    function closeAll() { backdrops.forEach((b) => b.classList.remove('open')); }

    document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const modalId = trigger.getAttribute('data-open-modal');
        const target = document.getElementById(modalId);
        if (!target) return;

        if (modalId === 'legal-modal') {
          const key = trigger.getAttribute('data-legal') || 'disclaimer';
          const info = LEGAL_CONTENT[key] || LEGAL_CONTENT.disclaimer;
          target.querySelector('[data-legal-title]').textContent = info.title;
          target.querySelector('[data-legal-body]').innerHTML = info.body;
        }
        target.classList.add('open');
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeAll));
    backdrops.forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeAll(); });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

    const eligForm = document.getElementById('eligibility-form');
    if (eligForm) {
      eligForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const income = parseFloat(eligForm.querySelector('[name="income"]').value) || 0;
        const existingEmi = parseFloat(eligForm.querySelector('[name="existing_emi"]').value) || 0;
        const loanType = eligForm.querySelector('[name="loan_type"]').value;
        const tenureYears = parseInt(eligForm.querySelector('[name="tenure"]').value, 10) || 15;

        const rateMap = { 'Home Loan': 7.1, 'Mortgage Loan': 8.5, 'Personal Loan': 10.5, 'Business Loan': 11.25 };
        const roi = rateMap[loanType] || 8.5;
        const foir = loanType === 'Home Loan' || loanType === 'Mortgage Loan' ? 0.55 : 0.45;
        const maxEmi = Math.max(0, income * foir - existingEmi);
        const r = roi / 100 / 12;
        const n = tenureYears * 12;
        const eligibleAmount = maxEmi > 0 ? maxEmi * ((1 - Math.pow(1 + r, -n)) / r) : 0;

        const out = document.getElementById('eligibility-result');
        out.innerHTML =
          eligibleAmount > 0
            ? `<strong>Estimated ${loanType} Eligibility: ${formatINR(eligibleAmount, 0)}</strong><br>
               Estimated max monthly EMI capacity: <strong>${formatINR(maxEmi, 0)}</strong> at indicative <strong>${roi.toFixed(2)}% p.a.</strong> for ${tenureYears} years. Call <a href="tel:+918058054625" style="text-decoration:underline;">+91 80580 54625</a> for tailored sanction options.`
            : `Based on existing obligations, your net eligible EMI capacity is currently low. Speak with a Raah Capitals advisor on <a href="tel:+918058054625" style="text-decoration:underline;">+91 80580 54625</a>.`;
        out.classList.add('visible');
      });
    }

    document.querySelectorAll('[data-consultation-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = form.querySelector('[name="name"]').value.trim();
        const service = form.querySelector('[name="service"]')?.value || 'Wealth & Lending Advisory';
        const feedback = form.querySelector('.form-feedback');
        if (feedback) {
          feedback.innerHTML = `<strong>Thank you, ${name || 'Valued Client'}.</strong> Your consultation request for <strong>${service}</strong> has been logged. An advisor from Raah Capitals will reach out shortly, or connect immediately at <a href="tel:+918058054625" style="text-decoration:underline;">+91 80580 54625</a>.`;
          feedback.classList.add('visible');
        }
        form.reset();
      });
    });
  }

  function setupMobileDrawer() {
    const openBtn = document.getElementById('mobile-menu-open');
    const closeBtn = document.getElementById('mobile-menu-close');
    const drawer = document.getElementById('mobile-drawer');
    if (!openBtn || !drawer) return;

    openBtn.addEventListener('click', () => drawer.classList.add('open'));
    if (closeBtn) closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
    drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.classList.remove('open'); });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => drawer.classList.remove('open'));
    });
  }

  function setupTabs() {
    document.querySelectorAll('[data-tabs]').forEach((group) => {
      const buttons = group.querySelectorAll('[data-tab-target]');
      const panels = group.querySelectorAll('[data-tab-panel]');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-tab-target');
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-tab-panel') === target));
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getPreferredTheme());
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });

    setupMetalCards();
    setupStatCounters();
    setupTradingChart();
    setupMobileDrawer();
    setupModals();
    setupTabs();

    document.querySelectorAll('[data-equipment-calc]').forEach(initEquipmentCalculator);
    initEmiSuiteCalculator();
    initSipCalculator();
    initRetirementCalculator();
  });
})();
